// データ引き継ぎ（O22、論点-AUTH-001 案A: 匿名 users 行を昇格 = clerk_user_id 差し替え + is_verified=true）。
// 子データ(questions 等)の user_id は不変 → 所有者強制が壊れない。冪等。
import { eq } from 'drizzle-orm';
import type { DB } from '@/db/client';
import { users, type User } from '@/db/schema';

export interface LinkResult {
  mergedUserId: string;
  alreadyLinked: boolean;
}

/**
 * 匿名 users 行をアカウントへ昇格。
 * @param anonUserId 匿名で作成済みの users.id
 * @param accountClerkId 連携先アカウントの Clerk subject
 */
export async function linkAnonymousToAccount(
  db: DB,
  anonUserId: string,
  accountClerkId: string,
): Promise<LinkResult> {
  const d = db as unknown as {
    select: (...a: unknown[]) => any; // eslint-disable-line @typescript-eslint/no-explicit-any
    update: (t: unknown) => any; // eslint-disable-line @typescript-eslint/no-explicit-any
  };
  const rows = (await d.select().from(users).where(eq(users.id, anonUserId)).limit(1)) as User[];
  const anon = rows[0];
  if (!anon) throw new Error('anonymous user not found');

  // 既に同じアカウントへ連携済み（冪等: 二重リンクを no-op）
  if (anon.isVerified && anon.clerkUserId === accountClerkId) {
    return { mergedUserId: anon.id, alreadyLinked: true };
  }

  const updated = (await d
    .update(users)
    .set({ clerkUserId: accountClerkId, isVerified: true })
    .where(eq(users.id, anonUserId))
    .returning()) as User[];
  const row = updated[0];
  if (!row) throw new Error('link failed');
  return { mergedUserId: row.id, alreadyLinked: false };
}
