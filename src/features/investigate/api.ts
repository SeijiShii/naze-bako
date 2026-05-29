// investigate サーバロジック（コア有料ループ）。R3 消費契約: getQuota 事前 → ai.investigate →
// 成功時のみ consume + investigation 記録(tx)。AI 失敗は消費せずフォールバック。
import {
  investigationsRepo,
  questionsRepo,
  withTx,
  type DB,
} from "@/db/repositories";
import { scrubPII } from "@/lib/pii-scrub";
import {
  consumeForInvestigation,
  getQuota,
  PaymentRequiredError,
} from "@/services/billing/quota";
import type { AiProvider } from "@/services/ai/ai-provider";
import {
  investigate as aiInvestigate,
  type InvestigateResult,
} from "@/services/ai/investigate";

export class NotFoundError extends Error {
  readonly status = 404;
  constructor() {
    super("見つかりませんでした");
    this.name = "NotFoundError";
  }
}

export interface InvCtx {
  userId: string;
  isVerified: boolean;
}

export type InvestigateApiResult =
  | {
      ok: true;
      investigationId: string;
      response: string;
      searchHints: string[];
      summaryDraft: string; // AI 生成の短いまとめ（要約欄 prefill 用）
      source: "free" | "credit" | "absorbed";
    }
  | { ok: false; reason: "paywall" }
  | { ok: false; reason: "fallback"; message: string };

/** AI 調査。所有者確認 → 枠事前チェック(0 なら paywall) → AI → 成功時のみ消費+記録(tx, R3)。 */
export async function investigateQuestion(
  db: DB,
  ctx: InvCtx,
  questionId: string,
  provider: AiProvider,
): Promise<InvestigateApiResult> {
  const q = await questionsRepo(db).findOne(ctx.userId, questionId);
  if (!q) throw new NotFoundError();

  const quota = await getQuota(db, ctx.userId, ctx.isVerified);
  if (quota.freeRemaining === 0 && quota.creditRemaining === 0) {
    return { ok: false, reason: "paywall" }; // AI を呼ばない（O43 導線へ）
  }

  const ai: InvestigateResult = await aiInvestigate(provider, {
    questionTitle: q.title,
    questionBody: q.body ?? undefined,
  });
  if (!ai.ok) return { ok: false, reason: "fallback", message: ai.message };

  const promptForStore = scrubPII(
    [q.title, q.body].filter(Boolean).join("\n"),
  ).scrubbed;
  let source: "free" | "credit" | "absorbed" = "absorbed";
  const inv = await withTx(db, async (tx) => {
    try {
      const c = await consumeForInvestigation(tx, ctx.userId, ctx.isVerified);
      source = c.source;
    } catch (e) {
      if (!(e instanceof PaymentRequiredError)) throw e;
      // 稀な並行レース: AI コストは運営負担、ユーザー非課金で回答は提供（R3）
      source = "absorbed";
    }
    return investigationsRepo(tx).insert(ctx.userId, {
      id: crypto.randomUUID(),
      questionId,
      prompt: promptForStore,
      aiProvider: ai.provider,
      aiResponse: ai.response,
      disclaimerShown: true,
      inputTokens: ai.inputTokens,
      outputTokens: ai.outputTokens,
      costEstimate: String(ai.costEstimate),
    });
  });

  return {
    ok: true,
    investigationId: inv.id,
    response: ai.response,
    searchHints: ai.searchHints,
    summaryDraft: ai.summaryDraft,
    source,
  };
}

/** 自分でメモ（AI 不使用・枠消費なし）。investigation を user_summary のみで記録。 */
export async function memoQuestion(
  db: DB,
  ctx: InvCtx,
  questionId: string,
  userSummary: string,
): Promise<{ investigationId: string }> {
  const q = await questionsRepo(db).findOne(ctx.userId, questionId);
  if (!q) throw new NotFoundError();
  const inv = await investigationsRepo(db).insert(ctx.userId, {
    id: crypto.randomUUID(),
    questionId,
    prompt: "",
    aiProvider: "gpt-4o-mini",
    aiResponse: "",
    disclaimerShown: false,
    userSummary,
    inputTokens: 0,
    outputTokens: 0,
    costEstimate: "0",
  });
  return { investigationId: inv.id };
}
