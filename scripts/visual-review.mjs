// 一時: P4.4b headless 視覚レビュー用スクショ取得（design-system 適合チェック）。
// 使い方: vite preview を別プロセスで起動 → node scripts/_visual-review.mjs <baseURL>
import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';

const base = process.argv[2] ?? 'http://localhost:4173';
const out = '/tmp/nazebako-shots';
mkdirSync(out, { recursive: true });

const browser = await chromium.launch();
// モバイル中心（PWA、design-system）+ デスクトップ
const page = await browser.newPage({ viewport: { width: 390, height: 844 } });

async function shot(name) {
  await page.screenshot({ path: `${out}/${name}.png`, fullPage: true });
  console.log('shot:', name);
}

await page.goto(base, { waitUntil: 'networkidle' });
await shot('01-home-empty');

// 問いを 1 件貯める → 一覧表示
await page.getByLabel('title').fill('なんで空は青いんだろう?');
await page.getByRole('button', { name: '問いを貯める' }).click();
await page.waitForTimeout(200);
await shot('02-home-with-question');

// 調査パネル（問いをクリック）
await page.getByRole('heading', { level: 2, name: 'なんで空は青いんだろう?' }).click();
await page.waitForTimeout(200);
await shot('03-investigate-idle');

// 振り返り
await page.getByRole('button', { name: '振り返り' }).click();
await page.waitForTimeout(200);
await shot('04-reflection');

// 書き出し（O43 価格透明性）
await page.getByRole('button', { name: '書き出し' }).click();
await page.waitForTimeout(200);
await shot('05-export');

await browser.close();
console.log('done ->', out);
