# service-info / billing マイグレーション計画（amount_yen 追加）

> **入力**: `./001_REVISE_SPEC.md`, `./002_REVISE_PLAN.md`
> **最終更新**: 2026-06-07 / **migration**: `src/db/migrations/0003_amused_shadowcat.sql`

---

## 1. 移行対象
| 対象 | 種別 | 変更内容 |
|---|---|---|
| `credits` | DB | `amount_yen integer NOT NULL DEFAULT 0` 追加 |
| `pdf_purchases` | DB | `amount_yen integer NOT NULL DEFAULT 0` 追加 |

## 2. 移行手順
### Step 1: 0003 適用
- 内容: `bash scripts/with-env.sh drizzle-kit migrate`（本番は deploy-target env で実行）。
- 検証: `\d credits` / `\d pdf_purchases` に `amount_yen` が存在。
- 所要: 即時（列追加のみ、ロック軽微）。

## 3. ロールバック手順
| 元 Step | 逆操作 | 検証 |
|---|---|---|
| Step 1 | `ALTER TABLE credits DROP COLUMN amount_yen; ALTER TABLE pdf_purchases DROP COLUMN amount_yen;` | 列が消える。既存課金行ゼロのためデータ損失なし |

## 4. ダウンタイム
- 要否: 不要（DEFAULT 付き列追加、オンライン）。

## 5. 失敗時の対応
| 失敗箇所 | 対応 |
|---|---|
| migrate 失敗 | ログ確認 → 再実行（冪等。drizzle migrations テーブルで適用済み管理） |

## 6. 事前準備
- バックアップ: 既存課金行ゼロ（Stripe 未活性）のため実質不要。
- ステージング検証: pglite テスト（makeTestDb が 0003 を適用）で 189 GREEN により検証済み。

## 7. 更新履歴
| 日付 | 変更概要 | 実行者 |
|---|---|---|
| 2026-06-07 | 初版 | /flow:revise |
