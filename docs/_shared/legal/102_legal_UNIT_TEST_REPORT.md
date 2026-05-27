# 単体テストレポート: _shared/legal

## 実施日時
2026-05-27 12:25 (JST) / Node v22.11.0 / Vitest 2.1.9 / jsdom + Testing Library

## テスト結果
| # | テストケース | 結果 |
|---|---|---|
| content-1 | プラポリに第三者提供/AI | ✓ |
| content-2 | 規約に概説免責 | ✓ |
| content-3 | 特商法に価格/返金原則不可、販売者情報 release 待ち | ✓ |
| gate-1 | 課金時は特商法も必須 | ✓ |
| gate-2 | hasAllConsents | ✓ |
| gate-3 | paidFeaturesEnabled(env 未設定→false) | ✓ |
| cg-1 | ConsentGate 未同意で子ブロック | ✓ |
| cg-2 | 全同意済みで子表示 | ✓ |
| cg-3 | チェックで同意が揃うと子表示 | ✓ |
| footer-1 | 3 法務リンク | ✓ |

## 追加テストケース
追加なし（販売者情報の実値は release で確定、/legal/* ルーティングは app-shell）。

## サマリー
| 項目 | 値 |
|---|---|
| 合計 | 10 / 成功 10 / 失敗 0 / 成功率 100% |
| 公開ゲート(特商法未整備で有料機能を出さない) | 担保 |
