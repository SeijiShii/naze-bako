// セッション解決の単一窓口: トークンの issuer で guest JWT(自前署名) と Clerk JWT を振り分ける。
// guest = isVerified:false(匿名・生涯有限枠 O47)。Clerk = ClerkAuthProvider に委譲(検証済判定は JWT クレーム)。
import type { AuthProvider, VerifiedSession } from './auth-provider';
import { ClerkAuthProvider } from './clerk-auth-provider';
import { GUEST_ISS, peekIssuer, verifyGuestToken } from './guest-token';

export interface ResolveSessionDeps {
  guestSecret: string | undefined;
  clerkProvider?: AuthProvider;
  now?: () => number;
}

/** Bearer トークンを検証して VerifiedSession を返す。無効/未指定は null。 */
export async function resolveSession(
  token: string | undefined,
  deps: ResolveSessionDeps,
): Promise<VerifiedSession | null> {
  if (!token) return null;

  // guest JWT(自前 issuer)は Clerk を経由せずローカル検証。
  if (peekIssuer(token) === GUEST_ISS) {
    if (!deps.guestSecret) return null;
    const sub = verifyGuestToken(token, deps.guestSecret, { now: deps.now });
    return sub ? { clerkUserId: sub, isVerified: false } : null;
  }

  // それ以外は Clerk JWT として検証。
  const provider = deps.clerkProvider ?? new ClerkAuthProvider();
  return provider.verify(token);
}
