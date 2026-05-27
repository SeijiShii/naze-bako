// repositories バレル — feature は必ずここ（ownedRepo 経由）から取得する（SEC-001、eslint ガード）。
import type { DB } from '../client';
import { ownedRepo } from '../owned-repo';
import { investigations, pdfPurchases } from '../schema';

export { questionsRepo, questionsAggregate } from './questions';
export { aiUsageRepo } from './ai-usage';
export { creditsRepo } from './credits';

/** investigations は user スコープ → ownedRepo で所有者強制。 */
export const investigationsRepo = (db: DB) => ownedRepo(db, investigations);
/** pdf_purchases も user スコープ → ownedRepo。 */
export const pdfPurchasesRepo = (db: DB) => ownedRepo(db, pdfPurchases);

// donations / feedback は user_id nullable（ゲスト可）のため ownedRepo の対象外。
// billing / feedback ドメインが冪等 insert・PII scrub 等のドメインロジックと共に直接扱う
// （ただし schema/client への直接アクセスは server 側ロジックに限定、features UI からは API 経由）。
