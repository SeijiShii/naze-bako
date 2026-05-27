// repositories バレル — feature は必ずここ（ownedRepo 経由）から取得する（SEC-001、eslint ガード）。
import type { DB } from "../client";
import { ownedRepo, withTx as _withTx } from "../owned-repo";
import { investigations, pdfPurchases } from "../schema";

// tx 境界ヘルパ（features も消費+記録の整合のため使用可。raw query ではない）。
export const withTx = _withTx;

export { questionsRepo, questionsAggregate } from "./questions";
export { aiUsageRepo } from "./ai-usage";
export { creditsRepo } from "./credits";
export {
  feedbackRepo,
  type FeedbackType,
  type RecordFeedbackInput,
} from "./feedback";

// features は schema を直接 import できない（SEC-001 ガード）ため、型はここから再エクスポート。
export type {
  Question,
  NewQuestion,
  Investigation,
  PdfPurchase,
} from "../schema";
export type { QuestionStatus } from "./questions-types";
// DB 型のみ再エクスポート（features は db インスタンスを生成せず注入で受ける）。
export type { DB } from "../client";

/** investigations は user スコープ → ownedRepo で所有者強制。 */
export const investigationsRepo = (db: DB) => ownedRepo(db, investigations);
/** pdf_purchases も user スコープ → ownedRepo。 */
export const pdfPurchasesRepo = (db: DB) => ownedRepo(db, pdfPurchases);

// donations / feedback は user_id nullable（ゲスト可）のため ownedRepo の対象外。
// billing / feedback ドメインが冪等 insert・PII scrub 等のドメインロジックと共に直接扱う
// （ただし schema/client への直接アクセスは server 側ロジックに限定、features UI からは API 経由）。
