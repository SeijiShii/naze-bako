// investigate コア有料ループ: 所有者404 / paywall(枠0で AI 呼ばない) / 成功時のみ消費(R3) /
// AI 失敗で消費しない / memo は枠不変。pglite + mock AiProvider。
import { randomUUID } from 'node:crypto';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { DB } from '@/db/repositories';
import { questionsRepo } from '@/db/repositories';
import { users } from '@/db/schema';
import { creditsRepo } from '@/db/repositories/credits';
import { getQuota } from '@/services/billing/quota';
import type { AiProvider } from '@/services/ai/ai-provider';
import { investigateQuestion, memoQuestion, NotFoundError } from './api';
import { makeTestDb } from '@/test/pglite';

let db: DB;
const ALICE = randomUUID();
const BOB = randomUUID();
let qid: string;

const okProvider: AiProvider = {
  name: 'gpt-4o-mini',
  complete: vi.fn(async (_p, opts) => {
    expect(opts.store).toBe(false);
    return { text: '「レイリー散乱」によります。', usage: { inputTokens: 50, outputTokens: 30 } };
  }),
};
const failProvider: AiProvider = {
  name: 'gpt-4o-mini',
  complete: vi.fn(async () => {
    throw new Error('timeout');
  }),
};

beforeEach(async () => {
  db = await makeTestDb();
  await (db as unknown as { insert: (t: unknown) => { values: (v: unknown) => Promise<unknown> } })
    .insert(users)
    .values([
      { id: ALICE, clerkUserId: 'a', isVerified: true }, // 月20 無料枠
      { id: BOB, clerkUserId: 'b', isVerified: false }, // 匿名 lifetime 5
    ]);
  const q = await questionsRepo(db).insert(ALICE, { id: randomUUID(), title: '空はなぜ青い?' });
  qid = q.id;
});

describe('investigateQuestion', () => {
  it('所有者でない問いは 404', async () => {
    await expect(investigateQuestion(db, { userId: BOB, isVerified: false }, qid, okProvider)).rejects.toBeInstanceOf(NotFoundError);
  });

  it('成功時に無料枠を消費し investigation を記録(R3)', async () => {
    const r = await investigateQuestion(db, { userId: ALICE, isVerified: true }, qid, okProvider);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.source).toBe('free');
    expect(r.response).toContain('レイリー散乱');
    const q = await getQuota(db, ALICE, true);
    expect(q.freeUsed).toBe(1);
  });

  it('AI 失敗時は消費せずフォールバック(R3)', async () => {
    const r = await investigateQuestion(db, { userId: ALICE, isVerified: true }, qid, failProvider);
    expect(r.ok).toBe(false);
    if (r.ok) return;
    expect(r.reason).toBe('fallback');
    const q = await getQuota(db, ALICE, true);
    expect(q.freeUsed).toBe(0); // 消費していない
  });

  it('枠もクレジットも 0 なら paywall(AI を呼ばない)', async () => {
    // BOB(匿名 lifetime 5)を使い切る
    const bq = await questionsRepo(db).insert(BOB, { id: randomUUID(), title: 'b?' });
    for (let i = 0; i < 5; i++) await investigateQuestion(db, { userId: BOB, isVerified: false }, bq.id, okProvider);
    const callsBefore = (okProvider.complete as ReturnType<typeof vi.fn>).mock.calls.length;
    const r = await investigateQuestion(db, { userId: BOB, isVerified: false }, bq.id, okProvider);
    expect(r).toEqual({ ok: false, reason: 'paywall' });
    // AI は呼ばれていない
    expect((okProvider.complete as ReturnType<typeof vi.fn>).mock.calls.length).toBe(callsBefore);
  });

  it('無料枠 0 + クレジットありなら credit を消費', async () => {
    const bq = await questionsRepo(db).insert(BOB, { id: randomUUID(), title: 'b?' });
    for (let i = 0; i < 5; i++) await investigateQuestion(db, { userId: BOB, isVerified: false }, bq.id, okProvider);
    await creditsRepo(db).grant(BOB, 'pi_x', 10);
    const r = await investigateQuestion(db, { userId: BOB, isVerified: false }, bq.id, okProvider);
    expect(r.ok && r.source).toBe('credit');
  });
});

describe('memoQuestion (AI 不使用・枠不変)', () => {
  it('user_summary を記録し枠を消費しない', async () => {
    const { investigationId } = await memoQuestion(db, { userId: ALICE, isVerified: true }, qid, '自分の理解');
    expect(investigationId).toBeTruthy();
    const q = await getQuota(db, ALICE, true);
    expect(q.freeUsed).toBe(0);
  });
  it('他人の問いへの memo は 404', async () => {
    await expect(memoQuestion(db, { userId: BOB, isVerified: false }, qid, 'x')).rejects.toBeInstanceOf(NotFoundError);
  });
});
