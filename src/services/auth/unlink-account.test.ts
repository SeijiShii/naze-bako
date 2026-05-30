// 連携解除＝全削除（U1-U4）。deleteAllUserData 再利用で D1-D4 を間接再保証 + Clerk 破棄分離。
import { randomUUID } from 'node:crypto';
import { eq } from 'drizzle-orm';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { DB } from '@/db/client';
import { aiUsage, investigations, questions, users } from '@/db/schema';
import { makeTestDb } from '@/test/pglite';
import { unlinkAccount } from './unlink-account';
import { UnauthorizedError } from './require-user';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const ins = (db: DB, t: unknown, v: unknown) => (db as any).insert(t).values(v);
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const all = (db: DB, t: unknown, where: unknown) => (db as any).select().from(t).where(where);

const A = randomUUID();
const B = randomUUID();
let db: DB;

async function seed(userId: string) {
  await ins(db, users, { id: userId, clerkUserId: `c_${userId}`, isVerified: true });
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

describe('unlinkAccount (連携解除＝全削除, SEC-001)', () => {
  it('U1: service deleteAllUserData により自分の全データ（子データ + users 行）が削除される', async () => {
    await unlinkAccount(db, A);
    expect(await all(db, questions, eq(questions.userId, A))).toHaveLength(0);
    expect(await all(db, investigations, eq(investigations.userId, A))).toHaveLength(0);
    expect(await all(db, aiUsage, eq(aiUsage.userId, A))).toHaveLength(0);
    expect(await all(db, users, eq(users.id, A))).toHaveLength(0);
    // 他人（B）は不変（D2 間接再保証）
    expect(await all(db, users, eq(users.id, B))).toHaveLength(1);
  });

  it('U2: userId 無し（未認証）は UnauthorizedError を投げ、削除は実行されない', async () => {
    await expect(unlinkAccount(db, '')).rejects.toBeInstanceOf(UnauthorizedError);
    expect(await all(db, users, eq(users.id, A))).toHaveLength(1);
  });

  it('U3: DB 削除が失敗したらエラー伝播し、Clerk 破棄(releaseClerkUser)に進まない', async () => {
    const broken = {
      delete: () => {
        throw new Error('db down');
      },
    } as unknown as DB;
    const release = vi.fn();
    await expect(unlinkAccount(broken, A, { releaseClerkUser: release })).rejects.toThrow('db down');
    expect(release).not.toHaveBeenCalled();
  });

  it('U4: データ 0 件のユーザーで再実行しても冪等（エラーなし）', async () => {
    await unlinkAccount(db, A);
    await expect(unlinkAccount(db, A)).resolves.toBeUndefined();
  });

  it('連携解除時に releaseClerkUser が注入されていれば DB 削除後に呼ばれる（論点-AUTH-004 release）', async () => {
    const release = vi.fn(async () => {});
    await unlinkAccount(db, A, { releaseClerkUser: release });
    expect(release).toHaveBeenCalledWith(A);
  });
});
