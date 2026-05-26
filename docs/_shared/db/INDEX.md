# _shared/db ドキュメントインデックス

**最終更新**: 2026-05-27
**生成元**: /flow:concept (初期化)

<!-- auto-generated-start -->

## 機能概要 (短縮、詳細は README.md)
Neon + Drizzle スキーマ。P1・基盤。

## ファイル一覧（番号順）
| 番号 | ファイル | 種別 | 状態 | 最終更新 | 短い説明 |
|---|---|---|---|---|---|
| 001 | [001_db_SPEC.md](./001_db_SPEC.md) | 仕様書 | 設計済 | 2026-05-27 | 8 テーブル確定スキーマ + ownedRepo(SEC-001 所有者強制) |
| 002 | [002_db_PLAN.md](./002_db_PLAN.md) | 実装計画 | 設計済 | 2026-05-27 | schema/client/owned-repo/repositories + eslint ガード、4 Phase |
| 003 | [003_db_UNIT_TEST.md](./003_db_UNIT_TEST.md) | 単体テスト計画 | 設計済 | 2026-05-27 | 実 Postgres 基本、所有者強制 100%・並行/冪等検証 |
| (004 E2E) | — | — | スキップ | — | cross-cutting のため統合は feature 側 E2E |

## サブフォルダ（改修・バグ修正・クレーム判定履歴）
| パス | 種別 | issue/slug | 状態 | 概要 | INDEX |
|---|---|---|---|---|---|
| (なし。`/flow:revise` / `/flow:fix` / `/flow:claim` で生成) |

## 関連
- 親 concept: `../concept.md` §1.3.2 _shared/db 行
- 実装コード: §1.4 参照

## 機能性質タグ
- cross-cutting / auth-required(SEC-001 所有者強制) / stateful(question.status)

<!-- auto-generated-end -->

<!-- user-edit-start -->
(ユーザーが手動で追記したい場合はこの間に書く。自動更新で保護される)
<!-- user-edit-end -->
