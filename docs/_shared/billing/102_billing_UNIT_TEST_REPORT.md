# 単体テストレポート: _shared/billing

## 実施日時
2026-05-27 12:00 (JST) / Node v22.11.0 / Vitest 2.1.9 / PaymentProvider mock + pglite（実 Stripe なし=no-key）

## テスト結果
| # | テストケース | 結果 |
|---|---|---|
| consume-1 | 検証済 月20 無料枠を消費 | ✓ |
| consume-2 | 無料0+クレジットあり→credit 消費 | ✓ |
| consume-3 | 無料0+クレジット0→402 | ✓ |
| wh-1 | 署名不正→400 | ✓ |
| wh-2 | ai_credit 付与 + 二重 webhook 冪等 | ✓ |
| wh-3 | pdf_purchase 記録 + 二重冪等 | ✓ |
| wh-4 | donation ゲスト(userId=null)記録 | ✓ |
| co-1 | checkout: ai_credit は userId 必須/donation ゲスト可 | ✓ |

## 追加テストケース
追加なし（実 Stripe 契約一致・実課金は release B-4）。

## サマリー
| 項目 | 値 |
|---|---|
| 合計 | 8 / 成功 8 / 失敗 0 / 成功率 100% |
| 冪等性 + 超過売りなし | 担保（db 原子操作）|
