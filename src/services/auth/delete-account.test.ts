// 全データ削除（消去権）: 自分の全データが消え、他人のデータは不変（SEC-001）。FK 順序検証。
import { randomUUID } from 'node:crypto';
import { eq } from 'drizzle-orm';
import { beforeEach, describe, expect, it } from 'vitest';
import type { DB } from '@/db/client';
import { aiUsage, investigations, questions, users } from '@/db/schema';
import { makeTestDb } from '@/test/pglite';
import { deleteAllUserData } from './delete-account';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const ins = (db: DB, t: unknown, v: unknown) => (db as any).insert(t).values(v);
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const all = (db: DB, t: unknown, where: unknown) => (db as any).select().from(t).where(where);

const A = randomUUID();
const B = randomUUID();
let db: DB;

async function seed(userId: string) {
  await ins(db, users, { id: userId, clerkUserId: `c_${userId}`, isVerified: false });
  const qid = randomUUID();
  await ins(db, questions, { id: qid, userId, title: 'なぜ空は青い' });
  await ins(db, investigations, {
    id: randomUUID(),
    questionId: qid,
    userId,
    prompt: 'p',
    aiProvider: 'gpt-4o-mini',
    aiResponse: 'r',
    disclaimerShown: true,
    inputTokens: 1,
    outputTokens: 1,
    costEstimate: '0',
  });
  await ins(db, aiUsage, { userId, periodType: 'lifetime', periodKey: 'lifetime', freeUsed: 1 });
}

beforeEach(async () => {
  db = await makeTestDb();
  await seed(A);
  await seed(B);
});

describe('deleteAllUserData (消去権, SEC-001)', () => {
  it('D1/D3: 自分の全データ（questions/investigations/ai_usage/users）が消える', async () => {
    await deleteAllUserData(db, A);
    expect(await all(db, questions, eq(questions.userId, A))).toHaveLength(0);
    expect(await all(db, investigations, eq(investigations.userId, A))).toHaveLength(0);
    expect(await all(db, aiUsage, eq(aiUsage.userId, A))).toHaveLength(0);
    expect(await all(db, users, eq(users.id, A))).toHaveLength(0);
  });

  it('D2: 他人（B）のデータは不変', async () => {
    await deleteAllUserData(db, A);
    expect(await all(db, questions, eq(questions.userId, B))).toHaveLength(1);
    expect(await all(db, investigations, eq(investigations.userId, B))).toHaveLength(1);
    expect(await all(db, users, eq(users.id, B))).toHaveLength(1);
  });

  it('D4: 再実行しても冪等（エラーなし、0 行）', async () => {
    await deleteAllUserData(db, A);
    await expect(deleteAllUserData(db, A)).resolves.toBeUndefined();
  });
});
