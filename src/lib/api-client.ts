// /api クライアント。本番は Clerk セッショントークンを Authorization に付与、
// dev/E2E は keyless（getter 未登録 → トークンなし → dev-api の stub auth が受ける）。
// これにより同じフロントコードが「実 Clerk あり/なし」両方で動く（白画面回避、§4.5.1#0）。

let tokenGetter: (() => Promise<string | null>) | null = null;
let guestFallbackEnabled = false;

/** Clerk ブートストラップ（keyed 本番のみ）が getToken を登録する。dev/E2E では未登録のまま。 */
export function setAuthTokenGetter(
  fn: (() => Promise<string | null>) | null,
): void {
  tokenGetter = fn;
}

/**
 * 本番(keyed)で guest(匿名)フォールバックを有効化する。**モジュールロード時に同期呼び出し**する
 * こと（useEffect で登録すると、子コンポーネントの初回データ取得 effect が親の登録 effect より
 * 先に走り、初回 /api 呼び出しがトークン無し=401 になるため）。dev/E2E では呼ばない（stub auth）。
 */
export function enableGuestFallback(): void {
  guestFallbackEnabled = true;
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

/** guest token を破棄（全データ削除後に新規ゲストへ戻すため）。 */
export function clearGuestToken(): void {
  try {
    localStorage.removeItem(GUEST_TOKEN_KEY);
  } catch {
    /* localStorage 不可環境は無視 */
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
  // Clerk セッショントークン優先。取得不能(未署名/未ロード/getter 未登録)で本番なら guest に fallback。
  let token: string | null = null;
  try {
    token = tokenGetter ? await tokenGetter() : null;
  } catch {
    token = null;
  }
  if (!token && guestFallbackEnabled) token = await getOrCreateGuestToken();
  if (token) headers.set("authorization", `Bearer ${token}`);
  return fetch(path, { ...opts, headers });
}
