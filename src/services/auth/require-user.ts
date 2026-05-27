// requireUser / getAuthContext — SEC-001: userId は middleware 解決のみ（ボディ user_id 不信頼）。
import type { DB } from '@/db/client';
import type { AuthContext, AuthProvider } from './auth-provider';
import { resolveUser } from './user-resolver';

export class UnauthorizedError extends Error {
  readonly status = 401;
  constructor(message = 'unauthorized') {
    super(message);
    this.name = 'UnauthorizedError';
  }
}

/** セッションを検証し AuthContext を解決（匿名も許容）。無効セッションは null。 */
export async function getAuthContext(
  db: DB,
  provider: AuthProvider,
  token: string | undefined,
): Promise<AuthContext | null> {
  const session = await provider.verify(token);
  if (!session) return null;
  const user = await resolveUser(db, session);
  return {
    userId: user.id,
    isVerified: user.isVerified,
    isAnonymous: !user.isVerified,
  };
}

/** 認証必須エンドポイント用。匿名は許容（isAnonymous=true で userId あり）、無効セッションは 401。 */
export async function requireUser(
  db: DB,
  provider: AuthProvider,
  token: string | undefined,
): Promise<AuthContext> {
  const ctx = await getAuthContext(db, provider, token);
  if (!ctx) throw new UnauthorizedError('もう一度サインインが必要です');
  return ctx;
}
