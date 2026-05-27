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
| 2 | [_shared/auth](./_shared/auth/) | ✅実装完了※ | ✅ (2026-05-27) | [INDEX](./_shared/auth/INDEX.md) |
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
