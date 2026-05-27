// SEC-001 受け入れテスト: ownedRepo / ownedAggregate が user_id を必ず強制する（他人の行は触れない）。
import { randomUUID } from 'node:crypto';
import { beforeEach, describe, expect, it } from 'vitest';
import type { DB } from './client';
import { ownedAggregate, ownedRepo, withTx } from './owned-repo';
import { questions, users } from './schema';
import { makeTestDb } from '../test/pglite';

let db: DB;
const ALICE = randomUUID();
const BOB = randomUUID();

async function seedUsers(d: DB) {
  await (d as unknown as { insert: (t: unknown) => { values: (v: unknown) => Promise<unknown> } })
    .insert(users)
    .values([
      { id: ALICE, clerkUserId: 'clerk_alice', isVerified: true },
      { id: BOB, clerkUserId: 'clerk_bob', isVerified: false },
    ]);
}

beforeEach(async () => {
  db = await makeTestDb();
  await seedUsers(db);
});

describe('ownedRepo (SEC-001 所有者強制)', () => {
  it('U-N1: insert は status=unexplored / tags=[] / created_at セット', async () => {
    const repo = ownedRepo(db, questions);
    const q = await repo.insert(ALICE, { id: randomUUID(), title: 'なんで空は青い?' });
    expect(q.status).toBe('unexplored');
    expect(q.tags).toEqual([]);
    expect(q.userId).toBe(ALICE);
    expect(q.createdAt).toBeInstanceOf(Date);
  });

  it('U-N2/U-E4: findMany は自分の問いだけを返す', async () => {
    const repo = ownedRepo(db, questions);
    await repo.insert(ALICE, { id: randomUUID(), title: 'alice-1' });
    await repo.insert(ALICE, { id: randomUUID(), title: 'alice-2' });
    await repo.insert(BOB, { id: randomUUID(), title: 'bob-1' });

    const aliceRows = await repo.findMany(ALICE);
    const bobRows = await repo.findMany(BOB);
    expect(aliceRows).toHaveLength(2);
    expect(bobRows).toHaveLength(1);
    expect(aliceRows.every((r) => r.userId === ALICE)).toBe(true);
  });

  it('U-E1: 他人の問いは findOne で null', async () => {
    const repo = ownedRepo(db, questions);
    const bobQ = await repo.insert(BOB, { id: randomUUID(), title: 'bob secret' });
    expect(await repo.findOne(ALICE, bobQ.id)).toBeNull();
    expect(await repo.findOne(BOB, bobQ.id)).not.toBeNull();
  });

  it('U-E2: 他人の問いは update で 0 affected（null）', async () => {
    const repo = ownedRepo(db, questions);
    const bobQ = await repo.insert(BOB, { id: randomUUID(), title: 'bob' });
    const updated = await repo.update(ALICE, bobQ.id, { title: 'hacked' });
    expect(updated).toBeNull();
    // 本人なら更新できる（resolved_at は status 遷移ロジック側、ここは title 更新確認）
    const own = await repo.update(BOB, bobQ.id, { title: 'bob-renamed' });
    expect(own?.title).toBe('bob-renamed');
  });

  it('U-E3: 他人の問いは remove で 0 件、本人は 1 件', async () => {
    const repo = ownedRepo(db, questions);
    const bobQ = await repo.insert(BOB, { id: randomUUID(), title: 'bob' });
    expect(await repo.remove(ALICE, bobQ.id)).toBe(0);
    expect(await repo.remove(BOB, bobQ.id)).toBe(1);
  });
});

describe('ownedAggregate (SEC-001 集計も所有者強制, R2/P17)', () => {
  it('count は自分の分のみ、0 件は 0 を返す', async () => {
    const repo = ownedRepo(db, questions);
    const agg = ownedAggregate(db, questions);
    await repo.insert(ALICE, { id: randomUUID(), title: 'a1' });
    await repo.insert(ALICE, { id: randomUUID(), title: 'a2' });
    await repo.insert(BOB, { id: randomUUID(), title: 'b1' });

    expect(await agg.count(ALICE)).toBe(2);
    expect(await agg.count(BOB)).toBe(1);
    expect(await agg.count(randomUUID())).toBe(0); // データなしユーザー
  });

  it('groupCount(status) は自分のステータス別頻度を返す', async () => {
    const repo = ownedRepo(db, questions);
    const agg = ownedAggregate(db, questions);
    const q1 = await repo.insert(ALICE, { id: randomUUID(), title: 'a1' });
    await repo.insert(ALICE, { id: randomUUID(), title: 'a2' });
    await repo.update(ALICE, q1.id, { status: 'resolved' });
    await repo.insert(BOB, { id: randomUUID(), title: 'b1' }); // 他人は混ざらない

    const groups = await agg.groupCount(ALICE, questions.status);
    const byKey = Object.fromEntries(groups.map((g) => [g.key, g.count]));
    expect(byKey['unexplored']).toBe(1);
    expect(byKey['resolved']).toBe(1);
    expect(groups.reduce((s, g) => s + g.count, 0)).toBe(2); // BOB を含まない
  });
});

describe('withTx', () => {
  it('例外でロールバックされる（部分書き込みなし）', async () => {
    const repo = ownedRepo(db, questions);
    await expect(
      withTx(db, async (tx) => {
        await ownedRepo(tx, questions).insert(ALICE, { id: randomUUID(), title: 'tx-1' });
        throw new Error('boom');
      }),
    ).rejects.toThrow('boom');
    expect(await repo.findMany(ALICE)).toHaveLength(0);
  });
});
