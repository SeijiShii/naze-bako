# プロジェクトドキュメントインデックス

**最終更新**: 2026-05-27
**生成元**: /flow:concept、/flow:feature 等が自動更新

<!-- auto-generated-start -->

## 中央書類
- [`./concept.md`](./concept.md) — 全体概念設計（最新更新: 2026-05-27）
- [`./SCENARIO.md`](./SCENARIO.md) — 開発シナリオ（next-step 判断用、`/flow:auto` / 各コマンドが参照）
- [`./DOC_MAP.md`](./DOC_MAP.md) — AI 用エントリポイント（目的別アクセスガイド）
- [`./PREREQUISITES.md`](./PREREQUISITES.md) — 実装前準備チェックリスト
- [`./SECURITY_REVIEW_20260527.md`](./SECURITY_REVIEW_20260527.md) — 設計レベル脆弱性レビュー（L1、`/flow:secure`）
- [`./SPEC_REVIEW_20260527.md`](./SPEC_REVIEW_20260527.md) — 設計レビュー（全体・統合整合、`/flow:spec-review`。R1-R4 反映済）
- [`./SECURITY_DEPS_20260527.md`](./SECURITY_DEPS_20260527.md) — 依存脆弱性スキャン（`/flow:secure --phase=deps`。High×1 修正済 / Moderate×9 dev-only）
- [`./design/design-system.md`](./design/design-system.md) — デザインシステム SoT（藍×蜂蜜×生成り、`/flow:design`）
- [`./AUDIT_20260617_1528.md`](./AUDIT_20260617_1528.md) — 整合性監査（full、webhook fix live 後の鮮度再監査。Critical 0 / High 2+O56・O48 summary v3 + O62 backlink drift / Medium 3。O22 churn・O64 は PASS）
- [`./AUDIT_20260608_1412.md`](./AUDIT_20260608_1412.md) — 整合性監査（full、release-pre。O48 iconUrl v2 drift High 1 → revise_003 解消）
- [`./AUDIT_20260527_1551.md`](./AUDIT_20260527_1551.md) — 整合性監査（full、本番配線 landed 後の鮮度再監査。Critical/High/Medium 0、Low 1 reconcile 済）
- [`./AUDIT_20260527_1446.md`](./AUDIT_20260527_1446.md) — 整合性監査（full、Release gate 直前。Critical/High 0）

> **現在フェーズ**: Phase 3 完了（全 12 対象 unit + **app HTTP 統合 + E2E gate(P4.5) green 8 本33チェック + 視覚 P4.4b + Wording P4.45**）。下表「状態」列は unit 実装粒度。E2E/統合の詳細は各 `103_*_E2E_REPORT.md` と `SCENARIO.md §5` を参照。次は **P4.7 リリース工程**（実キー/実機/デプロイ）。

## 機能フォルダ
| 優先度 | 基盤 | フォルダ | 状態 | 設計完了 | 改修件数 | バグ修正件数 | クレーム件数 | INDEX |
|---|---|---|---|---|---|---|---|---|
| 3 | ✅ | [questions](./questions/) | ✅実装完了(unit) | ✅ (2026-05-27) | 0 | 0 | 0 | [INDEX](./questions/INDEX.md) |
| 3 | ❌ | [feedback](./feedback/) | ✅実装完了(unit) | ✅ (2026-05-27) | 0 | 0 | 0 | [INDEX](./feedback/INDEX.md) |
| 4 | ❌ | [investigate](./investigate/) | ✅実装完了(unit) | ✅ (2026-05-27) | 0 | 0 | 0 | [INDEX](./investigate/INDEX.md) |
| 4 | ❌ | [reflection](./reflection/) | ✅実装完了(unit) | ✅ (2026-05-27) | 0 | 0 | 0 | [INDEX](./reflection/INDEX.md) |
| 4 | ❌ | [export](./export/) | ✅実装完了(unit) | ✅ (2026-05-27) | 0 | 0 | 0 | [INDEX](./export/INDEX.md) |

## 横断フォルダ
| 優先度 | フォルダ | 状態 | 設計完了 | INDEX |
|---|---|---|---|---|
| 1 | [_shared/db](./_shared/db/) | ✅実装完了 | ✅ (2026-05-27) | [INDEX](./_shared/db/INDEX.md) |
| 1 | [_shared/ui](./_shared/ui/) | ✅実装完了 | ✅ (2026-05-27) | [INDEX](./_shared/ui/INDEX.md) |
| 2 | [_shared/auth](./_shared/auth/) | ✅実装完了※ | ✅ (2026-05-27) / 改修 ×1 (2026-05-30) | [INDEX](./_shared/auth/INDEX.md) |
| 2 | [_shared/ai](./_shared/ai/) | ✅実装完了 | ✅ (2026-05-27) | [INDEX](./_shared/ai/INDEX.md) |
| 2 | [_shared/billing](./_shared/billing/) | ✅実装完了 | ✅ (2026-05-27) | [INDEX](./_shared/billing/INDEX.md) |
| 2 | [_shared/legal](./_shared/legal/) | ✅実装完了 | ✅ (2026-05-27) | [INDEX](./_shared/legal/INDEX.md) |
| 2 | [_shared/service-info](./_shared/service-info/) | ✅実装完了 | ✅ (2026-05-27) | [INDEX](./_shared/service-info/INDEX.md) |

## 見積もり
| ファイル | 種別 | 最終更新 |
|---|---|---|
| [refined_20260527_naze-bako.md](./estimates/refined_20260527_naze-bako.md) | 全体・refined (Std ~171 files / ~10,900 lines / ~14h / ~1.8M tokens) | 2026-05-27 |
| [initial_20260527_naze-bako.md](./estimates/initial_20260527_naze-bako.md) | 全体・初回 rough (Std ~118 files / ~5,000 lines / ~18h / ~1.3M tokens) | 2026-05-27 |

## AI アクセスガイド
- プロジェクト全体を理解したい → `concept.md`
- 特定機能を理解したい → `<feature>/INDEX.md`
- 工数感を知りたい → `estimates/`
- 改修・バグ修正・クレーム判定履歴 → `<feature>/INDEX.md` のサブフォルダ欄
- クレームから着手したい → `/flow:claim` 実行（判定後 `/flow:fix` / `/flow:revise` / `/flow:feature` に分岐）
- 設計判断の経緯 → `AI_LOG/INDEX.md`（全 decision の集約、depends_on でトレース可能）

<!-- auto-generated-end -->

<!-- user-edit-start -->
<!-- user-edit-end -->
