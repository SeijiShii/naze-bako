# feedback ドキュメントインデックス

**最終更新**: 2026-05-27
**生成元**: /flow:concept (初期化)

<!-- auto-generated-start -->

## 機能概要 (短縮、詳細は README.md)
好き嫌い + バグ報告ウィジェット。P3。

## ファイル一覧（番号順）
| 番号 | ファイル | 種別 | 状態 | 最終更新 | 短い説明 |
|---|---|---|---|---|---|
| 001 | [001_feedback_SPEC.md](./001_feedback_SPEC.md) | 仕様書 | 設計済 | 2026-05-27 | reaction+bug ウィジェット + PII scrub + 自前 DB/通知 |
| 002 | [002_feedback_PLAN.md](./002_feedback_PLAN.md) | 実装計画 | 設計済 | 2026-05-27 | API+scrub+保存 → 通知+ウィジェット 2 Phase |
| 003 | [003_feedback_UNIT_TEST.md](./003_feedback_UNIT_TEST.md) | 単体テスト計画 | 設計済 | 2026-05-27 | PII scrub 100% + 匿名 + レート/honeypot |
| 004 | [004_feedback_E2E_TEST.md](./004_feedback_E2E_TEST.md) | E2E テスト計画 | 設計済 | 2026-05-27 | reaction/bug 送信 + 視覚 L1/L2(控えめ) |
| 101 | [101_feedback_IMPL_REPORT.md](./101_feedback_IMPL_REPORT.md) | 実装レポート | 実装完了 | 2026-05-27 | reaction/bug + PII scrub + 通知 + widget |
| 102 | [102_feedback_UNIT_TEST_REPORT.md](./102_feedback_UNIT_TEST_REPORT.md) | 単体テストレポート | 実装完了 | 2026-05-27 | 8 tests GREEN。E2E は /flow:e2e |

## サブフォルダ（改修・バグ修正・クレーム判定履歴）
| パス | 種別 | issue/slug | 状態 | 概要 | INDEX |
|---|---|---|---|---|---|
| (なし。`/flow:revise` / `/flow:fix` / `/flow:claim` で生成) |

## 関連
- 親 concept: `../concept.md` §1.3.1 feedback 行
- 実装コード: §1.4 参照

## 機能性質タグ
- feature / analytics / auth-required(任意=匿名可)

<!-- auto-generated-end -->

<!-- user-edit-start -->
(ユーザーが手動で追記したい場合はこの間に書く。自動更新で保護される)
<!-- user-edit-end -->
