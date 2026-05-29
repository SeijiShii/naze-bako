// 本番 HTTP 層（Vercel Functions、catch-all）。Clerk で認証解決 → 実 DB/AI/決済を注入し routeApi に委譲。
// dev-api(stub) と同じ routeApi を共有するため配線は drift しない（O35 の実キー側）。
// webhook は raw body + 署名のため別関数 api/webhooks/stripe.ts（より具体的 path が優先）。
import type { VercelRequest, VercelResponse } from "@vercel/node";
import { createNeonDb } from "@/db/client";
import { ClerkAuthProvider } from "@/services/auth/clerk-auth-provider";
import { resolveUser } from "@/services/auth/user-resolver";
import { OpenAiProvider } from "@/services/ai/openai-provider";
import { ClaudeProvider } from "@/services/ai/claude-provider";
import type { AiProvider } from "@/services/ai/ai-provider";
import { StripeProvider } from "@/services/billing/stripe-provider";
import type { PaymentProvider } from "@/services/billing/payment-provider";
import { routeApi } from "@/server/route-api";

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
    const db = await createNeonDb();

    // Clerk 認証解決（Bearer JWT → subject → users 行。匿名含め有効セッション必須）
    const token = req.headers.authorization?.replace(/^Bearer\s+/i, "");
    const session = await new ClerkAuthProvider().verify(token);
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
