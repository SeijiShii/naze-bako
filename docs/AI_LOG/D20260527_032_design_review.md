# D20260527_032 — /flow:design --review-only（視覚 + コピーレビュー）

**状態**: 完了（部分: コードレベル適合レビュー + V1 修正。headless スクショは V2 で別途）
**コマンド**: /flow:design --review-only
**実行日**: 2026-05-27
**対象**: 全画面（実装済コンポーネント）
**decision 範囲**: D20260527-157〜158

## 主要決定サマリ
- コードレベル design-system 適合レビュー実施(全 src ユーザー向け文字列 + コンポーネント)
- **V1 修正**: FeedbackWidget の 👍/👎 絵文字 → lucide ThumbsUp/ThumbsDown(design-system §7 絵文字禁止)。aria-label 維持
- 絵文字スキャン: 他は全てコメント内の矢印(→/⇔、対象外)。ユーザー向け実絵文字 0
- O38: messages catalog に技術用語なし。O41: AppShell InfoButton + home lead OK。O43: Paywall/ExportPanel 価格 CTA 前(テスト済)
- **V2(deferred)**: headless スクショ視覚レビューは playwright 未導入(Class A だが別途導入要)
- **V3(deferred/統合)**: App は home のみ mount。investigate/reflection/export/feedback 画面の routing + HTTP API 結線(統合)が full 視覚レビュー/E2E の前提
- 122 tests GREEN / build ✓

## Decisions
- id: D20260527-157
  command: /flow:design
  phase: Step4(視覚/コピーレビュー)
  question: design-system 逸脱の検出と修正
  chosen: V1 FeedbackWidget 絵文字→lucide 修正。O38/O41/O43 はコード/テストで適合確認。
  chosen_type: auto-recommended
  context: 絵文字禁止(§7)違反を TDD 修正。他のユーザー向け絵文字なし。
- id: D20260527-158
  command: /flow:design
  phase: Step4(deferred)
  question: headless スクショ + 全画面レビューの扱い
  chosen: V2(playwright 導入 + スクショ)/ V3(app routing + HTTP 統合)を次フェーズへ。視覚レビュー gate は統合後に full green 化。
  chosen_type: auto-recommended
  context: 現状 App は home のみ。全画面到達(routing)+ headless tooling が full 視覚レビュー/E2E の前提。

## 生成・更新ファイル
- src/components/feedback/feedback-widget.tsx(絵文字→lucide)
- docs/AI_LOG/D20260527_032_design_review.md / AI_LOG INDEX

## 学習・改善
- なし。コンポーネント実装時の絵文字混入(👍/👎)を視覚レビューで検出・修正。headless スクショ視覚レビューは playwright 導入 + app routing 統合が前提(次フェーズ)。
