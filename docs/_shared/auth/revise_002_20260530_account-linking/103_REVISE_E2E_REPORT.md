# E2E テストレポート: _shared/auth（アカウント連携・連携解除＝全削除）

- 状態: E2E green（no-key スライス 8/8）。実 Clerk 依存 journey は /flow:release 委譲
- FW: Playwright（bespoke headless スクリプト `scripts/e2e-auth.mjs`）
- 実行コマンド: `node scripts/e2e-auth.mjs <base>`（dev server = vite + dev-api(pglite + stub auth)、**keyless** で実行）
- 対象 URL: ローカル dev（headless = Class A）
- last_updated: 2026-05-30T09:35:00+09:00

## 実行前提（no-key で UI を到達可能にする仕組み）
- 連携 UI(AccountMenu/AccountLink) は App の `account` シーム注入時のみ表示（spec §6: Clerk 設定有無で出し分け）。
- dev/E2E は keyless 時に `?e2e_account=signed|guest` で account シームを mock 注入（main.tsx `devMockAccount`、本番 keyed では無効）。
- E2E は keyless 起動（`.env.development.local` の Clerk dev key を外した状態）で実行。

## journey 別結果
| journey (004 由来) | spec | 結果 | 備考 |
|---|---|---|---|
| UC-LINK 導線 | e2e-auth.mjs | ✅ | 未連携ゲストに「アカウントを連携する」導線表示 |
| UC-SIGNOUT 導線 | e2e-auth.mjs | ✅ | 連携済メニューに「サインアウト」表示（非破壊） |
| UC-UL-2 キャンセル | e2e-auth.mjs | ✅ | 2 段階目で確認ボタン出現（即削除しない）+ キャンセルで非削除 |
| UC-UL-1 連携解除＝全削除 | e2e-auth.mjs | ✅ | 2 段階確認 → DELETE /api/me 発火 → 再開後にデータ消滅（full-stack） |
| UC-REG-1 ゲスト不変 | e2e-auth.mjs | ✅ | account シーム無しの従来ゲストフロー不変 |
| UC-REG-2 既存削除導線 | e2e-auth.mjs | ✅ | 書き出し画面「全データを削除」が unlink と別導線で存続 |
| UC-REG 出し分け | e2e-auth.mjs | ✅ | account 未注入なら連携 UI 非表示（§6） |

## /flow:release 委譲（実 Clerk 必須、004 §4）
| journey | 理由 |
|---|---|
| E2E-LINK-1/3（実サインインでの連携・R5 衝突） | Clerk SignIn/SignUp + 実セッション必須 |
| E2E-LINK-2（マルチデバイス引き継ぎ） | 別端末 = 実 Clerk セッション必須（004 §4 で実キー明記） |
| E2E-SO-1/2（サインアウト→再サインイン復元） | 実 Clerk signOut + re-signin 必須 |
- これらは release Phase 2（実機目視）で確認。ロジック自体は unit（link-account/unlink-account/account-actions）+ AccountMenu component test で no-key 検証済。

## flaky / quarantine
- なし（8/8 安定 green）。

## 検出した実装バグ (fix seed)
- なし。

## metrics
metrics: { wall_clock_min: ~12, e2e_specs: 1(scripts/e2e-auth.mjs), checks: 8, pass: 8, fail: 0, flaky: 0 }
