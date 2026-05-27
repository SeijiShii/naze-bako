// 状態遷移ヘルパ（db SPEC §6.2）: status=resolved ⇔ resolved_at IS NOT NULL の不変条件を担保。
import type { QuestionStatus } from '@/db/repositories';

export interface StatusPatch {
  status: QuestionStatus;
  resolvedAt: Date | null;
  resolutionNote?: string;
}

/** 解決へ遷移（resolved_at をセット、一言を添える）。 */
export function toResolved(note?: string, now = new Date()): StatusPatch {
  return { status: 'resolved', resolvedAt: now, resolutionNote: note };
}

/** もやもや（保留）。resolved_at はクリア。 */
export function toMulling(): StatusPatch {
  return { status: 'mulling', resolvedAt: null };
}

/** 未調査へ戻す（解決取消含む、resolved_at クリア）。 */
export function toUnexplored(): StatusPatch {
  return { status: 'unexplored', resolvedAt: null };
}

/** 不変条件チェック（テスト/防御用）。 */
export function isStatusConsistent(status: QuestionStatus, resolvedAt: Date | null): boolean {
  return status === 'resolved' ? resolvedAt !== null : resolvedAt === null;
}
