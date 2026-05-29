// /api クライアント。本番は Clerk セッショントークンを Authorization に付与、
// dev/E2E は keyless（getter 未登録 → トークンなし → dev-api の stub auth が受ける）。
// これにより同じフロントコードが「実 Clerk あり/なし」両方で動く（白画面回避、§4.5.1#0）。

let tokenGetter: (() => Promise<string | null>) | null = null;

/** Clerk ブートストラップ（keyed 本番のみ）が getToken を登録する。dev/E2E では未登録のまま。 */
export function setAuthTokenGetter(
  fn: (() => Promise<string | null>) | null,
): void {
  tokenGetter = fn;
}

// ゲスト(匿名)セッション（O22 fallback）。Clerk セッションが無い訪問者でも /api を使えるよう、
// サーバ署名の guest token を取得して localStorage に永続し Bearer に付ける（生涯有限枠 O47）。
const GUEST_TOKEN_KEY = "nb_guest_token";

function isJwtExpired(jwt: string): boolean {
  try {
    const part = jwt.split(".")[1];
    if (!part) return true;
    const json = atob(part.replace(/-/g, "+").replace(/_/g, "/"));
    const exp = (JSON.parse(json) as { exp?: number }).exp;
    if (typeof exp !== "number") return true;
    return exp * 1000 < Date.now() + 60_000; // 60s バッファ
  } catch {
    return true;
  }
}

/** localStorage の guest token を返す。無い/期限切れなら /api/auth/guest で発行して永続。 */
export async function getOrCreateGuestToken(): Promise<string | null> {
  try {
    const cached = localStorage.getItem(GUEST_TOKEN_KEY);
    if (cached && !isJwtExpired(cached)) return cached;
    const r = await fetch("/api/auth/guest", { method: "POST" });
    if (!r.ok) return null;
    const { token } = (await r.json()) as { token?: string };
    if (typeof token === "string" && token) {
      localStorage.setItem(GUEST_TOKEN_KEY, token);
      return token;
    }
    return null;
  } catch {
    return null;
  }
}

/** 認証ヘッダを自動付与する fetch。トークンが取れなければ付けない（keyless 経路）。 */
export async function apiFetch(
  path: string,
  opts: RequestInit = {},
): Promise<Response> {
  const headers = new Headers(opts.headers);
  if (opts.body && !headers.has("content-type")) {
    headers.set("content-type", "application/json");
  }
  const token = tokenGetter ? await tokenGetter() : null;
  if (token) headers.set("authorization", `Bearer ${token}`);
  return fetch(path, { ...opts, headers });
}
