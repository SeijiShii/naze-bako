// /api クライアント。本番は Clerk セッショントークンを Authorization に付与、
// dev/E2E は keyless（getter 未登録 → トークンなし → dev-api の stub auth が受ける）。
// これにより同じフロントコードが「実 Clerk あり/なし」両方で動く（白画面回避、§4.5.1#0）。

let tokenGetter: (() => Promise<string | null>) | null = null;

/** Clerk ブートストラップ（keyed 本番のみ）が getToken を登録する。dev/E2E では未登録のまま。 */
export function setAuthTokenGetter(fn: (() => Promise<string | null>) | null): void {
  tokenGetter = fn;
}

/** 認証ヘッダを自動付与する fetch。トークンが取れなければ付けない（keyless 経路）。 */
export async function apiFetch(path: string, opts: RequestInit = {}): Promise<Response> {
  const headers = new Headers(opts.headers);
  if (opts.body && !headers.has('content-type')) {
    headers.set('content-type', 'application/json');
  }
  const token = tokenGetter ? await tokenGetter() : null;
  if (token) headers.set('authorization', `Bearer ${token}`);
  return fetch(path, { ...opts, headers });
}
