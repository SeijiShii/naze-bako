# 単体テストレポート: export

## 実施日時
2026-05-27 15:30 (JST) / Vitest 2.1.9 / pglite + jsdom

## テスト結果
| # | テストケース | 結果 |
|---|---|---|
| csv-1 | =+-@ 始まりを ' エスケープ | ✓ |
| csv-2 | comma/quote/改行 を quote | ✓ |
| csv-3 | 通常文字はそのまま | ✓ |
| ed-1 | CSV/JSON は自分のみ + インジェクション無効化 | ✓ |
| pdf-1 | paid な購入で content 生成 + generated | ✓ |
| pdf-2 | 他人の購入は 404 | ✓ |
| pdf-3 | generated は再生成可(購入消費しない) | ✓ |
| ui-1 | ExportPanel 価格を CTA 前(O43, DOM 順) | ✓ |
| ui-2 | CSV/JSON 書き出し発火 | ✓ |
| ui-3 | PDF 購入発火 | ✓ |

## サマリー
| 項目 | 値 |
|---|---|
| 合計 | 10 / 成功 10 / 失敗 0 / 成功率 100% |
| SEC-002 CSV インジェクション + 所有者強制 | 担保 |
