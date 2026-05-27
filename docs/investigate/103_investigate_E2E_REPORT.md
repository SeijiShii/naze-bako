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

## 未実施（次段階）
- **paywall（無料枠 0 → O43 価格透明性導線 → クレジット購入）**: 実 Stripe が前提 → /flow:release で実施。枠 0 分岐の api 層 + unit は検証済（investigate.test.ts）
- 実 AI プロバイダ（OpenAI/Claude）応答の品質確認は実キー必須 → release スモーク
- AI 失敗フォールバック（「自分でメモ」誘導）の UI は api 層 + unit で検証済

## サマリ
- 実行: 4 / PASS 4 / FAIL 0（core journey green）
- questions で spike 検証した full-stack パターン（§1.5.8）を investigate に複製。stub AiProvider 注入で no-key 完結
- 実 deploy 環境での E2E（--against-preview）は Class B、release 後
