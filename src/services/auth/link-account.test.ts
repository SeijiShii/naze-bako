// アカウント連携（O22 案A 昇格）+ R5 unique 衝突ガード + マルチデバイス resolve。
import { randomUUID } from 'node:crypto';
import { eq } from 'drizzle-orm';
import { beforeEach, describe, expect, it } from 'vitest';
import type { DB } from '@/db/client';
import { users, type User } from '@/db/schema';
import { makeTestDb } from '@/test/pglite';
import { linkAnonymousToAccount } from './link-account';
import { resolveUser } from './user-resolver';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const ins = (db: DB, t: unknown, v: unknown) => (db as any).insert(t).values(v);
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const all = (db: DB, t: unknown, where: unknown) => (db as any).select().from(t).where(where);

let db: DB;
beforeEach(async () => {
  db = await makeTestDb();
});

describe('linkAnonymousToAccount (連携＝昇格, 案A)', () => {
  it('L1: 匿名 users 行を昇格（is_verified=true, clerk_user_id 差し替え）し mergedUserId を返す', async () => {
    const anonId = randomUUID();
    await ins(db, users, { id: anonId, clerkUserId: `guest_${anonId}`, isVerified: false });
    const r = await linkAnonymousToAccount(db, anonId, 'clerk_acct_1');
    expect(r.alreadyLinked).toBe(false);
    expect(r.mergedUserId).toBe(anonId); // 同一行を昇格（user_id 不変＝子データの所有者強制が壊れない）
    const row = ((await all(db, users, eq(users.id, anonId))) as User[])[0];
    expect(row?.isVerified).toBe(true);
    expect(row?.clerkUserId).toBe('clerk_acct_1');
  });

  it('L2: 連携後、同一 Clerk subject で resolve すると同一 users.id を解決（マルチデバイス引き継ぎ）', async () => {
    const anonId = randomUUID();
    await ins(db, users, { id: anonId, clerkUserId: `guest_${anonId}`, isVerified: false });
    await linkAnonymousToAccount(db, anonId, 'clerk_acct_2');
    // 別端末で同じアカウントにサインイン＝同じ subject で resolve → 同一行（新規作成しない）
    const resolved = await resolveUser(db, { clerkUserId: 'clerk_acct_2', isVerified: true });
    expect(resolved.id).toBe(anonId);
    expect((await all(db, users, eq(users.clerkUserId, 'clerk_acct_2'))) as User[]).toHaveLength(1);
  });

  it('L5: 既に同一アカウント連携済ユーザーで再連携すると alreadyLinked=true の no-op（冪等）', async () => {
    const id = randomUUID();
    await ins(db, users, { id, clerkUserId: 'clerk_acct_3', isVerified: true });
    const r = await linkAnonymousToAccount(db, id, 'clerk_acct_3');
    expect(r).toEqual({ mergedUserId: id, alreadyLinked: true });
  });

  it('L6: 既存 users 行が使用済の accountClerkId へ別 guest を link → unique 違反せず既存行へ resolve（案A no-op）', async () => {
    // 端末 A: 既にアカウント X へ連携済
    const deviceA = randomUUID();
    await ins(db, users, { id: deviceA, clerkUserId: 'clerk_acct_X', isVerified: true });
    // 端末 B: 新規 guest 行。これを同じアカウント X へ link しようとする
    const deviceB = randomUUID();
    await ins(db, users, { id: deviceB, clerkUserId: `guest_${deviceB}`, isVerified: false });

    const r = await linkAnonymousToAccount(db, deviceB, 'clerk_acct_X');
    // unique 違反(500)を起こさず、既存 A 行へ resolve（端末 B guest 行は昇格しない＝放置）
    expect(r.alreadyLinked).toBe(true);
    expect(r.mergedUserId).toBe(deviceA);
    // 端末 B の guest 行は clerk_user_id 未変更（unique 制約衝突回避）
    const bRow = ((await all(db, users, eq(users.id, deviceB))) as User[])[0];
    expect(bRow?.clerkUserId).toBe(`guest_${deviceB}`);
    expect(bRow?.isVerified).toBe(false);
    // accountClerkId を持つ行は A のみ（重複行が作られていない）
    expect((await all(db, users, eq(users.clerkUserId, 'clerk_acct_X'))) as User[]).toHaveLength(1);
  });
});
