# 実装レポート: _shared/billing

## 実装日時
2026-05-27 12:00 (JST) / モード: feature (cross-cutting, 連続実装 対象5)

## 関連ドキュメント
001/002/003 + [AI_LOG](../AI_LOG/D20260527_024_tdd__shared_billing.md)

## 変更一覧
- `prices.ts`: PRICES(¥100/10 回、O43 SoT)+ FREE_QUOTA(検証済 月20 / 匿名 lifetime 5、論点-BILL-001)
- `payment-provider.ts`: PaymentProvider interface(createCheckout / verifyWebhook、O35)
- `quota.ts`: getQuota + consumeForInvestigation(消費順 無料枠→クレジット、db 原子操作、PaymentRequiredError 402、R3)
- `webhook.ts`: handleWebhook(署名検証 → credit.grant / pdf・donation onConflictDoNothing 冪等)
- `checkout.ts`: createCheckout(kind 別金額、donation ゲスト可)

## 実装計画からの差分
| 項目 | 内容 |
|---|---|
| 設計判断 | 消費の原子性・冪等は db 層(consumeFree/credits.consume/grant/onConflictDoNothing)に委譲、billing は orchestrate |
| 省略(委譲) | 実 Stripe provider inject + api/billing/* HTTP handler + rate-limit 配線は release/app-shell。実課金スモークは release B-4 |
| 想定外 | なし |

## PR Description
### タイトル
_shared/billing: Stripe 一律¥100 3ストリーム + webhook 冪等 + 消費順
### 概要
PaymentProvider interface に Stripe を隠蔽。無料枠→クレジット消費順・webhook 冪等・O43 価格 SoT を実装。実課金は release。
### テスト
- 8 件 GREEN(消費順 3 + webhook 4 + checkout 1)。typecheck ✓ / lint ✓
