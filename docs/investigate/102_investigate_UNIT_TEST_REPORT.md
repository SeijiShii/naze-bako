# 単体テストレポート: investigate

## 実施日時
2026-05-27 14:25 (JST) / Vitest 2.1.9 / pglite + mock AiProvider(no-key)

## テスト結果
| # | テストケース | 結果 |
|---|---|---|
| inv-1 | 所有者でない問いは 404 | ✓ |
| inv-2 | 成功時に無料枠消費 + investigation 記録(R3) | ✓ |
| inv-3 | AI 失敗時は非消費 + フォールバック(R3) | ✓ |
| inv-4 | 枠/クレジット0 で paywall(AI 非呼出) | ✓ |
| inv-5 | 無料0+クレジットで credit 消費 | ✓ |
| memo-1 | memo は枠不変 | ✓ |
| memo-2 | 他人の問いへの memo は 404 | ✓ |
| pw-1 | Paywall 価格を CTA 前に明示(O43, DOM 順) | ✓ |
| pw-2 | 購入 onPurchase 発火 | ✓ |
| av-1 | AnswerView 注記+ヒント+要約導線 | ✓ |

## サマリー
| 項目 | 値 |
|---|---|
| 合計 | 10 / 成功 10 / 失敗 0 / 成功率 100% |
| 消費整合(成功時のみ・失敗非消費・超過売りなし) | 担保 |
