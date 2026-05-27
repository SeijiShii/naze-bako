# D20260527_038 — UC3 状態遷移 UI 結線 + E2E（no-key 残作業の取り切り）

**状態**: 完了
**コマンド**: app 統合(UC3 状態遷移 UI 結線) + /flow:e2e status（§4.5.1#0 no-key 枯渇証明の一環）
**実行日**: 2026-05-27
**対象**: questions（UC3 状態遷移）/ investigate（detail としての結線）
**decision 範囲**: D20260527-172

## 主要決定サマリ
- §4.5.1#0「停止前の no-key/Class-A 枯渇証明」に従い、questions 103 が「次スライス」と記録していた **UC3 状態遷移 UI**（api+unit 済・UI 未結線）を取り切った（全件 unexplored 固定で reflection の resolveRate が死んでいた core 欠落）
- **結線**: use-questions に `update(id, patch)` 追加（PATCH→サーバ正 reload）。InvestigatePanel（= 問い detail）から「まとめを残す」→ resolved(+resolutionNote)、「また考える」(optional onMull)→ mulling。控えめな「スッキリ」確認（aria-live status、2.4s で消える、煽らない）
- **E2E**: scripts/e2e-status.mjs 3/3 PASS（resolved 一言添え + チップ更新 / mulling 更新）。全 6 スライス 22 チェックを 2 巡実行し冪等 green
- **テスト分離修正**: dev-api(pglite シングルトン)が run をまたいで蓄積 → 見出し完全一致クリックが重複で strict 違反。questions/investigate/status のタイトルを `#${Date.now()}` で一意化 + `.first()` 化
- 回帰: unit 122 green / typecheck 0 / lint 0 / build OK

## Decisions
- id: D20260527-172
  command: /flow:e2e(app 統合, UC3)
  phase: HTTP 統合(状態遷移)
  question: 「次スライス」とされた UC3 状態遷移 UI を wording pause 前に取り切るか
  chosen: 取り切る。§4.5.1#0(no-key 枯渇証明)+ harness「do the rest はフォローアップでなく今やる」。reflection の resolveRate を意味あるものにする core 欠落のため。InvestigatePanel から resolved/mulling を PATCH 結線、控えめ確認、E2E 3/3。タイトル一意化で dev-api 蓄積の分離問題も解消
  chosen_type: auto-recommended
  depends_on: D20260527-168
  context: api(updateQuestion)+status.ts(toResolved/toMulling 不変条件)+unit は既存。欠けは UI 結線のみだった。

## 生成・更新ファイル
- src/features/questions/use-questions.ts(update 追加) + src/features/investigate/InvestigatePanel.tsx(onMull + 「また考える」) + src/App.tsx(resolve/mull/memo 結線 + 控えめ flash)
- scripts/e2e-status.mjs(新規) + scripts/e2e-{questions,investigate}.mjs(タイトル一意化)
- docs/questions/103_questions_E2E_REPORT.md(UC3 節追記、7/7) / AI_LOG INDEX

## 学習・改善
- dev-api(pglite シングルトン)を共有する E2E は run 間で状態が累積する。見出し等の完全一致セレクタは `#${Date.now()}` 等で一意化 + `.first()` を既定にすると冪等になる（reflection/feedback/export は tab/button 操作のみで非依存）。
- no-key 枯渇証明(§4.5.1#0)は「gated 項目の有無」だけでなく「過去レポートが『次スライス』と先送りした no-key core」も棚卸し対象。今回それで UC3 を発見・回収した。
