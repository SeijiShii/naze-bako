// paywall E2E（投資の収益モーメント, O43）: 無料枠を使い切る→「AI に聞く」で paywall 表示。
// 価格 + 対価（100 円で 10 回）が購入 CTA より前に明示される（後出し禁止 = ダークパターン回避）。
// 実購入(Stripe Checkout)は release。ここは枠 0 → paywall 表示の no-key 検証。
import { chromium } from 'playwright';

const base = process.argv[2] ?? 'http://localhost:5176';
const results = [];
const check = (name, ok) => {
  results.push({ name, ok });
  console.log(`${ok ? 'PASS' : 'FAIL'}: ${name}`);
};

await fetch(`${base}/api/__reset`, { method: 'POST' }); // クリーンスレート（無料枠 20 にリセット）

// 対象の問いを作成 → 無料枠（MONTHLY_VERIFIED=20）を API で使い切る
const created = await (
  await fetch(`${base}/api/questions`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ title: 'なんで枠は尽きるんだろう?' }),
  })
).json();
const qid = created.id;
for (let i = 0; i < 20; i++) {
  await fetch(`${base}/api/questions/${qid}/investigate`, { method: 'POST', headers: { 'content-type': 'application/json' } });
}
// 21 回目（UI 経由）は枠 0 → paywall になるはず
const probe = await (
  await fetch(`${base}/api/questions/${qid}/investigate`, { method: 'POST', headers: { 'content-type': 'application/json' } })
).json();
check('枠消尽後の API が paywall を返す', probe.ok === false && probe.reason === 'paywall');

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
await page.goto(base, { waitUntil: 'networkidle' });

// UI: 問いを開く → 「AI に聞く」→ paywall（価格透明性 O43）
await page.getByRole('heading', { level: 2, name: 'なんで枠は尽きるんだろう?' }).first().click();
await page.getByRole('button', { name: 'AI に聞く' }).click();
await page.waitForTimeout(500);
check('枠 0 で paywall 表示（O43 価格透明性）', await page.getByText(/100 円で 10 回/).isVisible());
const price = page.getByText(/100 円で 10 回/);
const cta = page.getByRole('button', { name: '追加する' });
check('購入 CTA 表示', await cta.isVisible());
// DOM 順: 価格が CTA より前（後出し禁止）
const ok = await price.evaluate((p, c) => !!(p.compareDocumentPosition(c) & Node.DOCUMENT_POSITION_FOLLOWING), await cta.elementHandle());
check('価格が購入 CTA より前（後出し禁止）', ok);

await browser.close();
const failed = results.filter((r) => !r.ok);
console.log(`\n=== E2E paywall: ${results.length - failed.length}/${results.length} passed ===`);
process.exit(failed.length === 0 ? 0 : 1);
