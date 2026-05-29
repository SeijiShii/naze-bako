# _shared/auth 単体テスト計画（全データ削除）

> 入力: 001/002 + 既存 auth/billing/questions テスト / 最終更新 2026-05-29

## 1. 追加テストケース（正常系）
| ID | 対象 | 入力 | 期待 |
|---|---|---|---|
| D1 | deleteAllUserData | user A の questions/investigations/ai_usage/credits/pdf_purchases/feedback/users 行あり | 全テーブルで A の行が 0、users(A) も削除 |
| D2 | deleteAllUserData 他人不変 | user A 削除時に user B のデータ存在 | B の行は全て不変 |
| D3 | route-api DELETE /api/me | A の ctx | 204 + A データ消失（getQuota/list が空） |

## 1.2 異常系/境界
| ID | 対象 | 条件 | 期待 |
|---|---|---|---|
| D4 | 再実行（冪等） | 既に削除済み | エラーなし（0 行削除） |

## 2-3. 修正/削除: なし
## 4. リグレッション強化
- SEC-001: 他人データを巻き込まない（D2）。FK 順序で外部キー違反が出ない。
## 5. Mock 方針差分: pglite（tx 対応）で FK 順序検証。
## 6. カバレッジ目標: 行 80%（既存継承）。
