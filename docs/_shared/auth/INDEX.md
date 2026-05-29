# _shared/auth ドキュメントインデックス

**最終更新**: 2026-05-27
**生成元**: /flow:concept (初期化)

<!-- auto-generated-start -->

## 機能概要 (短縮、詳細は README.md)
Clerk ゲスト/段階的認証。P2・基盤。

## ファイル一覧（番号順）
| 番号 | ファイル | 種別 | 状態 | 最終更新 | 短い説明 |
|---|---|---|---|---|---|
| 001 | [001_auth_SPEC.md](./001_auth_SPEC.md) | 仕様書 | 設計済 | 2026-05-27 | 段階的認証 O22 + userId 解決(SEC-001) + データ引き継ぎ |
| 002 | [002_auth_PLAN.md](./002_auth_PLAN.md) | 実装計画 | 設計済 | 2026-05-27 | AuthProvider interface→resolver→guard→link→実 Clerk inject |
| 003 | [003_auth_UNIT_TEST.md](./003_auth_UNIT_TEST.md) | 単体テスト計画 | 設計済 | 2026-05-27 | provider mock + 実 DB(連携 tx)、SEC-001 100% |
| (004 E2E) | — | — | スキップ | — | data-handoff は questions 004 が owner 検証 |
| 101 | [101_auth_IMPL_REPORT.md](./101_auth_IMPL_REPORT.md) | 実装レポート | 実装完了 | 2026-05-27 | interface/resolver/guard/link(Phase4 実 Clerk+UI は release) |
| 102 | [102_auth_UNIT_TEST_REPORT.md](./102_auth_UNIT_TEST_REPORT.md) | 単体テストレポート | 実装完了 | 2026-05-27 | 9 tests GREEN(mock provider+pglite)、SEC-001 100% |

## サブフォルダ（改修・バグ修正・クレーム判定履歴）
| パス | 種別 | issue/slug | 状態 | 概要 | INDEX |
|---|---|---|---|---|---|
| [revise_002_20260530_account-linking/](./revise_002_20260530_account-linking/) | 改修 | revise_002 / account-linking | 設計完了 / 実施日 2026-05-30 | アカウント連携（マルチデバイス）+ 連携解除＝全削除 + プラポリ是正 | [INDEX](./revise_002_20260530_account-linking/INDEX.md) |

## 関連
- 親 concept: `../concept.md` §1.3.2 _shared/auth 行
- 実装コード: §1.4 参照

## 機能性質タグ
- cross-cutting / auth-required / stateful(匿名→検証済の昇格)

<!-- auto-generated-end -->

<!-- user-edit-start -->
(ユーザーが手動で追記したい場合はこの間に書く。自動更新で保護される)
<!-- user-edit-end -->
