import { describe, it, expect } from 'vitest';
// build-vercel.mjs と共有する関数 config モジュール（scripts/ は vitest include 外なので
// テスト可能な純粋ロジックをここに切り出して両者から参照する）。
import { RAW_BODY_ROUTES, vcConfigObject } from '../../../scripts/vercel-fn-config.mjs';

// CF-20260607-001 リグレッション:
// custom Build Output API ビルダーが .vc-config.json に shouldAddHelpers:true を一律付与すると
// Vercel ランチャがリクエスト body を事前パース/消費して生バイト列が失われ、
// Stripe webhook の署名検証が必ず失敗 → 課金(credits/pdf_purchases)が DB に一度も記録されない。
// 生 body 必須ルートだけ shouldAddHelpers:false を出すことを固定する。
describe('vercel function config — raw body routes (CF-20260607-001)', () => {
  it('Stripe webhook ルートは RAW_BODY_ROUTES に含まれる', () => {
    expect(RAW_BODY_ROUTES.has('api/webhooks/stripe')).toBe(true);
  });

  it('Stripe webhook 関数は shouldAddHelpers:false（生 body 保持）', () => {
    expect(vcConfigObject('api/webhooks/stripe').shouldAddHelpers).toBe(false);
  });

  it('通常関数（catchall）は shouldAddHelpers:true のまま', () => {
    expect(vcConfigObject('api/catchall').shouldAddHelpers).toBe(true);
  });

  it('共通フィールド（runtime/handler/launcherType）は維持される', () => {
    const c = vcConfigObject('api/catchall');
    expect(c.runtime).toBe('nodejs22.x');
    expect(c.handler).toBe('index.mjs');
    expect(c.launcherType).toBe('Nodejs');
  });
});
