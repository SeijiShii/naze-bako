// _shared/auth: 認証プロバイダ抽象（O35 injectable）。
// 実 Clerk は ClerkAuthProvider（最終 Phase / release で実キー配線）。テストは mock を注入。
export interface VerifiedSession {
  clerkUserId: string;
  isVerified: boolean; // 匿名(Clerk Anonymous)=false / アカウント連携済=true
}

export interface AuthProvider {
  /** セッション(Cookie/JWT)を検証。匿名含め有効なら subject を返し、無効なら null。 */
  verify(token: string | undefined): Promise<VerifiedSession | null>;
}

/** 解決済みリクエスト認証コンテキスト（userId は users.id、SEC-001 の唯一の出所）。 */
export interface AuthContext {
  userId: string;
  isVerified: boolean;
  isAnonymous: boolean;
}
