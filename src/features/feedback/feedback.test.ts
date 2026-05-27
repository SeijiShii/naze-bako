// feedback サーバ: PII scrub(SEC-003)/ 匿名可 / 通知(PII なし)/ 検証。pglite。
import { eq } from 'drizzle-orm';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { DB } from '@/db/repositories';
import { feedback } from '@/db/schema';
import { FeedbackValidationError, submitFeedback } from './api';
import type { Notifier } from './notify';
import { makeTestDb } from '@/test/pglite';

let db: DB;
beforeEach(async () => {
  db = await makeTestDb();
});

const rowFor = async (id: string) => {
  const d = db as unknown as { select: (...a: unknown[]) => any }; // eslint-disable-line @typescript-eslint/no-explicit-any
  return (await d.select().from(feedback).where(eq(feedback.id, id)))[0];
};

describe('submitFeedback', () => {
  it('reaction(匿名)を記録（PII なし payload）', async () => {
    const { id } = await submitFeedback(db, { type: 'reaction', value: 'up', context: { route: '/' } });
    const row = await rowFor(id);
    expect(row.type).toBe('reaction');
    expect(row.userId).toBeNull(); // 匿名
    expect(row.payload).toEqual({ value: 'up' });
  });

  it('bug の text を PII scrub して保存（SEC-003）', async () => {
    const { id } = await submitFeedback(db, {
      type: 'bug',
      text: '落ちました。連絡 a@b.com まで',
      context: { route: '/q', version: '1', ua: 'test' },
    });
    const row = await rowFor(id);
    expect(JSON.stringify(row.payload)).not.toContain('a@b.com');
    expect(JSON.stringify(row.payload)).toContain('[メール]');
  });

  it('bug 通知は PII なし要約（reaction は通知しない）', async () => {
    const sent: string[] = [];
    const notifier: Notifier = { send: vi.fn(async (m: string) => { sent.push(m); }) };
    await submitFeedback(db, { type: 'bug', text: '連絡 090-1234-5678', context: { route: '/x' } }, { notifier });
    expect(sent).toHaveLength(1);
    expect(sent[0]).not.toContain('090-1234-5678'); // 本文を載せない
    expect(sent[0]).toContain('/x'); // route のみ
    // reaction は通知しない
    await submitFeedback(db, { type: 'reaction', value: 'down', context: {} }, { notifier });
    expect(sent).toHaveLength(1);
  });

  it('検証: reaction value 不正 / bug 空 / 1001 字は 400', async () => {
    await expect(submitFeedback(db, { type: 'reaction', context: {} })).rejects.toBeInstanceOf(FeedbackValidationError);
    await expect(submitFeedback(db, { type: 'bug', text: '  ', context: {} })).rejects.toBeInstanceOf(FeedbackValidationError);
    await expect(submitFeedback(db, { type: 'bug', text: 'x'.repeat(1001), context: {} })).rejects.toBeInstanceOf(FeedbackValidationError);
  });

  it('context は PII を除外（route/version/ua のみ）', async () => {
    const { id } = await submitFeedback(db, {
      type: 'reaction',
      value: 'up',
      context: { route: '/r', version: '2', ua: 'UA', ...({ email: 'x@y.com' } as object) },
    });
    const row = await rowFor(id);
    expect(JSON.stringify(row.context)).not.toContain('x@y.com');
  });
});
