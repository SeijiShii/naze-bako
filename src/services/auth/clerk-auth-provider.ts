// 実 Clerk 認証プロバイダ（O35 実装アーム、release で実キー配線）。AuthProvider 準拠。
// フロントは getToken() の JWT を Authorization: Bearer で送る → ここで検証し subject を解決。
// 匿名(Clerk Anonymous)/検証済の区別は JWT クレームで受ける（release で JWT テンプレート確認）。
import { verifyToken } from "@clerk/backend";
import type { AuthProvider, VerifiedSession } from "./auth-provider";

export class ClerkAuthProvider implements AuthProvider {
  constructor(private readonly secretKey = process.env.CLERK_SECRET_KEY) {
    if (!secretKey) throw new Error("CLERK_SECRET_KEY is not set");
  }

  async verify(token: string | undefined): Promise<VerifiedSession | null> {
    if (!token) return null;
    try {
      const payload = await verifyToken(token, { secretKey: this.secretKey });
      const clerkUserId = payload.sub;
      if (!clerkUserId) return null;
      // 検証済シグナル: JWT クレーム（session token をカスタマイズして付与）。未知は匿名=false（保守的＝低枠）。
      // 確定方式（2026-05-30）: Clerk dashboard で session token に { "verified": true } を追加する。
      // naze-bako は email の値を使わない（表示/送信/保存なし）ため、PII を JWT に載せない verified マーカーを採用。
      // email / email_verified は後方互換のフォールバックとして残す（値ではなく存在のみ判定）。
      const claims = payload as Record<string, unknown>;
      const isVerified =
        claims.verified === true ||
        typeof claims.email === "string" ||
        claims.email_verified === true;
      return { clerkUserId, isVerified };
    } catch {
      return null; // 署名不正 / 期限切れ等
    }
  }
}
