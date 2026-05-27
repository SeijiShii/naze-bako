// investigate E2E（004 計画の core 有料ループ・無料枠内）: 問い投稿→開く→「AI に聞く」→
// 進捗(O45)→AI 概説 + 出典注記 + 検索語サジェスト表示。自分の言葉でまとめ導線まで。
// full-stack no-key: frontend → vite dev-api(pglite + stub auth + stub AI)。実 OpenAI/Stripe 不要。
// paywall(枠 0)/実課金 journey は実 Stripe が要るため release で実施。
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

// 前提: 問いを 1 件投稿（investigate の対象を作る）。dev-api 蓄積に備えタイトル一意化。
const title = `なんで空は青いんだろう?#${Date.now()}`;
await page.getByLabel('title').fill(title);
await page.getByRole('button', { name: '問いを貯める' }).click();
await page.waitForTimeout(400);

// UC2-S1: 問いを開く → 調査パネル（「AI に聞く / 自分でメモ」）
await page.getByRole('heading', { level: 2, name: title }).first().click();
await page.waitForTimeout(200);
check('UC2 調査パネルに「AI に聞く」表示', await page.getByRole('button', { name: 'AI に聞く' }).isVisible());

// UC2-S2: 「AI に聞く」→ 進捗 → AI 概説（無料枠内・stub AI）
await page.getByRole('button', { name: 'AI に聞く' }).click();
await page.waitForTimeout(600);
check('UC2 AI 概説が表示(レイリー散乱)', await page.getByText('レイリー散乱').first().isVisible());

// UC2-S3: 出典注記（概説であり出典確認を）+ 検索語サジェスト + 自分の言葉まとめ導線
check('UC2 確認のヒント(検索語)表示', await page.getByText('確認のヒント:').isVisible());
check('UC2 自分の言葉でまとめ導線', await page.getByRole('button', { name: 'まとめを残す' }).isVisible());

await browser.close();
const failed = results.filter((r) => !r.ok);
console.log(`\n=== E2E investigate: ${results.length - failed.length}/${results.length} passed ===`);
process.exit(failed.length === 0 ? 0 : 1);
