# 単体テストレポート: _shared/ui

## 実施日時
2026-05-27 10:45 (JST)

## 関連ドキュメント
- 003_ui_UNIT_TEST.md（計画）

## テスト実行環境
- Node v22.11.0 / Vitest 2.1.9 / jsdom 25 / @testing-library/react 16
- 実描画色・レイアウトは jsdom 対象外 → /flow:design --review-only(headless) に委譲

## テスト結果

| # | テストケース | ファイル | 結果 |
|---|---|---|---|
| U-N1 | Button primary 既定 / role / type=button | primitives.test.tsx | ✓ |
| U-N2 | Button loading=disabled+aria-busy(二重送信防止) | primitives.test.tsx | ✓ |
| | Button accent variant | primitives.test.tsx | ✓ |
| | Button 通常クリック発火 | primitives.test.tsx | ✓ |
| U-N3 | StatusChip(resolved) 文言+data-status | primitives.test.tsx | ✓ |
| | StatusChip(unexplored/mulling) 文言 | primitives.test.tsx | ✓ |
| | TagChip data-chip=tag | primitives.test.tsx | ✓ |
| | Input placeholder/入力 | primitives.test.tsx | ✓ |
| | Input aria-invalid | primitives.test.tsx | ✓ |
| | Textarea 複数行 | primitives.test.tsx | ✓ |
| L2-1 | QuestionCard 問い文が h2 主役 | composites.test.tsx | ✓ |
| | QuestionCard status/tag 表示 | composites.test.tsx | ✓ |
| | QuestionCard onOpen(id) | composites.test.tsx | ✓ |
| O41 | InfoButton aria-label+dialog+リード文 | composites.test.tsx | ✓ |
| O45 | AiProgress phase 文言+role=status | composites.test.tsx | ✓ |
| | EmptyState 咎めない+煽りなし | composites.test.tsx | ✓ |
| | CaptureFab aria-label+発火 | composites.test.tsx | ✓ |
| | AppShell タイトル+InfoButton | composites.test.tsx | ✓ |

## 追加テストケース
追加テストケースなし（計画 003 の role/aria/トークン/文言の主要観点を実装。視覚レイアウトは /flow:design に委譲）。

## サマリー
| 項目 | 値 |
|---|---|
| 計画テスト数 | 18 |
| 追加テスト数 | 0 |
| 合計 | 18 |
| 成功 | 18 |
| 失敗 | 0 |
| 成功率 | 100% |
| a11y(role/aria) | 主要コンポーネント網羅 |
