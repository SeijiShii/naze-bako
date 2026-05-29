// ゲスト(匿名)セッション用の自前署名トークン (O22 fallback)。
// Clerk は匿名サインインを非サポート + 本インスタンスは email+password 必須のため、
// Clerk 経由で匿名ユーザーを作れない。よってサーバ署名の guest JWT(HS256)で匿名識別を発行し、
// verify は issuer で Clerk JWT と振り分ける(resolve-session.ts)。
// guest = isVerified:false(生涯有限枠、O47)。後でアカウント連携(O22)時に Clerk へ移行。
import { createHmac, randomUUID, timingSafeEqual } from 'node:crypto';

export const GUEST_ISS = 'naze-bako-guest';
export const GUEST_SUB_PREFIX = 'guest_';
const DEFAULT_TTL_SEC = 60 * 60 * 24 * 365; // 1 年(ゲストは長期 localStorage 永続)

interface GuestClaims {
  sub: string;
  iss: string;
  iat: number;
  exp: number;
}

function b64url(input: string | Buffer): string {
  return Buffer.from(input).toString('base64url');
}

/** 新規ゲスト識別の署名トークンを発行する。sub は毎回新しい guest UUID。 */
export function mintGuestToken(
  secret: string,
  opts: { now?: () => number; ttlSec?: number; sub?: string } = {},
): string {
  if (!secret) throw new Error('GUEST_TOKEN_SECRET is not set');
  const nowSec = Math.floor((opts.now ?? Date.now)() / 1000);
  const ttl = opts.ttlSec ?? DEFAULT_TTL_SEC;
  const header = b64url(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const claims: GuestClaims = {
    sub: opts.sub ?? `${GUEST_SUB_PREFIX}${randomUUID()}`,
    iss: GUEST_ISS,
    iat: nowSec,
    exp: nowSec + ttl,
  };
  const payload = b64url(JSON.stringify(claims));
  const data = `${header}.${payload}`;
  const sig = createHmac('sha256', secret).update(data).digest('base64url');
  return `${data}.${sig}`;
}

/** トークンの payload(検証なし)から issuer だけ読む。Clerk/guest の振り分け用。 */
export function peekIssuer(token: string): string | null {
  const parts = token.split('.');
  if (parts.length !== 3 || !parts[1]) return null;
  try {
    const claims = JSON.parse(Buffer.from(parts[1], 'base64url').toString('utf8')) as Partial<GuestClaims>;
    return typeof claims.iss === 'string' ? claims.iss : null;
  } catch {
    return null;
  }
}

/** 署名 + issuer + 有効期限を検証し、有効なら guest sub を返す。不正/期限切れは null。 */
export function verifyGuestToken(
  token: string | undefined,
  secret: string,
  opts: { now?: () => number } = {},
): string | null {
  if (!token || !secret) return null;
  const parts = token.split('.');
  if (parts.length !== 3) return null;
  const [header, payload, sig] = parts;
  if (!header || !payload || !sig) return null;

  const expected = createHmac('sha256', secret).update(`${header}.${payload}`).digest('base64url');
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;

  let claims: Partial<GuestClaims>;
  try {
    claims = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as Partial<GuestClaims>;
  } catch {
    return null;
  }
  if (claims.iss !== GUEST_ISS) return null;
  if (typeof claims.sub !== 'string' || !claims.sub.startsWith(GUEST_SUB_PREFIX)) return null;
  const nowSec = Math.floor((opts.now ?? Date.now)() / 1000);
  if (typeof claims.exp !== 'number' || claims.exp <= nowSec) return null;
  return claims.sub;
}
