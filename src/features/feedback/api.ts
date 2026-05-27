// feedback サーバロジック: 検証 + PII scrub(SEC-003)+ 記録 + 通知。匿名可。
// db 書き込みは feedbackRepo(repositories 経由)、scrub は @/lib/pii-scrub。
import { feedbackRepo, type DB, type FeedbackType } from '@/db/repositories';
import { scrubPII } from '@/lib/pii-scrub';
import { notifyBug, type Notifier } from './notify';

export class FeedbackValidationError extends Error {
  readonly status = 400;
  constructor(m = 'invalid feedback') {
    super(m);
    this.name = 'FeedbackValidationError';
  }
}

export interface SubmitFeedbackInput {
  type: FeedbackType;
  value?: 'up' | 'down'; // reaction
  text?: string; // bug
  context: { route?: string; version?: string; ua?: string };
  userId?: string | null;
}

/** PII を除いた context のみ保持（route/version/UA）。 */
function safeContext(c: SubmitFeedbackInput['context']): Record<string, unknown> {
  return { route: c.route ?? null, version: c.version ?? null, ua: c.ua ?? null };
}

export async function submitFeedback(
  db: DB,
  input: SubmitFeedbackInput,
  opts?: { notifier?: Notifier },
): Promise<{ id: string }> {
  if (input.type === 'reaction') {
    if (input.value !== 'up' && input.value !== 'down') throw new FeedbackValidationError();
    return feedbackRepo(db).record({
      userId: input.userId ?? null,
      type: 'reaction',
      payload: { value: input.value }, // PII なし
      context: safeContext(input.context),
    });
  }
  // bug
  const text = (input.text ?? '').trim();
  if (text.length === 0 || text.length > 1000) throw new FeedbackValidationError();
  const { scrubbed } = scrubPII(text); // SEC-003: 保存前に PII 伏字
  const rec = await feedbackRepo(db).record({
    userId: input.userId ?? null,
    type: 'bug',
    payload: { text: scrubbed },
    context: safeContext(input.context),
  });
  // 通知も PII なし要約（論点-FB-001: bug のみ通知、reaction は集計のみ）
  if (opts?.notifier) await notifyBug(opts.notifier, { id: rec.id, context: safeContext(input.context) });
  return rec;
}
