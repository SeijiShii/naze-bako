// legal ページ E2E（O12 プライバシー / O14 特商法）: フッタリンク→/legal/* がレンダリングされ読める。
// 公開・有償・国内・PII アプリの必須法務。販売者情報の実値は release で確定（Class C プレースホルダ）。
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

// フッタの法務リンク表示 → プライバシーポリシーへ遷移
check('法務フッタにプライバシーポリシーリンク', await page.getByRole('link', { name: 'プライバシーポリシー' }).isVisible());
await page.getByRole('link', { name: 'プライバシーポリシー' }).click();
await page.waitForLoadState('networkidle');
check('プライバシーページ見出し表示', await page.getByRole('heading', { level: 1, name: 'プライバシーポリシー' }).isVisible());
check('プライバシー本文(第三者 AI 提供)表示', await page.getByText(/外部 AI プロバイダ/).isVisible());

// 特商法ページ（直接遷移）: 価格明示 + 販売者情報プレースホルダ（release Class C）
await page.goto(`${base}/legal/specified-commercial-transactions`, { waitUntil: 'networkidle' });
check('特商法ページ見出し表示', await page.getByRole('heading', { level: 1, name: '特定商取引法に基づく表記' }).isVisible());
check('特商法 価格(各 100 円)明示', await page.getByText(/各 100 円/).isVisible());
check('特商法 販売者情報プレースホルダ(release で確定)', await page.getByText(/公開前に確定/).isVisible());

// 戻る導線
await page.getByRole('link', { name: '← 戻る' }).click();
await page.waitForLoadState('networkidle');
check('戻るで本体(問いを貯める)に復帰', await page.getByRole('button', { name: '問いを貯める' }).isVisible());

await browser.close();
const failed = results.filter((r) => !r.ok);
console.log(`\n=== E2E legal: ${results.length - failed.length}/${results.length} passed ===`);
process.exit(failed.length === 0 ? 0 : 1);
