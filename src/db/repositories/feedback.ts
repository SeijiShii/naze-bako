// feedback リポジトリ — user_id nullable（匿名可）のため ownedRepo 非対象。server 側でのみ使用。
// PII scrub は呼び出し側(features/feedback/api)が実施済みの payload を受ける（SEC-003）。
import { randomUUID } from 'node:crypto';
import type { DB } from '../client';
import { feedback } from '../schema';

export type FeedbackType = 'reaction' | 'bug';

export interface RecordFeedbackInput {
  userId?: string | null; // 匿名可
  type: FeedbackType;
  payload: Record<string, unknown>; // PII scrub 済（SEC-003）
  context: Record<string, unknown>; // route/version/UA（PII 除外）
}

export function feedbackRepo(db: DB) {
  const d = db as unknown as { insert: (t: unknown) => any }; // eslint-disable-line @typescript-eslint/no-explicit-any
  return {
    async record(input: RecordFeedbackInput): Promise<{ id: string }> {
      const id = randomUUID();
      await d.insert(feedback).values({
        id,
        userId: input.userId ?? null,
        type: input.type,
        payload: input.payload,
        context: input.context,
      });
      return { id };
    },
  };
}
