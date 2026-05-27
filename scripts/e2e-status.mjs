// UC3 状態遷移 E2E（questions §6.2）: 分かった→resolved（一言添え + 控えめ「スッキリ」確認）/
// もやもや→mulling。status チップがサーバ正で更新される。煽りなし（控えめ）。
// full-stack no-key: frontend → vite dev-api(pglite + stub auth + stub AI)。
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

// dev-api(pglite シングルトン)は run をまたいで蓄積するため、タイトルを run ごとに一意化（衝突回避）
const tag = Date.now();
// --- 分かった → resolved ---
const tR = `なんで氷は水に浮くんだろう?#${tag}`;
await page.getByLabel('title').fill(tR);
await page.getByRole('button', { name: '問いを貯める' }).click();
await page.waitForTimeout(400);
await page.getByRole('heading', { level: 2, name: tR }).first().click();
await page.getByRole('button', { name: 'AI に聞く' }).click();
await page.waitForTimeout(600);
await page.getByLabel('user_summary').fill('密度が小さくなるから浮く、と理解した');
await page.getByRole('button', { name: 'まとめを残す' }).click();
await page.waitForTimeout(500);
check('UC3 控えめな「スッキリ」確認表示', await page.getByRole('status').filter({ hasText: 'スッキリ' }).isVisible());
const resolvedCard = page.locator('[data-question-card]').filter({ has: page.locator('[data-status="resolved"]') });
check('UC3 該当の問いが resolved チップに更新', (await resolvedCard.count()) >= 1);

// --- もやもや → mulling ---
const tM = `なんで時間は戻らないんだろう?#${tag}`;
await page.getByLabel('title').fill(tM);
await page.getByRole('button', { name: '問いを貯める' }).click();
await page.waitForTimeout(400);
await page.getByRole('heading', { level: 2, name: tM }).first().click();
await page.getByRole('button', { name: 'また考える' }).click();
await page.waitForTimeout(500);
const mullingCard = page.locator('[data-question-card]').filter({ has: page.locator('[data-status="mulling"]') });
check('UC3 「また考える」で mulling チップに更新', (await mullingCard.count()) >= 1);

await browser.close();
const failed = results.filter((r) => !r.ok);
console.log(`\n=== E2E status(UC3): ${results.length - failed.length}/${results.length} passed ===`);
process.exit(failed.length === 0 ? 0 : 1);
