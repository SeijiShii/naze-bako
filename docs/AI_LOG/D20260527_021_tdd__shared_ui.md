# D20260527_021 — /flow:tdd _shared/ui（連続実装 対象2）

**状態**: 完了
**コマンド**: /flow:tdd（連続実装モード、P1 _shared/ui を auto-pick）
**実行日**: 2026-05-27
**対象**: _shared/ui（cross-cutting, P1）
**decision 範囲**: D20260527-119〜122

## 主要決定サマリ
- UI 基盤: design-system.md トークンを CSS 変数(tokens.css)+ Tailwind theme に、基本/複合コンポーネント + 自作 SVG を React で実装
- テスト: @testing-library/react + jsdom（role/aria/variant/文言/主役階層）。色・レイアウトは /flow:design Step 4 に委譲
- app shell（ルーティング/Vercel Functions 配線）は questions Phase 3.5、本 target は部品ライブラリ
- 18 ui tests GREEN（primitives 10 + composites 8）/ typecheck ✓ / lint ✓
- O41(InfoButton/WhatIsThis)・O45(AiProgress phase 文言)・煽らない空状態 を実装で担保
- 生成: 101/102 + src/components/* + src/lib/{cn,messages} + src/styles/{tokens.css,fonts}

## Decisions

- id: D20260527-119
  timestamp: 2026-05-27T10:30:00+09:00
  command: /flow:tdd
  phase: Step 0.3 / Step 2
  question: 連続実装 次対象 + テスト環境
  chosen: _shared/ui（P1 依存なし）。React + Tailwind v4 + @testing-library/react + jsdom。component テストは jsdom、db テストは node+pglite を維持（環境別）
  chosen_type: auto-recommended
  context: db 完了 → ui が最優先 P1。UI 部品は jsdom で role/aria/className 検証。Tailwind 実描画色は /flow:design headless レビューに委譲。

- id: D20260527-120
  command: /flow:tdd
  phase: Phase1
  question: トークン基盤の方式
  chosen: tokens.css(CSS 変数、design-system §2-4)+ tailwind.config.ts(意味名ユーティリティへ map)+ cn()+ messages catalog(論点-UI-001 案A)+ fonts(swap)
  chosen_type: auto-recommended
  context: 生値直書き禁止。意味名(bg-canvas/text-primary 等)で参照、後の一括変更を可能に。

- id: D20260527-121
  command: /flow:tdd
  phase: Phase2
  question: プリミティブ実装
  chosen: Button(4 variant + loading=二重送信防止)/ Chip(status §2.4/tag)/ Card / Input・Textarea(focus ring/aria-invalid)。jsdom で role/aria/variant 検証
  chosen_type: auto-recommended
  depends_on: D20260527-120

- id: D20260527-122
  command: /flow:tdd
  phase: Phase3
  question: 複合コンポーネント
  chosen: QuestionCard(問い文 h2 主役)/ CaptureFab(藍+蜂蜜?)/ InfoButton+WhatIsThis(O41)/ EmptyState(咎めない)/ AiProgress(O45 phase 文言)/ 自作 SVG(BankQuestion/BulbSpark/MarkQuestion)/ AppShell。ui は db 型を参照せず view-model で decouple
  chosen_type: auto-recommended
  depends_on: D20260527-121

## Decisions（続き）
