// 本番 HTTP 層（Vercel Functions、catch-all）。Clerk で認証解決 → 実 DB/AI/決済を注入し routeApi に委譲。
// dev-api(stub) と同じ routeApi を共有するため配線は drift しない（O35 の実キー側）。
// webhook は raw body + 署名のため別関数 api/webhooks/stripe.ts（より具体的 path が優先）。
import type { VercelRequest, VercelResponse } from "@vercel/node";
import { createNeonDb } from "@/db/client";
import { resolveSession } from "@/services/auth/resolve-session";
import { mintGuestToken } from "@/services/auth/guest-token";
import { resolveUser } from "@/services/auth/user-resolver";
import { inMemoryRateLimiter } from "@/lib/rate-limit";
import { OpenAiProvider } from "@/services/ai/openai-provider";
import { ClaudeProvider } from "@/services/ai/claude-provider";
import type { AiProvider } from "@/services/ai/ai-provider";
import { StripeProvider } from "@/services/billing/stripe-provider";
import type { PaymentProvider } from "@/services/billing/payment-provider";
import { routeApi } from "@/server/route-api";
import {
  handleHubServiceInfo,
  SERVICE_INFO_PATH,
} from "@/services/service-info/route";

function selectAi(): AiProvider {
  // 第一候補 OpenAI、無ければ Claude（_shared/ai 設計）。
  if (process.env.OPENAI_API_KEY) return new OpenAiProvider();
  return new ClaudeProvider();
}

// 決済は checkout ルートでのみ必要。全リクエストで eager 生成すると
// STRIPE_SECRET_KEY 未設定時に非決済ルートまで 500 になるため lazy 化
// （実体は初回メソッド呼び出し時に構築）。
function lazyPayment(): PaymentProvider {
  let real: StripeProvider | undefined;
  const get = (): StripeProvider => (real ??= new StripeProvider());
  return {
    createCheckout: (req) => get().createCheckout(req),
    verifyWebhook: (rawBody, sig) => get().verifyWebhook(rawBody, sig),
  };
}

// ゲストトークン発行の濫用抑止（IP 単位、SEC-004/O27。serverless は warm 間のみ有効=ベストエフォート、
// release で Upstash 差し替え可）。新規 guest 量産による無料枠濫用の自然な障壁。
const guestMintLimiter = inMemoryRateLimiter({ limit: 10, windowMs: 60_000 });

function clientIp(req: VercelRequest): string {
  const xff = req.headers["x-forwarded-for"];
  const raw = Array.isArray(xff) ? xff[0] : xff;
  return raw?.split(",")[0]?.trim() || "unknown";
}

export default async function handler(
  req: VercelRequest,
  res: VercelResponse,
): Promise<void> {
  const url = req.url ?? "/";
  const qIdx = url.indexOf("?");
  const path = qIdx === -1 ? url : url.slice(0, qIdx);
  const query = qIdx === -1 ? "" : url.slice(qIdx + 1);
  const method = req.method ?? "GET";

  try {
    // 公開: ゲスト(匿名)セッショントークンの発行（認証ゲートの前。O22 fallback）。
    // Clerk セッションが無い訪問者はこれを取得して Bearer に付け、生涯有限枠で利用開始する。
    if (path === "/api/auth/guest" && method === "POST") {
      if (!guestMintLimiter.check(clientIp(req)).allowed) {
        res.status(429).json({ error: "しばらくしてから再度お試しください。" });
        return;
      }
      const guestSecret = process.env.GUEST_TOKEN_SECRET;
      if (!guestSecret) {
        res.status(500).json({ error: "guest auth not configured" });
        return;
      }
      res.status(200).json({ token: mintGuestToken(guestSecret) });
      return;
    }

    const db = await createNeonDb();

    // service-hub 連携（O48）: HUB 共通シークレット認証でユーザー ctx を要さない。Clerk 認証の前に処理。
    // dev-api と同じ handleHubServiceInfo を共有（配線 drift 防止）。
    if (path === SERVICE_INFO_PATH) {
      const si = await handleHubServiceInfo({
        method,
        path,
        authHeader: req.headers.authorization,
        db,
        expectedSecret: process.env.HUB_SERVICE_INFO_SECRET,
        baseUrl:
          process.env.APP_BASE_URL ?? `https://${req.headers.host ?? ""}`,
      });
      if (si) {
        res.status(si.status).json(si.body);
        return;
      }
    }

    // 認証解決（Bearer JWT → subject → users 行）。guest JWT(自前署名) と Clerk JWT を
    // issuer で振り分け（resolve-session）。匿名含め有効セッション必須。
    const token = req.headers.authorization?.replace(/^Bearer\s+/i, "");
    const session = await resolveSession(token, {
      guestSecret: process.env.GUEST_TOKEN_SECRET,
    });
    if (!session) {
      res.status(401).json({ error: "もう一度サインインが必要です。" });
      return;
    }
    const user = await resolveUser(db, session);

    const result = await routeApi(
      {
        db,
        ctx: { userId: user.id, isVerified: user.isVerified },
        ai: selectAi(),
        payment: lazyPayment(),
        baseUrl:
          process.env.APP_BASE_URL ?? `https://${req.headers.host ?? ""}`,
        // POST /api/auth/link: 連携先アカウントの Clerk セッショントークンを検証し subject を返す。
        // anon userId は ctx.userId（guest token 由来）、accountClerkId は検証済 Clerk セッション由来で
        // ボディ user_id は信頼しない（SEC-001 / spec-review R6）。guest token は連携先になれない（isVerified 必須）。
        linkVerify: async (accountToken) => {
          const s = await resolveSession(accountToken, {
            guestSecret: process.env.GUEST_TOKEN_SECRET,
          });
          return s && s.isVerified ? { clerkUserId: s.clerkUserId } : null;
        },
      },
      method,
      path,
      req.body,
      query,
    );

    if (!result) {
      res.status(404).json({ error: "not found" });
      return;
    }
    if (result.body == null) {
      res.status(result.status).end();
      return;
    }
    res.status(result.status).json(result.body);
  } catch (e) {
    res.status(500).json({ error: (e as Error).message });
  }
}
