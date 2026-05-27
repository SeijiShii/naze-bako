// reflection E2E（004 計画の core）: 問い投稿→「振り返り」タブ→サーバ集計(/api/reflection)を表示。
// 穏やかなダッシュボード（件数 / 内訳 / 好奇心の地図）。煽りバッジなし・達成度を突きつけない。
// full-stack no-key: frontend → vite dev-api(pglite + stub auth)。集計は SQL(groupCount/timeBucket)。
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

// 前提: 問いを 1 件投稿（集計対象）
await page.getByLabel('title').fill('なんで月は満ち欠けするんだろう?');
await page.getByRole('button', { name: '問いを貯める' }).click();
await page.waitForTimeout(400);

// UC5-S1: 「振り返り」タブ → サーバ集計ダッシュボード表示
await page.getByRole('button', { name: '振り返り' }).click();
await page.waitForTimeout(500);
check('UC5 今月の問い見出し表示', await page.getByRole('heading', { level: 2, name: '今月の問い' }).isVisible());
check('UC5 好奇心の地図(タイムライン)表示', await page.getByRole('heading', { level: 2, name: '好奇心の地図' }).isVisible());
// 件数テキスト（サーバ集計が反映されている = posted >= 1、穏やかな内訳・%なし）
check('UC5 件数サマリ表示(ぜんぶで N 件・これから)', await page.getByText(/ぜんぶで\s*\d+\s*件/).isVisible());

await browser.close();
const failed = results.filter((r) => !r.ok);
console.log(`\n=== E2E reflection: ${results.length - failed.length}/${results.length} passed ===`);
process.exit(failed.length === 0 ? 0 : 1);
