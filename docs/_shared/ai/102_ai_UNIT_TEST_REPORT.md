# 単体テストレポート: _shared/ai

## 実施日時
2026-05-27 11:35 (JST) / Node v22.11.0 / Vitest 2.1.9 / AiProvider mock(実 API なし=no-key)

## テスト結果
| # | テストケース | 結果 |
|---|---|---|
| scrub-1 | メール/電話/長番号を伏字、hitCount≥3 | ✓ |
| scrub-2 | PII なしは無変更・hitCount=0 | ✓ |
| cost-1 | token×単価 | ✓ |
| cost-2 | 単価 null→0 | ✓ |
| cost-3 | ratesFromEnv(未設定→null) | ✓ |
| U-N3 | investigate: scrub→complete(store=false)→注記→usage | ✓ |
| U-E1 | provider 失敗→フォールバック(自分でメモ) | ✓ |
| U-E2 | 空出力→フォールバック | ✓ |
| rate-1 | rate-limit: limit まで許可/超過 block/key 独立/window 経過 | ✓ |

## 追加テストケース
追加なし（store=false 付与は mock complete 内 expect で検証。実 provider 契約一致は release）。

## サマリー
| 項目 | 値 |
|---|---|
| 合計 | 9 / 成功 9 / 失敗 0 / 成功率 100% |
| SEC-003(scrub + cost 本文非保持) | 担保 |
| SEC-004(rate-limit) | 担保 |
