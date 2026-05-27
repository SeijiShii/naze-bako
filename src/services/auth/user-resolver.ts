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

/** subject に対応する users 行を返す。無ければ作成（初回書き込み操作で遅延作成）。 */
export async function resolveUser(db: DB, session: VerifiedSession): Promise<User> {
  const d = db as unknown as DbLike;
  const existing = (await d
    .select()
    .from(users)
    .where(eq(users.clerkUserId, session.clerkUserId))
    .limit(1)) as User[];
  if (existing[0]) {
    // 既存行の検証状態が昇格していれば反映（匿名→検証済の同期）。
    if (session.isVerified && !existing[0].isVerified) {
      const updated = (await (db as unknown as { update: (t: unknown) => any }) // eslint-disable-line @typescript-eslint/no-explicit-any
        .update(users)
        .set({ isVerified: true })
        .where(eq(users.id, existing[0].id))
        .returning()) as User[];
      return updated[0] ?? existing[0];
    }
    return existing[0];
  }
  const created = (await d
    .insert(users)
    .values({
      id: randomUUID(),
      clerkUserId: session.clerkUserId,
      isVerified: session.isVerified,
    })
    .returning()) as User[];
  const row = created[0];
  if (!row) throw new Error('failed to create user');
  return row;
}
