# D20260529_003 — /flow:revise investigate summary-draft（AI 短いまとめ prefill）

**状態**: 完了（設計 + 実装 + デプロイ）
**コマンド**: /flow:revise（本番実機 UX 改善）
**対象**: investigate / issue=001 summary-draft
**実行日**: 2026-05-29

## 改修要望
AI 回答が長い。1 クエリで AI が短いまとめ（1〜2 文ドラフト）も同時に返し、要約欄に prefill → ユーザー編集で確定（自分の言葉化コンセプトは維持）。

## 主要決定（全 auto-pick、Class A 追加変更）
| id | 判断 | type |
|---|---|---|
| D20260529-013 | プロンプトを「まとめ:→空行→解説」形式に。`splitSummary` でマーカー分離、無しは summaryDraft='' フォールバック（後方互換） | auto-recommended |
| D20260529-014 | summaryDraft を InvestigateOk / InvestigateApiResult に追加、AnswerView 要約欄の初期値に prefill（編集可） | auto-recommended |
| D20260529-015 | 1 クエリ内で両方生成（追加 API 無し、maxOutputTokens=800 維持）。dev stub もマーカー付与 | auto-recommended |

## 依存
- depends_on: feature investigate（AI パイプライン / R3 消費契約 / buildDisclaimer）

## 生成・更新
- docs/investigate/revise_001_20260529_summary-draft/{001_SPEC,002_PLAN,003_UNIT,004_E2E}.md
- 実装: ai/investigate.ts(buildPrompt+splitSummary+summaryDraft) / investigate/api.ts / AnswerView.tsx / InvestigatePanel.tsx / dev-api stub
- tests: ai.test.ts S1-S3 追加（141 unit green）

## Decisions
- id: D20260529-013
  command: /flow:revise
  phase: Step3 設計
  chosen: プロンプト整形 + splitSummary マーカー分離（後方互換フォールバック）
  chosen_type: auto-recommended
- id: D20260529-014
  command: /flow:revise
  phase: Step3 UI
  chosen: summaryDraft を結果型に追加 + AnswerView 初期値 prefill（編集可）
  chosen_type: auto-recommended
- id: D20260529-015
  command: /flow:revise(impl)
  phase: 実装
  chosen: 1 クエリ両生成 + dev stub マーカー付与 + 141 unit green
  chosen_type: explicit-choice
