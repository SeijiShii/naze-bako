// Clerk subject → users.id 解決（未存在なら遅延作成、論点-DB-002/AUTH-002）。
import { randomUUID } from 'node:crypto';
import { eq } from 'drizzle-orm';
import type { DB } from '@/db/client';
import { users, type User } from '@/db/schema';
import type { VerifiedSession } from './auth-provider';

type DbLike = {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  select: (...a: unknown[]) => any;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  insert: (t: unknown) => any;
};

async function findByClerk(d: DbLike, clerkUserId: string): Promise<User | undefined> {
  const rows = (await d
    .select()
    .from(users)
    .where(eq(users.clerkUserId, clerkUserId))
    .limit(1)) as User[];
  return rows[0];
}

/** 既存行が匿名→検証済へ昇格していれば反映（冪等）。 */
async function promoteIfNeeded(db: DB, existing: User, session: VerifiedSession): Promise<User> {
  if (session.isVerified && !existing.isVerified) {
    const updated = (await (db as unknown as { update: (t: unknown) => any }) // eslint-disable-line @typescript-eslint/no-explicit-any
      .update(users)
      .set({ isVerified: true })
      .where(eq(users.id, existing.id))
      .returning()) as User[];
    return updated[0] ?? existing;
  }
  return existing;
}

/**
 * subject に対応する users 行を返す。無ければ作成（初回書き込み操作で遅延作成）。
 *
 * 競合耐性: SPA はロード時に複数 API を並列で投げるため、未作成 subject で複数リクエストが
 * 同時に lazy-create を試みると、素朴な INSERT は users.clerk_user_id unique 違反で 500 になる
 * （CF: naze-bako 本番、サインイン直後の /api/quota /api/questions 同時 500）。
 * INSERT を onConflictDoNothing にし、0 行（＝他リクエストが先に作成）なら再 SELECT で確定して
 * 同一行へ収束させる（get-or-create を冪等化）。
 */
export async function resolveUser(db: DB, session: VerifiedSession): Promise<User> {
  const d = db as unknown as DbLike;
  const existing = await findByClerk(d, session.clerkUserId);
  if (existing) return promoteIfNeeded(db, existing, session);

  const created = (await d
    .insert(users)
    .values({
      id: randomUUID(),
      clerkUserId: session.clerkUserId,
      isVerified: session.isVerified,
    })
    .onConflictDoNothing({ target: users.clerkUserId })
    .returning()) as User[];
  if (created[0]) return created[0];

  // onConflictDoNothing で 0 行 = 並行リクエストが先に作成済み → 再 SELECT で確定（必要なら昇格）。
  const after = await findByClerk(d, session.clerkUserId);
  if (after) return promoteIfNeeded(db, after, session);
  throw new Error('failed to create user');
}
