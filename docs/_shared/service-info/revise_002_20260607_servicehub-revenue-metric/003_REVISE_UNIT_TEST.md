# service-info 単体テスト計画（ServiceHUB 収益メトリクス追加）

> **入力**: `./001_REVISE_SPEC.md`, `./002_REVISE_PLAN.md`
> **最終更新**: 2026-06-07 / **状態**: 実装完了（4 件 GREEN）

---

## 1. 追加テストケース（`src/services/service-info/revenue-metric.test.ts`）
### 1.1 正常系
| ID | 対象 | 入力 | 期待 |
|---|---|---|---|
| RV-1 | 購入ゼロ | （なし） | revenue_total_yen=0 / credit_purchases_total=0 / pdf_purchases_total=0 |
| RV-2 | credit+pdf 購入 | handleWebhook(ai_credit ¥100) + (pdf ¥100) | revenue_total_yen=200 / 各件数=1 |
| RV-4 | 単位 | — | revenue_total_yen.unit='jpy' |

### 1.2 冪等（異常系相当）
| ID | 対象 | 失敗条件 | 期待 |
|---|---|---|---|
| RV-3 | 二重 webhook | 同一 stripe_payment_id を 2 回 | revenue_total_yen=100 / credit_purchases_total=1（二重計上なし） |

## 2. 修正テストケース
なし（既存 billing.test の grant 呼び出しは引数追加が後方互換＝既定 0 のため不変で通る）。

## 3. 削除テストケース
なし。

## 4. リグレッション強化
- 既存 billing.test（冪等/超過売りなし 等）+ service-info.test（MAU/契約形式）が全 GREEN 維持（189 tests）。
- amount_yen 追加で既存集計（mau 等）は不変。

## 5. Mock 方針差分
- PaymentProvider mock（`verifyWebhook` が固定 WebhookEvent を返す）で実保存経路を pglite 上で end-to-end 実行。

## 6. カバレッジ目標
- 追加コード（sumAmountYen / 収益メトリクス / grant amountYen / webhook 保存）: 実質 100%（RV-1〜4 でカバー）。

## 7. 更新履歴
| 日付 | 変更概要 | 実行者 |
|---|---|---|
| 2026-06-07 | 初版 + 実装完了 | /flow:revise |
