// questions E2E（004 計画の core）: 投稿→一覧→API 永続→reload 保持 / 空タイトル検証。
// full-stack no-key: frontend → vite dev-api(pglite + stub auth)。実 Clerk/AI/Stripe 不要。
// data-handoff(アカウント連携)journey は実 Clerk test モードが要るため release で実施。
import { chromium } from 'playwright';

const base = process.argv[2] ?? 'http://localhost:5174';
const results = [];
const check = (name, ok) => {
  results.push({ name, ok });
  console.log(`${ok ? 'PASS' : 'FAIL'}: ${name}`);
};

await fetch(`${base}/api/__reset`, { method: 'POST' }); // dev/E2E: クリーンスレート（run 間汚染防止）
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
await page.goto(base, { waitUntil: 'networkidle' });

// UC1-S2 (edge): 空タイトルは送信されない（インライン alert）
await page.getByRole('button', { name: '問いを貯める' }).click();
check('UC1-S2 空タイトルで alert 表示・未送信', await page.getByRole('alert').isVisible());

// UC1-S1 (happy): 投稿 → 一覧先頭に表示（API 永続）。dev-api 蓄積に備えタイトル一意化。
const title = `なんでE2Eは大事なんだろう?#${Date.now()}`;
await page.getByLabel('title').fill(title);
await page.getByRole('button', { name: '問いを貯める' }).click();
await page.waitForTimeout(400);
check('UC1-S1 投稿が一覧に即時表示(楽観UI)', await page.getByRole('heading', { level: 2, name: title }).first().isVisible());

// 永続検証: リロードしても残る（dev-api/pglite に保存された）
await page.reload({ waitUntil: 'networkidle' });
await page.waitForTimeout(400);
check('PERSIST リロード後も問いが保持(API 永続)', await page.getByRole('heading', { level: 2, name: title }).first().isVisible());

// 未調査チップ + 問い文主役
check('UC1 未調査チップ表示', await page.getByText('未調査').first().isVisible());

await browser.close();
const failed = results.filter((r) => !r.ok);
console.log(`\n=== E2E questions: ${results.length - failed.length}/${results.length} passed ===`);
process.exit(failed.length === 0 ? 0 : 1);
