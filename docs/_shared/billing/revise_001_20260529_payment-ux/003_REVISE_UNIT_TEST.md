# billing 単体テスト計画（課金 UX 整理）

> **入力**: 001_REVISE_SPEC / 002_REVISE_PLAN / 既存 billing・investigate テスト
> **最終更新**: 2026-05-29

---

## 1. 追加テストケース
### 1.1 正常系
| ID | 対象 | 入力 | 期待出力 |
|---|---|---|---|
| Q1 | GET /api/quota (route-api) | guest ctx, 未消費 | 200 `{freeRemaining:5(lifetime), creditRemaining:0, periodType:'lifetime'}` |
| Q2 | GET /api/quota | verified ctx | `periodType:'monthly', freeLimit:20` |
| Q3 | GET /api/quota | 消費後 | freeRemaining が減少 |

### 1.2 異常系
| ID | 対象 | 失敗条件 | 期待 |
|---|---|---|---|
| Q4 | POST /api/checkout | kind='donation' | 400 invalid kind |

## 2. 修正テストケース
| ID | 対象 | 修正前 | 修正後 | 理由 |
|---|---|---|---|---|
| C1 | checkout kind バリデーション | donation 許可 | donation 不許可 | 削除 |
| C2 | PurchaseKind を使うテスト | 3 種 | 2 種 | 型変更 |

## 3. 削除テストケース
| ID | 対象 | 削除理由 |
|---|---|---|
| D1 | donation checkout の正常系 | 機能削除 |
| D2 | donations repo / webhook donation 付与 | 機能削除 |

## 4. リグレッション強化
- ai_credit / pdf の checkout 正常系は維持。
- consumeForInvestigation（無料→credit 消費順）不変を確認。
- SEC-001: /api/quota が他人の枠を返さない（ctx.userId のみ）。

## 5. Mock 方針差分
- 既存 mock payment/DB(pglite) 流用。donation mock 削除。

## 6. カバレッジ目標
| 種別 | 目標 |
|---|---|
| 行 | 80%（既存継承）|

## 7. 更新履歴
| 日付 | 変更概要 | 実行者 |
|---|---|---|
| 2026-05-29 | 初版作成 | /flow:revise |
