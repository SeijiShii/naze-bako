# _shared/service-info ドキュメントインデックス

**最終更新**: 2026-05-27
**生成元**: /flow:concept (初期化)

<!-- auto-generated-start -->

## 機能概要 (短縮、詳細は README.md)
service-info エンドポイント(HUB pull)。P2。

## ファイル一覧（番号順）
| 番号 | ファイル | 種別 | 状態 | 最終更新 | 短い説明 |
|---|---|---|---|---|---|
| 001 | [001_service-info_SPEC.md](./001_service-info_SPEC.md) | 仕様書 | 設計済 | 2026-05-27 | 最小 ServiceInfo(PII 非含有)+ HUB pull + トークン/キャッシュ |
| 002 | [002_service-info_PLAN.md](./002_service-info_PLAN.md) | 実装計画 | 設計済 | 2026-05-27 | collect → エンドポイント+認証+キャッシュ 2 Phase |
| 003 | [003_service-info_UNIT_TEST.md](./003_service-info_UNIT_TEST.md) | 単体テスト計画 | 設計済 | 2026-05-27 | 集計正確性 + PII 非含有 100% |
| (004 E2E) | — | — | スキップ | — | 契約テストで担保(HUB スキーマ追従) |
| 101 | [101_service-info_IMPL_REPORT.md](./101_service-info_IMPL_REPORT.md) | 実装レポート | 実装完了 | 2026-05-27 | collect(PII 非含)+handler(トークン+キャッシュ) |
| 102 | [102_service-info_UNIT_TEST_REPORT.md](./102_service-info_UNIT_TEST_REPORT.md) | 単体テストレポート | 実装完了 | 2026-05-27 | 5 tests GREEN |

## サブフォルダ（改修・バグ修正・クレーム判定履歴）
| パス | 種別 | issue/slug | 状態 | 概要 | INDEX |
|---|---|---|---|---|---|
| [revise_001_20260530_o48-hub-contract](./revise_001_20260530_o48-hub-contract/) | 改修 | o48-hub-contract | — | O48 HUB 契約 retrofit | — |
| [revise_002_20260607_servicehub-revenue-metric](./revise_002_20260607_servicehub-revenue-metric/) | 改修 | servicehub-revenue-metric | 実装完了 | 収益メトリクス追加(canonical revenue_total_yen/revenue_count)。amount_yen 列 sum、flow 契約 KnownMetricKey 準拠。consumer 側は service-hub C20260607-001(対応中) | [INDEX](./revise_002_20260607_servicehub-revenue-metric/INDEX.md) |

## 関連
- 親 concept: `../concept.md` §1.3.2 _shared/service-info 行
- 実装コード: §1.4 参照

## 機能性質タグ
- cross-cutting / analytics

<!-- auto-generated-end -->

<!-- user-edit-start -->
(ユーザーが手動で追記したい場合はこの間に書く。自動更新で保護される)
<!-- user-edit-end -->
