# D20260529_005 — /flow:revise investigate resolved-view（解決済みビュー + 編集メニュー）

**状態**: 完了（設計 + 実装 + デプロイ）
**コマンド**: /flow:revise（本番実機 UX）
**対象**: investigate / issue=002 resolved-view
**実行日**: 2026-05-29

## 改修要望
解決済みの問いを開くと未解決と同じ調査 UI が出る → まとめノート（resolutionNote）表示 + 編集メニュー（もう1回AIに聞く / まとめを書き換える）。

## 主要決定（全 auto-pick、Class A 追加分岐）
| id | 判断 | type |
|---|---|---|
| D20260529-018 | InvestigatePanel を status で分岐。resolved ビュー（まとめノート + もう1回AIに聞く + まとめを書き換える + 一覧に戻る） | auto-recommended |
| D20260529-019 | memo を mode 化（new=onMemo / edit=onSummarize で resolutionNote 上書き）。書き換えは現ノート prefill | auto-recommended |
| D20260529-020 | App は key={q.id} で問いごと remount + status/resolutionNote を渡す。VM/API 形に resolutionNote を追加 | auto-recommended |

## 依存
- depends_on: feature investigate / revise_001 summary-draft（AnswerView/onSummarize 流用）/ questions（resolutionNote, status 2 状態）

## 生成・更新
- docs/investigate/revise_002_20260529_resolved-view/{001..004}.md
- 実装: InvestigatePanel.tsx / App.tsx(key+props) / question-card VM / use-questions(ApiQuestion+toVM) に resolutionNote
- tests: investigate-ui R1-R4 追加（147 unit green）

## Decisions
- id: D20260529-018
  command: /flow:revise
  chosen: status 分岐 + resolved ビュー
  chosen_type: auto-recommended
- id: D20260529-019
  command: /flow:revise
  chosen: memo mode（edit=onSummarize 上書き / new=onMemo）+ prefill
  chosen_type: auto-recommended
- id: D20260529-020
  command: /flow:revise(impl)
  chosen: key remount + resolutionNote を VM/API 形に thread。147 unit green + deploy
  chosen_type: explicit-choice
