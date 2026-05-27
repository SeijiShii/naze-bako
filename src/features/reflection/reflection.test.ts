// reflection 集計: 所有者強制(SEC-001)/ 解決率 / テーマ / 時系列 / 空=0。pglite。
import { randomUUID } from 'node:crypto';
import { beforeEach, describe, expect, it } from 'vitest';
import type { DB } from '@/db/repositories';
import { questionsRepo } from '@/db/repositories';
import { users } from '@/db/schema';
import { getReflection } from './api';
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

describe('getReflection (SEC-001 集計も自分のみ)', () => {
  it('totals/resolveRate を自分の問いから集計', async () => {
    const repo = questionsRepo(db);
    const q1 = await repo.insert(ALICE, { id: randomUUID(), title: 'a1', tags: ['宇宙'] });
    await repo.insert(ALICE, { id: randomUUID(), title: 'a2', tags: ['宇宙', '光'] });
    await repo.update(ALICE, q1.id, { status: 'resolved', resolvedAt: new Date() });
    await repo.insert(BOB, { id: randomUUID(), title: 'b1', tags: ['他人'] }); // 混ざらない

    const r = await getReflection(db, { userId: ALICE });
    expect(r.totals.posted).toBe(2);
    expect(r.totals.resolved).toBe(1);
    expect(r.resolveRate).toBeCloseTo(0.5);
  });

  it('themes はタグ頻度の降順（自分のみ）', async () => {
    const repo = questionsRepo(db);
    await repo.insert(ALICE, { id: randomUUID(), title: 'a1', tags: ['宇宙'] });
    await repo.insert(ALICE, { id: randomUUID(), title: 'a2', tags: ['宇宙', '光'] });
    await repo.insert(BOB, { id: randomUUID(), title: 'b1', tags: ['宇宙'] }); // 他人は含まない

    const r = await getReflection(db, { userId: ALICE });
    expect(r.themes[0]).toEqual({ tag: '宇宙', count: 2 });
    expect(r.themes.find((t) => t.tag === '光')?.count).toBe(1);
    expect(r.themes.reduce((s, t) => s + t.count, 0)).toBe(3); // BOB 分を含まない
  });

  it('timeline は月別件数（period=month）', async () => {
    const repo = questionsRepo(db);
    await repo.insert(ALICE, { id: randomUUID(), title: 'a1' });
    const r = await getReflection(db, { userId: ALICE }, 'month');
    expect(r.timeline).toHaveLength(1);
    expect(r.timeline[0]?.count).toBe(1);
  });

  it('データ0件は totals 0 / resolveRate 0（咎めない）', async () => {
    const r = await getReflection(db, { userId: ALICE });
    expect(r.totals.posted).toBe(0);
    expect(r.resolveRate).toBe(0);
    expect(r.themes).toEqual([]);
  });
});
