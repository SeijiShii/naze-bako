# バグ修正 #C20260612-001 ドキュメントインデックス

**issue / slug**: C20260612-001 (webhook-irrelevant-event-400)
**重大度**: high
**実施日**: 2026-06-12
**状態**: 本番反映済 (2026-06-12, dpl_22oNgUr5zRkBCFaffJV4WHoNEZfu, smoke green)。Stripe dashboard test resend→200 確認のみ user 手番に残

<!-- auto-generated-start -->

## ファイル一覧
| 番号 | ファイル | 種別 | 最終更新 |
|---|---|---|---|
| 000 | [000_調査レポート.md](./000_調査レポート.md) | 調査レポート | 2026-06-12 |
| 001 | [001_ROOT_CAUSE.md](./001_ROOT_CAUSE.md) | 根本原因分析 (5 Whys) | 2026-06-12 |
| 002 | [002_FIX_PLAN.md](./002_FIX_PLAN.md) | 修正計画 (discriminated union 3 状態化) | 2026-06-12 |
| 003 | [003_REGRESSION_TEST.md](./003_REGRESSION_TEST.md) | リグレッションテスト計画 (RT-01〜14) | 2026-06-12 |
| 004 | [004_POSTMORTEM.md](./004_POSTMORTEM.md) | Postmortem (severity=high 必須) | 2026-06-12 |
| 101 | [101_FIX_IMPL_REPORT.md](./101_FIX_IMPL_REPORT.md) | 実装レポート | 2026-06-12 |
| 102 | [102_FIX_UNIT_TEST_REPORT.md](./102_FIX_UNIT_TEST_REPORT.md) | 単体テストレポート (205/205, 100%) | 2026-06-12 |

## 関連
- 親 INDEX: `../INDEX.md`
- 基準 SPEC: `../001_billing_SPEC.md`
- 起点クレーム: `../claim_C20260612-001_20260612_webhook-400-foreign-event/001_TRIAGE.md`
- 過去類似バグ: `../fix_001_20260607_webhook-rawbody-shouldaddhelpers/`

<!-- auto-generated-end -->

<!-- user-edit-start -->
<!-- user-edit-end -->
