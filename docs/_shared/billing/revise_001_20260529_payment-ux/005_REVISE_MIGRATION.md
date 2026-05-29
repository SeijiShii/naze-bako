# billing マイグレーション計画（donations 削除）

> **入力**: 001_REVISE_SPEC / 002_REVISE_PLAN
> **最終更新**: 2026-05-29

---

## 1. 移行対象
| 対象 | 種別 | 変更内容 |
|---|---|---|
| `donations` テーブル + index `donation_stripe_payment_uniq` | DB | DROP（本番は空＝投げ銭未実装で稼働） |

## 2. 移行手順
### Step 1: schema.ts から donations 除去 → drizzle-kit generate
- `npm run db:generate` で `0001_*` migration（`DROP TABLE IF EXISTS donations`）生成。
- 検証: 生成 SQL に `DROP TABLE` のみ（他テーブル不変）。

### Step 2: 本番 DB へ適用
- `bash scripts/with-env.sh drizzle-kit migrate`（ユーザー実行、Class B 本番 DB）。
- 検証: `donations` が存在しない（`information_schema.tables` に無い）。

## 3. ロールバック手順
| 元 Step | 逆操作 | 検証 |
|---|---|---|
| DROP donations | schema 再追加 + generate + migrate（空テーブル再作成） | テーブル再出現 |

## 4. ダウンタイム
- 不要（空テーブル DROP、他機能非依存）。

## 5. 失敗時の対応
| 失敗箇所 | 対応 |
|---|---|
| migrate エラー | ログ確認。donations に想定外データがあれば事前バックアップ後 DROP |

## 6. 事前準備
- バックアップ: 念のため `SELECT count(*) FROM donations`（0 を確認）。
- ステージング: dev pglite で migration 検証。

## 7. 更新履歴
| 日付 | 変更概要 | 実行者 |
|---|---|---|
| 2026-05-29 | 初版作成 | /flow:revise |
