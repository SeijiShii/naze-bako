// Phase 3: 無料枠/クレジットの原子的消費・冪等付与（超過売りなし）。
import { randomUUID } from 'node:crypto';
import { beforeEach, describe, expect, it } from 'vitest';
import type { DB } from './client';
import { aiUsageRepo } from './repositories/ai-usage';
import { creditsRepo } from './repositories/credits';
import { users } from './schema';
import { makeTestDb } from '../test/pglite';

let db: DB;
const U = randomUUID();

beforeEach(async () => {
  db = await makeTestDb();
  await (db as unknown as { insert: (t: unknown) => { values: (v: unknown) => Promise<unknown> } })
    .insert(users)
    .values({ id: U, clerkUserId: 'clerk_u', isVerified: true });
});

describe('aiUsage.consumeFree (無料枠、超過売りなし)', () => {
  it('limit まで消費でき、超過は null（消費しない）', async () => {
    const repo = aiUsageRepo(db);
    expect(await repo.consumeFree(U, 'monthly', '2026-05', 3)).toEqual({ freeUsed: 1 });
    expect(await repo.consumeFree(U, 'monthly', '2026-05', 3)).toEqual({ freeUsed: 2 });
    expect(await repo.consumeFree(U, 'monthly', '2026-05', 3)).toEqual({ freeUsed: 3 });
    expect(await repo.consumeFree(U, 'monthly', '2026-05', 3)).toBeNull(); // 上限
    expect(await repo.used(U, 'monthly', '2026-05')).toBe(3); // 増えていない
  });

  it('limit<=0 は即 null（無料枠なし）', async () => {
    const repo = aiUsageRepo(db);
    expect(await repo.consumeFree(U, 'lifetime', 'lifetime', 0)).toBeNull();
    expect(await repo.used(U, 'lifetime', 'lifetime')).toBe(0);
  });

  it('period が違えば別カウント（月跨ぎ相当）', async () => {
    const repo = aiUsageRepo(db);
    await repo.consumeFree(U, 'monthly', '2026-05', 20);
    expect(await repo.used(U, 'monthly', '2026-05')).toBe(1);
    expect(await repo.used(U, 'monthly', '2026-06')).toBe(0); // 新 period
  });
});

describe('credits.grant / consume (買い切り、冪等 + 超過売りなし)', () => {
  it('grant は stripe_payment_id で冪等（2 回目 null）', async () => {
    const repo = creditsRepo(db);
    const first = await repo.grant(U, 'pi_123', 10);
    expect(first?.remaining).toBe(10);
    const dup = await repo.grant(U, 'pi_123', 10); // 二重 webhook
    expect(dup).toBeNull();
    expect(await repo.remainingTotal(U)).toBe(10); // 二重付与されない
  });

  it('consume は最古行を 1 減算、残ゼロで null', async () => {
    const repo = creditsRepo(db);
    await repo.grant(U, 'pi_a', 2);
    expect(await repo.consume(U)).toEqual({ remaining: 1 });
    expect(await repo.consume(U)).toEqual({ remaining: 0 });
    expect(await repo.consume(U)).toBeNull(); // 残ゼロ（超過売りなし）
    expect(await repo.remainingTotal(U)).toBe(0);
  });

  it('複数パックは合算され、古い順に消費', async () => {
    const repo = creditsRepo(db);
    await repo.grant(U, 'pi_old', 1);
    await new Promise((r) => setTimeout(r, 5));
    await repo.grant(U, 'pi_new', 10);
    expect(await repo.remainingTotal(U)).toBe(11);
    await repo.consume(U); // 古い pi_old(1)→0
    expect(await repo.remainingTotal(U)).toBe(10);
  });
});
