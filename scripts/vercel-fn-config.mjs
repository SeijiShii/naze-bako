// Vercel 関数 (.vc-config.json) の設定ロジック。build-vercel.mjs とテストで共有する。
//
// ⚠ 生 body 必須ルート (Stripe webhook 等) は shouldAddHelpers:false を出す (CF-20260607-001):
//   shouldAddHelpers:true だと Vercel ランチャがリクエスト body を事前パース/消費して req.body に
//   詰めるため、生バイト列が失われる。Stripe webhook の署名検証は Stripe が署名した生バイト列その
//   ものを要求するので、生 body が壊れると署名検証が必ず失敗 (400) し、課金イベントが DB に一度も
//   記録されない。@vercel/node の `export const config = { api: { bodyParser:false } }` は custom
//   esbuild ビルドでは読まれないため、ここ (ビルダー側) で per-route に制御する。
export const RAW_BODY_ROUTES = new Set(['api/webhooks/stripe']);

/** 関数名 (例 'api/webhooks/stripe') から .vc-config.json の内容オブジェクトを返す。 */
export function vcConfigObject(name) {
  return {
    runtime: 'nodejs22.x',
    handler: 'index.mjs',
    launcherType: 'Nodejs',
    // 生 body 必須ルートだけ helpers を付けない (body 事前消費を抑止)。
    shouldAddHelpers: !RAW_BODY_ROUTES.has(name),
  };
}
