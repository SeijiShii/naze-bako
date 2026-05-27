# E2E 実行レポート: investigate

## 実行日時
2026-05-27 13:56 (JST)

## 実行環境（no-key、Class A）
- Playwright (chromium headless) / viewport 390×844(モバイル)
- full-stack: frontend(vite dev)→ **dev-api ミドルウェア(pglite + stub auth + stub AI)**→ in-process Postgres
- 実 OpenAI/Claude/Stripe 不要（dev-api が固定テストユーザー + 固定概説を返す stub AiProvider を注入、O35）

## 実行シナリオ + 結果（004 計画の core 有料ループ・無料枠内）
| シナリオ | 結果 |
|---|---|
| UC2 問いを開く→調査パネルに「AI に聞く」表示 | ✅ PASS |
| UC2 「AI に聞く」→進捗(O45)→AI 概説表示（レイリー散乱） | ✅ PASS |
| UC2 確認のヒント（検索語サジェスト）表示 | ✅ PASS |
| UC2 自分の言葉でまとめ導線（まとめを残す） | ✅ PASS |

**4/4 PASS**

## 検証された実装契約
- R3 消費契約: getQuota 事前チェック → 無料枠内のため AI 呼び出し → 成功時のみ消費 + investigation 記録(tx)
- SEC-003: PII scrub を通した上で AI へ送信・保存（stub でも経路は本番同一）
- 出典注記の強制付与（disclaimer）+ 検索語サジェスト（buildDisclaimer）

## paywall 表示 E2E（scripts/e2e-paywall.mjs、収益モーメント・no-key）
無料枠（MONTHLY_VERIFIED=20）を API で使い切り → 「AI に聞く」で paywall 表示を検証。
| シナリオ | 結果 |
|---|---|
| 枠消尽後の API が paywall を返す（AI を呼ばない） | ✅ PASS |
| 枠 0 で paywall 表示（O43: 100 円で 10 回） | ✅ PASS |
| 購入 CTA（追加する）表示 | ✅ PASS |
| 価格が購入 CTA より前（後出し禁止 = ダークパターン回避） | ✅ PASS |

**4/4 PASS**（合計 8/8）

> dev-api に dev 専用 `POST /api/__reset`（pglite 作り直し）を追加し、各 E2E を clean slate で開始（共有シングルトンの枠消費が run 間で累積しテスト汚染する問題を解消）。

## 未実施（次段階 / release）
- **実購入（Stripe Checkout → クレジット付与 → webhook）**: 実 Stripe が前提 → /flow:release。paywall 表示までは no-key で green
- 実 AI プロバイダ（OpenAI/Claude）応答の品質確認は実キー必須 → release スモーク
- AI 失敗フォールバック（「自分でメモ」誘導）の UI は api 層 + unit で検証済

## サマリ
- 実行: 4 / PASS 4 / FAIL 0（core journey green）
- questions で spike 検証した full-stack パターン（§1.5.8）を investigate に複製。stub AiProvider 注入で no-key 完結
- 実 deploy 環境での E2E（--against-preview）は Class B、release 後
