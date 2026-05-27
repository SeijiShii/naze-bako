# _shared/ai ドキュメントインデックス

**最終更新**: 2026-05-27
**生成元**: /flow:concept (初期化)

<!-- auto-generated-start -->

## 機能概要 (短縮、詳細は README.md)
外部 AI ラッパ・送信前 PII scrub・コストログ。P2・基盤。

## ファイル一覧（番号順）
| 番号 | ファイル | 種別 | 状態 | 最終更新 | 短い説明 |
|---|---|---|---|---|---|
| 001 | [001_ai_SPEC.md](./001_ai_SPEC.md) | 仕様書 | 設計済 | 2026-05-27 | AiProvider+PII scrub(SEC-003)+store=false+注記+コスト積算+レート(SEC-004) |
| 002 | [002_ai_PLAN.md](./002_ai_PLAN.md) | 実装計画 | 設計済 | 2026-05-27 | scrub/cost→interface+investigate(mock)→レート/fallback→実 provider inject |
| 003 | [003_ai_UNIT_TEST.md](./003_ai_UNIT_TEST.md) | 単体テスト計画 | 設計済 | 2026-05-27 | provider mock、SEC-003 scrub+ログ非保持 100% |
| (004 E2E) | — | — | スキップ | — | investigate 004 で AI スタブ E2E |
| 101 | [101_ai_IMPL_REPORT.md](./101_ai_IMPL_REPORT.md) | 実装レポート | 実装完了 | 2026-05-27 | scrub/cost/interface/investigate/rate/fallback(実 provider は release) |
| 102 | [102_ai_UNIT_TEST_REPORT.md](./102_ai_UNIT_TEST_REPORT.md) | 単体テストレポート | 実装完了 | 2026-05-27 | 9 tests GREEN(mock provider)、SEC-003/004 担保 |

## サブフォルダ（改修・バグ修正・クレーム判定履歴）
| パス | 種別 | issue/slug | 状態 | 概要 | INDEX |
|---|---|---|---|---|---|
| (なし。`/flow:revise` / `/flow:fix` / `/flow:claim` で生成) |

## 関連
- 親 concept: `../concept.md` §1.3.2 _shared/ai 行
- 実装コード: §1.4 参照

## 機能性質タグ
- cross-cutting / analytics(コスト積算) / auth-required(枠連携)

<!-- auto-generated-end -->

<!-- user-edit-start -->
(ユーザーが手動で追記したい場合はこの間に書く。自動更新で保護される)
<!-- user-edit-end -->
