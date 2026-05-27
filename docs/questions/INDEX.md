# questions ドキュメントインデックス

**最終更新**: 2026-05-27
**生成元**: /flow:concept (初期化)

<!-- auto-generated-start -->

## 機能概要 (短縮、詳細は README.md)
問いの CRUD + ステータス管理 + タグ。P3・基盤。

## ファイル一覧（番号順）
| 番号 | ファイル | 種別 | 状態 | 最終更新 | 短い説明 |
|---|---|---|---|---|---|
| 001 | [001_questions_SPEC.md](./001_questions_SPEC.md) | 仕様書 | 設計済 | 2026-05-27 | 問い CRUD + 状態遷移 + タグ + 楽観 UI + SEC-001/002 |
| 002 | [002_questions_PLAN.md](./002_questions_PLAN.md) | 実装計画 | 設計済 | 2026-05-27 | API→一覧→詳細 + Phase3.5 初回 bootstrap |
| 003 | [003_questions_UNIT_TEST.md](./003_questions_UNIT_TEST.md) | 単体テスト計画 | 設計済 | 2026-05-27 | 所有者強制/検証/sanitize/楽観 UI |
| 004 | [004_questions_E2E_TEST.md](./004_questions_E2E_TEST.md) | E2E テスト計画 | 設計済 | 2026-05-27 | CRUD+状態遷移+データ引き継ぎ owner+視覚 L1/L2 |
| 101 | [101_questions_IMPL_REPORT.md](./101_questions_IMPL_REPORT.md) | 実装レポート | 実装完了 | 2026-05-27 | CRUD+状態遷移+楽観 UI + app shell(vite build✓) |
| 102 | [102_questions_UNIT_TEST_REPORT.md](./102_questions_UNIT_TEST_REPORT.md) | 単体テストレポート | 実装完了 | 2026-05-27 | 15 tests GREEN。E2E は /flow:e2e(P4.5) |
| 103 | [103_questions_E2E_REPORT.md](./103_questions_E2E_REPORT.md) | E2E 実行レポート | E2E green(core) | 2026-05-27 | 4/4 PASS(full-stack no-key) |

## サブフォルダ（改修・バグ修正・クレーム判定履歴）
| パス | 種別 | issue/slug | 状態 | 概要 | INDEX |
|---|---|---|---|---|---|
| (なし。`/flow:revise` / `/flow:fix` / `/flow:claim` で生成) |

## 関連
- 親 concept: `../concept.md` §1.3.1 questions 行
- 実装コード: §1.4 参照

## 機能性質タグ
- feature / auth-required(所有者=本人) / stateful(status)

<!-- auto-generated-end -->

<!-- user-edit-start -->
(ユーザーが手動で追記したい場合はこの間に書く。自動更新で保護される)
<!-- user-edit-end -->
