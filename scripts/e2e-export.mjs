// export E2E（004 計画の core）: 「書き出し」タブ→価格透明性(O43)確認→無料データ書き出し(CSV/JSON)。
// PDF 購入(実 Stripe)は release。データ可搬性は無料・no-key で full-stack 検証。
import { chromium } from 'playwright';

const base = process.argv[2] ?? 'http://localhost:5176';
const results = [];
const check = (name, ok) => {
  results.push({ name, ok });
  console.log(`${ok ? 'PASS' : 'FAIL'}: ${name}`);
};

await fetch(`${base}/api/__reset`, { method: 'POST' }); // dev/E2E: クリーンスレート（run 間汚染防止）
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
await page.goto(base, { waitUntil: 'networkidle' });

// 前提: 問いを 1 件（書き出し対象データ）
await page.getByLabel('title').fill('なんで海は塩辛いんだろう?');
await page.getByRole('button', { name: '問いを貯める' }).click();
await page.waitForTimeout(400);

// UC6-S1: 「書き出し」タブ
await page.getByRole('button', { name: '書き出し' }).click();
await page.waitForTimeout(200);

// O43: 価格 + 対価が購入 CTA より前・ファーストビュー内に明示
check('UC6 価格透明性(100円で書き出せます)', await page.locator('[data-price-disclosure]').isVisible());
check('UC6 PDF 購入 CTA 表示', await page.getByRole('button', { name: /PDF を作る/ }).isVisible());

// UC6-S2: 無料データ書き出し（CSV）→ ダウンロード発火（サーバ生成、CSV インジェクション対策済）
const [download] = await Promise.all([
  page.waitForEvent('download'),
  page.getByRole('button', { name: 'CSV' }).click(),
]);
check('UC6 CSV ダウンロード発火', download.suggestedFilename().endsWith('.csv'));

// JSON も
const [dl2] = await Promise.all([
  page.waitForEvent('download'),
  page.getByRole('button', { name: 'JSON' }).click(),
]);
check('UC6 JSON ダウンロード発火', dl2.suggestedFilename().endsWith('.json'));

await browser.close();
const failed = results.filter((r) => !r.ok);
console.log(`\n=== E2E export: ${results.length - failed.length}/${results.length} passed ===`);
process.exit(failed.length === 0 ? 0 : 1);
