// questions サーバ CRUD: 所有者強制(SEC-001)/ Zod 検証(SEC-002)/ 状態遷移不変条件。pglite + mock ctx。
import { randomUUID } from 'node:crypto';
import { beforeEach, describe, expect, it } from 'vitest';
import type { DB } from '@/db/repositories';
import { users } from '@/db/schema';
import { createQuestion, deleteQuestion, listQuestions, NotFoundError, updateQuestion } from './api';
import { ValidationError } from './schema';
import { isStatusConsistent } from './status';
import { makeTestDb } from '@/test/pglite';

let db: DB;
const ALICE = randomUUID();
const BOB = randomUUID();
beforeEach(async () => {
  db = await makeTestDb();
  await (db as unknown as { insert: (t: unknown) => { values: (v: unknown) => Promise<unknown> } })
    .insert(users)
    .values([
      { id: ALICE, clerkUserId: 'a', isVerified: true },
      { id: BOB, clerkUserId: 'b', isVerified: true },
    ]);
});

describe('createQuestion (SEC-002 検証)', () => {
  it('タイトルだけで作成、status=unexplored', async () => {
    const q = await createQuestion(db, { userId: ALICE }, { title: 'なんで空は青い?' });
    expect(q.status).toBe('unexplored');
    expect(q.userId).toBe(ALICE);
  });
  it('空タイトルは 400', async () => {
    await expect(createQuestion(db, { userId: ALICE }, { title: '  ' })).rejects.toBeInstanceOf(ValidationError);
  });
  it('タグ 11 個は 400', async () => {
    await expect(
      createQuestion(db, { userId: ALICE }, { title: 't', tags: Array(11).fill('x') }),
    ).rejects.toBeInstanceOf(ValidationError);
  });
});

describe('list/update/delete (SEC-001 所有者強制)', () => {
  it('listQuestions は自分の問いのみ・新しい順', async () => {
    await createQuestion(db, { userId: ALICE }, { title: 'a1' });
    await createQuestion(db, { userId: BOB }, { title: 'b1' });
    const aliceList = await listQuestions(db, { userId: ALICE });
    expect(aliceList).toHaveLength(1);
    expect(aliceList[0]?.title).toBe('a1');
  });
  it('updateQuestion(resolved) で resolved_at セット（不変条件）', async () => {
    const q = await createQuestion(db, { userId: ALICE }, { title: 'a' });
    const upd = await updateQuestion(db, { userId: ALICE }, q.id, { status: 'resolved', resolutionNote: 'わかった' });
    expect(upd.status).toBe('resolved');
    expect(upd.resolvedAt).not.toBeNull();
    expect(isStatusConsistent(upd.status, upd.resolvedAt)).toBe(true);
  });
  it('resolved→unexplored で resolved_at クリア', async () => {
    const q = await createQuestion(db, { userId: ALICE }, { title: 'a' });
    await updateQuestion(db, { userId: ALICE }, q.id, { status: 'resolved', resolutionNote: 'x' });
    const back = await updateQuestion(db, { userId: ALICE }, q.id, { status: 'unexplored' });
    expect(back.resolvedAt).toBeNull();
  });
  it('他人の問いの update は 404', async () => {
    const q = await createQuestion(db, { userId: BOB }, { title: 'bob' });
    await expect(updateQuestion(db, { userId: ALICE }, q.id, { title: 'x' })).rejects.toBeInstanceOf(NotFoundError);
  });
  it('他人の問いの delete は 404、本人は成功', async () => {
    const q = await createQuestion(db, { userId: BOB }, { title: 'bob' });
    await expect(deleteQuestion(db, { userId: ALICE }, q.id)).rejects.toBeInstanceOf(NotFoundError);
    await expect(deleteQuestion(db, { userId: BOB }, q.id)).resolves.toBeUndefined();
  });
});
