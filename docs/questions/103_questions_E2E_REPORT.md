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

## UC3 状態遷移 E2E（scripts/e2e-status.mjs、後追い結線で green）
| シナリオ | 結果 |
|---|---|
| UC3 分かった→resolved（一言添え + 控えめ「スッキリ」確認、status チップ更新） | ✅ PASS |
| UC3 該当の問いが resolved チップ（蜂蜜色）に更新（サーバ正で reload） | ✅ PASS |
| UC3 「また考える」→mulling チップに更新 | ✅ PASS |

**3/3 PASS**（合計 7/7）

> 結線詳細: InvestigatePanel の「まとめを残す」→ PATCH status=resolved(+resolutionNote)、「また考える」→ PATCH status=mulling。use-questions に update を追加し PATCH 後にサーバ正で reload。reflection の resolveRate が意味を持つ（全件 unexplored 固定の解消）。

## 未実施（次段階）
- **HANDOFF（データ引き継ぎ）**: ゲスト投稿→アカウント連携→保持 は **実 Clerk test モード**が前提（stub auth は固定ユーザーのため連携を模擬できない）→ /flow:release で実施
- Level1 visual regression(スクショ baseline): /flow:design 視覚レビューで代替(P4.4b green 済)

## サマリ
- 実行: 4 / PASS 4 / FAIL 0（core journey green）
- **full-stack 統合パターンを spike 検証**（§1.5.8）: frontend↔dev-api↔pglite が no-key で疎通。他 feature(investigate/reflection/export/feedback)は同パターンで API 結線 + E2E を展開予定
- 実 deploy 環境での E2E（--against-preview）は Class B、release 後
