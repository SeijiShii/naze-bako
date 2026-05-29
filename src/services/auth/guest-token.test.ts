import { describe, it, expect } from 'vitest';
import { GUEST_ISS, GUEST_SUB_PREFIX, mintGuestToken, peekIssuer, verifyGuestToken } from './guest-token';
import { resolveSession } from './resolve-session';
import type { AuthProvider } from './auth-provider';

const SECRET = 'test-guest-secret-0123456789abcdef';

describe('guest-token (O22 匿名 fallback)', () => {
  it('mint → verify ラウンドトリップで sub を返す', () => {
    const token = mintGuestToken(SECRET);
    const sub = verifyGuestToken(token, SECRET);
    expect(sub).toMatch(new RegExp(`^${GUEST_SUB_PREFIX}`));
    expect(peekIssuer(token)).toBe(GUEST_ISS);
  });

  it('毎回ユニークな sub を発行する', () => {
    expect(verifyGuestToken(mintGuestToken(SECRET), SECRET)).not.toBe(
      verifyGuestToken(mintGuestToken(SECRET), SECRET),
    );
  });

  it('改ざん署名は null', () => {
    const token = mintGuestToken(SECRET);
    const tampered = token.slice(0, -3) + 'AAA';
    expect(verifyGuestToken(tampered, SECRET)).toBeNull();
  });

  it('別 secret では検証失敗', () => {
    const token = mintGuestToken(SECRET);
    expect(verifyGuestToken(token, 'other-secret')).toBeNull();
  });

  it('payload 改ざん(sub 差し替え)は署名不一致で null', () => {
    const token = mintGuestToken(SECRET);
    const [h, , s] = token.split('.');
    const forged = `${h}.${Buffer.from(JSON.stringify({ sub: 'guest_evil', iss: GUEST_ISS, iat: 0, exp: 9999999999 })).toString('base64url')}.${s}`;
    expect(verifyGuestToken(forged, SECRET)).toBeNull();
  });

  it('期限切れは null', () => {
    const past = mintGuestToken(SECRET, { now: () => 1_000_000_000_000, ttlSec: 10 });
    expect(verifyGuestToken(past, SECRET, { now: () => 2_000_000_000_000 })).toBeNull();
  });

  it('issuer が guest でない JWT 形は guest 検証で null', () => {
    const fake = `${Buffer.from('{}').toString('base64url')}.${Buffer.from(JSON.stringify({ iss: 'clerk', sub: 'x' })).toString('base64url')}.sig`;
    expect(verifyGuestToken(fake, SECRET)).toBeNull();
    expect(peekIssuer(fake)).toBe('clerk');
  });

  it('未指定/壊れたトークンは null', () => {
    expect(verifyGuestToken(undefined, SECRET)).toBeNull();
    expect(verifyGuestToken('not-a-jwt', SECRET)).toBeNull();
    expect(peekIssuer('garbage')).toBeNull();
  });
});

describe('resolveSession 振り分け', () => {
  it('guest JWT は Clerk を経由せず isVerified:false で解決', async () => {
    const token = mintGuestToken(SECRET);
    const clerk: AuthProvider = { verify: async () => { throw new Error('Clerk を呼んではいけない'); } };
    const s = await resolveSession(token, { guestSecret: SECRET, clerkProvider: clerk });
    expect(s).toEqual({ clerkUserId: expect.stringMatching(/^guest_/), isVerified: false });
  });

  it('guest issuer だが署名不正なら null (Clerk へフォールバックしない)', async () => {
    const token = mintGuestToken(SECRET).slice(0, -3) + 'zzz';
    const clerk: AuthProvider = { verify: async () => ({ clerkUserId: 'should-not', isVerified: true }) };
    expect(await resolveSession(token, { guestSecret: SECRET, clerkProvider: clerk })).toBeNull();
  });

  it('Clerk JWT(非 guest issuer)は ClerkProvider に委譲', async () => {
    const clerkToken = `${Buffer.from('{}').toString('base64url')}.${Buffer.from(JSON.stringify({ iss: 'https://clerk.example', sub: 'user_1' })).toString('base64url')}.sig`;
    const clerk: AuthProvider = { verify: async () => ({ clerkUserId: 'user_1', isVerified: true }) };
    const s = await resolveSession(clerkToken, { guestSecret: SECRET, clerkProvider: clerk });
    expect(s).toEqual({ clerkUserId: 'user_1', isVerified: true });
  });

  it('トークン無しは null', async () => {
    expect(await resolveSession(undefined, { guestSecret: SECRET })).toBeNull();
  });
});
