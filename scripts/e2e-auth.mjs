// auth E2E（revise_002 account-linking 004 計画の no-key スライス）。
// 連携導線(AccountLink) / 連携済メニュー(AccountMenu) の表示、UC-UNLINK 連携解除＝全削除の 2 段階確認 →
// DELETE /api/me 実行 → データ消滅、UC-UL-2 キャンセルで非削除、を headless full-stack(pglite + stub auth)で検証。
// dev/E2E は `?e2e_account=signed|guest` で account シームを注入（main.tsx）。
// UC-LINK / マルチデバイス引き継ぎ / 非破壊サインアウト後の再サインインは実 Clerk 必須 → /flow:release（004 §4）。
import { chromium } from 'playwright';

const base = process.argv[2] ?? 'http://localhost:5176';
const results = [];
const check = (name, ok) => {
  results.push({ name, ok });
  console.log(`${ok ? 'PASS' : 'FAIL'}: ${name}`);
};

const browser = await chromium.launch();

// --- UC-LINK 導線: 未連携ゲストには「アカウントを連携」導線が出る ---
await fetch(`${base}/api/__reset`, { method: 'POST' });
{
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  await page.goto(`${base}/?e2e_account=guest`, { waitUntil: 'networkidle' });
  await page.getByRole('button', { name: '書き出し' }).click();
  await page.waitForTimeout(200);
  check(
    'UC-LINK 導線: 未連携ゲストに「アカウントを連携する」導線',
    await page.getByRole('button', { name: 'アカウントを連携する' }).isVisible(),
  );
  await page.close();
}

// --- UC-SIGNOUT 導線 + UC-UL-2 キャンセル(非削除) ---
await fetch(`${base}/api/__reset`, { method: 'POST' });
{
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  await page.goto(`${base}/?e2e_account=signed`, { waitUntil: 'networkidle' });
  // 問いを 1 件作る（削除対象データ）
  await page.getByLabel('title').fill('なんで連携解除でデータが消えるんだろう?');
  await page.getByRole('button', { name: '問いを貯める' }).click();
  await page.waitForTimeout(400);

  await page.getByRole('button', { name: '書き出し' }).click();
  await page.waitForTimeout(200);

  check(
    'UC-SIGNOUT 導線: 連携済メニューに「サインアウト」',
    await page.getByRole('button', { name: 'サインアウト' }).isVisible(),
  );

  // UC-UL-2: 連携解除 CTA → 1 段階目で「やめる」→ 削除されない
  await page.getByRole('button', { name: '連携を解除して全データを削除' }).click();
  await page.waitForTimeout(150);
  check(
    'UC-UL-2: 2 段階目で確認ボタンが出る（即削除しない）',
    await page.getByRole('button', { name: '本当に解除して全削除（取り消せません）' }).isVisible(),
  );
  await page.getByRole('button', { name: 'やめる' }).click();
  await page.waitForTimeout(150);
  // データが残っていること（home に戻って問いが見える）
  await page.getByRole('button', { name: '問い' }).click();
  await page.waitForTimeout(200);
  check(
    'UC-UL-2: キャンセル後もデータは削除されない',
    await page.getByText('なんで連携解除でデータが消えるんだろう?').isVisible(),
  );
  await page.close();
}

// --- UC-UL-1 連携解除＝全削除: 2 段階確認 → DELETE /api/me → データ消滅 ---
await fetch(`${base}/api/__reset`, { method: 'POST' });
{
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  await page.goto(`${base}/?e2e_account=signed`, { waitUntil: 'networkidle' });
  await page.getByLabel('title').fill('連携解除で本当に消えるか');
  await page.getByRole('button', { name: '問いを貯める' }).click();
  await page.waitForTimeout(400);

  await page.getByRole('button', { name: '書き出し' }).click();
  await page.waitForTimeout(200);
  await page.getByRole('button', { name: '連携を解除して全データを削除' }).click();
  await page.waitForTimeout(150);
  // 確認 → DELETE /api/me 発火 + reload。reload を待つ。
  await Promise.all([
    page.waitForLoadState('networkidle'),
    page.getByRole('button', { name: '本当に解除して全削除（取り消せません）' }).click(),
  ]);
  await page.waitForTimeout(500);
  // 新規ゲストで再開 → 問いは消えている（home）
  const stillThere = await page
    .getByText('連携解除で本当に消えるか')
    .isVisible()
    .catch(() => false);
  check('UC-UL-1: 連携解除＝全削除でデータが消える（再開後に問いなし）', !stillThere);
  await page.close();
}

// --- UC-REG-1/2: ゲスト通常フロー + 既存「全データを削除」(書き出し画面)が不変 ---
await fetch(`${base}/api/__reset`, { method: 'POST' });
{
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  await page.goto(base, { waitUntil: 'networkidle' }); // account シーム無し = 従来ゲスト
  await page.getByLabel('title').fill('回帰: 従来ゲストで問いを貯める');
  await page.getByRole('button', { name: '問いを貯める' }).click();
  await page.waitForTimeout(400);
  check(
    'UC-REG-1: account シーム無しの従来ゲストフローが不変（問い作成可）',
    await page.getByText('回帰: 従来ゲストで問いを貯める').isVisible(),
  );
  await page.getByRole('button', { name: '書き出し' }).click();
  await page.waitForTimeout(200);
  check(
    'UC-REG-2: 既存「全データを削除」(書き出し画面)が引き続き存在（unlink とは別導線）',
    await page.getByRole('button', { name: '全データを削除' }).isVisible(),
  );
  check(
    'UC-REG: account シーム未注入なら連携 UI は出ない（Clerk 設定有無で出し分け §6）',
    !(await page.getByRole('button', { name: 'アカウントを連携する' }).isVisible().catch(() => false)),
  );
  await page.close();
}

await browser.close();
const failed = results.filter((r) => !r.ok);
console.log(`\n=== E2E auth: ${results.length - failed.length}/${results.length} passed ===`);
process.exit(failed.length === 0 ? 0 : 1);
