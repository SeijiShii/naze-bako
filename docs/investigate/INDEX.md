# investigate ドキュメントインデックス

**最終更新**: 2026-05-27
**生成元**: /flow:concept (初期化)

<!-- auto-generated-start -->

## 機能概要 (短縮、詳細は README.md)
AI 調査・無料枠/買い切り消費。P4・コア有料ループ。

## ファイル一覧（番号順）
| 番号 | ファイル | 種別 | 状態 | 最終更新 | 短い説明 |
|---|---|---|---|---|---|
| 001 | [001_investigate_SPEC.md](./001_investigate_SPEC.md) | 仕様書 | 設計済 | 2026-05-27 | UC2 AI 調査/自分でメモ + 消費整合 + 注記 + O43/O45 |
| 002 | [002_investigate_PLAN.md](./002_investigate_PLAN.md) | 実装計画 | 設計済 | 2026-05-27 | API+消費整合→調査UI→Paywall+fallback 3 Phase |
| 003 | [003_investigate_UNIT_TEST.md](./003_investigate_UNIT_TEST.md) | 単体テスト計画 | 設計済 | 2026-05-27 | 消費整合(成功時のみ+超過なし)100% |
| 004 | [004_investigate_E2E_TEST.md](./004_investigate_E2E_TEST.md) | E2E テスト計画 | 設計済 | 2026-05-27 | 調査/memo/paywall(O43)/fallback + 視覚 L1/L2 |
| 101 | [101_investigate_IMPL_REPORT.md](./101_investigate_IMPL_REPORT.md) | 実装レポート | 実装完了 | 2026-05-27 | コア有料ループ(消費整合 R3 + O43/注記/memo) |
| 102 | [102_investigate_UNIT_TEST_REPORT.md](./102_investigate_UNIT_TEST_REPORT.md) | 単体テストレポート | 実装完了 | 2026-05-27 | 10 tests GREEN。E2E は /flow:e2e |

## サブフォルダ（改修・バグ修正・クレーム判定履歴）
| パス | 種別 | issue/slug | 状態 | 概要 | INDEX |
|---|---|---|---|---|---|
| (なし。`/flow:revise` / `/flow:fix` / `/flow:claim` で生成) |

## 関連
- 親 concept: `../concept.md` §1.3.1 investigate 行
- 実装コード: §1.4 参照

## 機能性質タグ
- feature / auth-required / analytics(コスト積算)

<!-- auto-generated-end -->

<!-- user-edit-start -->
(ユーザーが手動で追記したい場合はこの間に書く。自動更新で保護される)
<!-- user-edit-end -->
