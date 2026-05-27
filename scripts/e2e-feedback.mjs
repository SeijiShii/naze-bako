// feedback E2E（004 計画の core, UC7/O40）: 控えめウィジェット→展開→リアクション/不具合報告→お礼。
// 匿名可（PII なし、route 文脈のみ）。full-stack no-key: frontend → vite dev-api(pglite + stub auth)。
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

// O40: 常時主張せず、トリガ（ご意見）から展開
check('UC7 ご意見トリガ表示(控えめ)', await page.getByRole('button', { name: 'フィードバック' }).isVisible());
await page.getByRole('button', { name: 'フィードバック' }).click();
await page.waitForTimeout(150);
check('UC7 展開でリアクション表示', await page.getByRole('button', { name: 'よかった' }).isVisible());

// UC7-S1: リアクション送信 → お礼（匿名・API 記録）
await page.getByRole('button', { name: 'よかった' }).click();
await page.waitForTimeout(300);
check('UC7 リアクション後にお礼表示', await page.getByText('ありがとうございます。').isVisible());

// UC7-S2: 不具合報告（別セッションで bug テキスト送信）
const page2 = await browser.newPage({ viewport: { width: 390, height: 844 } });
await page2.goto(base, { waitUntil: 'networkidle' });
await page2.getByRole('button', { name: 'フィードバック' }).click();
await page2.waitForTimeout(150);
await page2.getByLabel('bug').fill('検索が見つからないことがある');
await page2.getByRole('button', { name: '送る' }).click();
await page2.waitForTimeout(300);
check('UC7 不具合報告後にお礼表示', await page2.getByText('ありがとうございます。').isVisible());

await browser.close();
const failed = results.filter((r) => !r.ok);
console.log(`\n=== E2E feedback: ${results.length - failed.length}/${results.length} passed ===`);
process.exit(failed.length === 0 ? 0 : 1);
