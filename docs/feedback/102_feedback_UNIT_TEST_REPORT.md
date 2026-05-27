# 単体テストレポート: feedback

## 実施日時
2026-05-27 13:55 (JST) / Vitest 2.1.9 / pglite(api) + jsdom(widget)

## テスト結果
| # | テストケース | 結果 |
|---|---|---|
| api-1 | reaction(匿名)記録・PII なし payload | ✓ |
| api-2 | bug text を scrubPII して保存(SEC-003) | ✓ |
| api-3 | bug 通知は PII なし要約・reaction は通知しない | ✓ |
| api-4 | 検証(reaction 不正/bug 空/1001字)400 | ✓ |
| api-5 | context は PII 除外(route/version/ua のみ) | ✓ |
| w-1 | 既定は控えめトリガのみ | ✓ |
| w-2 | 👍 で reaction 送信→ありがとう | ✓ |
| w-3 | bug テキスト送信 | ✓ |

## サマリー
| 項目 | 値 |
|---|---|
| 合計 | 8 / 成功 8 / 失敗 0 / 成功率 100% |
| PII scrub(payload/通知/context) | 担保 |
