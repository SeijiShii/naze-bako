// /api/* の共通ルーティング（dev-api[stub] と 本番[Vercel Functions] が共有 = 配線の drift 防止）。
// 認証は呼び出し側で解決して ctx を注入（dev=固定テストユーザー / 本番=Clerk）。AI/決済も注入（O35）。
// webhook(raw body + 署名) は認証経路が違うため本ルーターでなく本番ハンドラ側で処理する。
import type { DB } from "@/db/client";
import type { AiProvider } from "@/services/ai/ai-provider";
import type { PaymentProvider } from "@/services/billing/payment-provider";
import { createCheckout } from "@/services/billing/checkout";
import { getQuota } from "@/services/billing/quota";
import { deleteAllUserData } from "@/services/auth/delete-account";
import { linkAnonymousToAccount } from "@/services/auth/link-account";
import {
  createQuestion,
  deleteQuestion,
  listQuestions,
  updateQuestion,
} from "@/features/questions/api";
import { investigateQuestion, memoQuestion } from "@/features/investigate/api";
import { getReflection } from "@/features/reflection/api";
import { submitFeedback } from "@/features/feedback/api";
import { exportData, generatePdf } from "@/features/export/api";

export interface ApiResult {
  status: number;
  body: unknown;
}

/** 解決済みリクエスト認証コンテキスト。 */
export interface RouteCtx {
  userId: string;
  isVerified: boolean;
}

export interface RouteDeps {
  db: DB;
  ctx: RouteCtx; // 呼び出し側で解決（dev=固定 / 本番=Clerk）
  ai: AiProvider;
  payment: PaymentProvider;
  baseUrl: string; // checkout の success/cancel URL 基点
  // POST /api/auth/link 用: 連携先アカウントのセッショントークンを検証し Clerk subject を返す（O35 注入）。
  // 実 Clerk 検証は release で配線。SEC-001: anon userId は ctx.userId のみ、accountClerkId は検証済セッション由来で、
  // ボディの user_id 等は信頼しない（spec-review R6）。未設定/無効なら link は 401。
  linkVerify?: (
    accountToken: string | undefined,
  ) => Promise<{ clerkUserId: string } | null>;
}

type PurchaseKind = "ai_credit" | "pdf";

/** /api/* を処理。未対応 path は null。例外は status 付きで JSON 化。 */
export async function routeApi(
  deps: RouteDeps,
  method: string,
  path: string,
  body: unknown,
  query = "",
): Promise<ApiResult | null> {
  const { db, ctx, ai, payment, baseUrl } = deps;
  const params = new URLSearchParams(query);
  try {
    // GET /api/questions
    if (path === "/api/questions" && method === "GET") {
      return { status: 200, body: await listQuestions(db, ctx) };
    }
    // POST /api/questions
    if (path === "/api/questions" && method === "POST") {
      return {
        status: 201,
        body: await createQuestion(db, ctx, body as { title: string }),
      };
    }
    // PATCH / DELETE /api/questions/:id
    const m = path.match(/^\/api\/questions\/([^/]+)$/);
    if (m && method === "PATCH") {
      return {
        status: 200,
        body: await updateQuestion(
          db,
          ctx,
          m[1]!,
          body as Record<string, never>,
        ),
      };
    }
    if (m && method === "DELETE") {
      await deleteQuestion(db, ctx, m[1]!);
      return { status: 204, body: null };
    }
    // POST /api/questions/:id/investigate（枠事前チェック → AI → 成功時のみ消費）
    const inv = path.match(/^\/api\/questions\/([^/]+)\/investigate$/);
    if (inv && method === "POST") {
      return {
        status: 200,
        body: await investigateQuestion(db, ctx, inv[1]!, ai),
      };
    }
    // POST /api/questions/:id/memo
    const memo = path.match(/^\/api\/questions\/([^/]+)\/memo$/);
    if (memo && method === "POST") {
      const summary = (body as { summary?: string })?.summary ?? "";
      return {
        status: 201,
        body: await memoQuestion(db, ctx, memo[1]!, summary),
      };
    }
    // DELETE /api/me（セルフサービス全データ削除＝消去権。SEC-001: ctx.userId のみ）
    if (path === "/api/me" && method === "DELETE") {
      await deleteAllUserData(db, ctx.userId);
      return { status: 204, body: null };
    }
    // POST /api/auth/link（アカウント連携＝匿名 users 行を昇格、O22）。
    // SEC-001: 匿名 userId は ctx.userId のみ（ボディ user_id は不信頼）。連携先 Clerk subject は
    // 検証済セッション(linkVerify)由来。linkVerify 未設定/無効セッションは 401（spec-review R6, L4）。
    // R5: 既存アカウント衝突は linkAnonymousToAccount 内で案A no-op に解決（unique 違反回避, L6）。
    if (path === "/api/auth/link" && method === "POST") {
      const accountToken = (body as { account_token?: string } | null)
        ?.account_token;
      const verified = deps.linkVerify
        ? await deps.linkVerify(accountToken)
        : null;
      if (!verified)
        return {
          status: 401,
          body: { error: "もう一度サインインが必要です。" },
        };
      const result = await linkAnonymousToAccount(
        db,
        ctx.userId,
        verified.clerkUserId,
      );
      return { status: 200, body: result };
    }
    // GET /api/quota（残り調査回数の表示用。SEC-001: ctx.userId のみ）
    if (path === "/api/quota" && method === "GET") {
      return {
        status: 200,
        body: await getQuota(db, ctx.userId, ctx.isVerified),
      };
    }
    // GET /api/reflection
    if (path === "/api/reflection" && method === "GET") {
      const period = params.get("period") === "year" ? "year" : "month";
      return { status: 200, body: await getReflection(db, ctx, period) };
    }
    // POST /api/feedback（匿名可）
    if (path === "/api/feedback" && method === "POST") {
      return {
        status: 201,
        body: await submitFeedback(
          db,
          body as Parameters<typeof submitFeedback>[1],
        ),
      };
    }
    // GET /api/export/data?format=csv|json
    if (path === "/api/export/data" && method === "GET") {
      const fmt = params.get("format") === "csv" ? "csv" : "json";
      return { status: 200, body: await exportData(db, ctx, fmt) };
    }
    // GET /api/export/pdf?purchaseId=（購入後生成、所有者強制）
    if (path === "/api/export/pdf" && method === "GET") {
      const purchaseId = params.get("purchaseId") ?? "";
      return { status: 200, body: await generatePdf(db, ctx, purchaseId) };
    }
    // POST /api/checkout（決済セッション作成。ai_credit/pdf とも要 userId）
    if (path === "/api/checkout" && method === "POST") {
      const kind = (body as { kind?: PurchaseKind })?.kind;
      if (kind !== "ai_credit" && kind !== "pdf") {
        return { status: 400, body: { error: "invalid kind" } };
      }
      const r = await createCheckout(payment, {
        kind,
        userId: ctx.userId,
        successUrl: `${baseUrl}/?purchase=success`,
        cancelUrl: `${baseUrl}/?purchase=cancel`,
      });
      return { status: 200, body: r };
    }
    return null; // 未対応 path
  } catch (e) {
    const status = (e as { status?: number }).status ?? 500;
    return { status, body: { error: (e as Error).message } };
  }
}
