# D20260527_007 — /flow:feature _shared/ui（連続設計 対象2）

**状態**: 完了
**コマンド**: /flow:feature（連続設計モード、P1 _shared/ui を auto-pick）
**実行日**: 2026-05-27
**対象**: _shared/ui（cross-cutting, P1, 基盤）
**decision 範囲**: D20260527-041〜045

## 主要決定サマリ
- design-system.md(SoT) をトークン/コンポーネント基盤へ翻訳する設計
- 提供物: トークン(CSS 変数+Tailwind)/Button・Chip・QuestionCard・Input/CaptureFab/InfoButton+WhatIsThis(O41)/EmptyState/AiProgress(O45)/自作 SVG/AppShell/フォント
- 文言は軽量 catalog 経由(論点-UI-001 案 A、/flow:wording に備える)
- 視覚レビューは画面実装後の /flow:design --review-only に委譲(本フォルダは基盤提供まで)
- 生成: 001_ui_SPEC / 002_ui_PLAN / 003_ui_UNIT_TEST（E2E は cross-cutting でスキップ）

## decision ログ（append-only）

- id: D20260527-041
  question: 連続設計 次対象
  chosen: _shared/ui
  chosen_type: auto-recommended
  context: P1 基盤、依存なし。db に続く P1。

- id: D20260527-042
  question: ui タグ
  chosen: [cross-cutting]（i18n は MVP 単言語=JA、catalog 化で後の wording に備える）
  chosen_type: auto-recommended
  context: UI 基盤。多言語フルは MVP 外。

- id: D20260527-043
  question: SPEC（提供コンポーネント/トークン/ボイス）
  chosen: design-system §2-7 をコンポーネント化。O41 InfoButton/WhatIsThis・O45 AiProgress・自作 SVG を標準提供。
  chosen_type: auto-recommended
  context: design-system.md が確定済のため Class A 翻訳。shadcn テーマ橋渡しは論点-UI-002 へ。
  depends_on: [D20260527-033, D20260527-042]

- id: D20260527-044
  question: PLAN（ファイル + Phase）
  chosen: tokens/tailwind/fonts → primitives → composites+SVG+shell の 3 Phase。生値直書き・絵文字を lint/レビューで抑止。
  chosen_type: auto-recommended
  depends_on: D20260527-043

- id: D20260527-045
  question: UNIT_TEST + E2E 要否
  chosen: role/aria/トークン/文言を Vitest+jsdom。色/レイアウトは /flow:design Step 4 が補完。E2E スキップ(cross-cutting)。
  chosen_type: auto-recommended
  context: jsdom は実描画色に限界 → 視覚は headless スクショ(Class A)に委譲。
  depends_on: D20260527-044

## 生成・更新ファイル
- docs/_shared/ui/001_ui_SPEC.md / 002_ui_PLAN.md / 003_ui_UNIT_TEST.md（新規）
- docs/_shared/ui/INDEX.md / docs/INDEX.md / docs/AI_LOG/INDEX.md（更新）

## 学習・改善
- なし。UI 基盤の単体テストは role/aria/トークンに限定し、視覚は /flow:design に委譲する責務分担を明確化。
