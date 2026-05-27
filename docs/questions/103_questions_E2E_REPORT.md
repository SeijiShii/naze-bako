# E2E 実行レポート: questions

## 実行日時
2026-05-27 13:45 (JST)

## 実行環境（no-key、Class A）
- Playwright (chromium headless) / viewport 390×844(モバイル)
- full-stack: frontend(vite dev)→ **dev-api ミドルウェア(pglite + stub auth = 固定テストユーザー)**→ in-process Postgres
- 実 Clerk/AI/Stripe 不要（dev-api が stub auth、AI/Stripe は本 feature で未使用）

## 実行シナリオ + 結果（004 計画の core）
| シナリオ | 結果 |
|---|---|
| UC1-S2 (edge) 空タイトルで alert 表示・未送信 | ✅ PASS |
| UC1-S1 (happy) 投稿が一覧に即時表示(楽観 UI) | ✅ PASS |
| PERSIST リロード後も問いが保持(/api 永続) | ✅ PASS |
| UC1 未調査チップ表示 | ✅ PASS |

**4/4 PASS**

## 未実施（次段階）
- **HANDOFF（データ引き継ぎ）**: ゲスト投稿→アカウント連携→保持 は **実 Clerk test モード**が前提（stub auth は固定ユーザーのため連携を模擬できない）→ /flow:release で実施
- UC3 状態遷移(分かった→resolved)の UI: QuestionDetail/状態変更 UI は App 未結線(次スライス)。api 層 + unit では検証済(questions.test.ts)
- Level1 visual regression(スクショ baseline): /flow:design 視覚レビューで代替(P4.4b green 済)

## サマリ
- 実行: 4 / PASS 4 / FAIL 0（core journey green）
- **full-stack 統合パターンを spike 検証**（§1.5.8）: frontend↔dev-api↔pglite が no-key で疎通。他 feature(investigate/reflection/export/feedback)は同パターンで API 結線 + E2E を展開予定
- 実 deploy 環境での E2E（--against-preview）は Class B、release 後
