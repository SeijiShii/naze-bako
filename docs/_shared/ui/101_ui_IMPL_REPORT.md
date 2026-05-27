# 実装レポート: _shared/ui

## 実装日時
2026-05-27 10:45 (JST)

## モード
feature (cross-cutting, 連続実装モード 対象2)

## 関連ドキュメント
- 001_ui_SPEC.md / 002_ui_PLAN.md / 003_ui_UNIT_TEST.md / design-system.md
- [AI_LOG](../AI_LOG/D20260527_021_tdd__shared_ui.md)

## 変更一覧

### Phase 1: トークン基盤
- `src/styles/tokens.css`: design-system §2-4 を CSS 変数化(canvas/surface/primary 藍/accent 蜂蜜/status/radius/shadow)
- `tailwind.config.ts`: CSS 変数を意味名ユーティリティへ map(bg-canvas/text-primary/rounded-lg/shadow-sm + font sans/heading)
- `src/lib/cn.ts`(clsx+tailwind-merge)/ `src/lib/messages.ts`(catalog、論点-UI-001 案A)/ `src/styles/fonts.ts`(Inter+Noto Sans JP / Zen Maru Gothic, swap)

### Phase 2: 基本コンポーネント
- `button.tsx`: variant primary(藍)/accent(蜂蜜)/quiet/ghost-danger + loading(disabled+aria-busy=二重送信防止)+ focus ring
- `chip.tsx`: StatusChip(§2.4 状態色 + 文言)/ TagChip
- `card.tsx`: surface+border+shadow.sm+radius.lg
- `input.tsx`: Input/Textarea(focus shadow / aria-invalid)

### Phase 3: 複合コンポーネント
- `question-card.tsx`: 問い文を h2 主役階層 + status/tag + メタ。db 型でなく view-model で decouple
- `capture-fab.tsx`: 右下常設 FAB(藍 + 蜂蜜 MarkQuestion)
- `info-button.tsx`: O41 入口の「これは何?」(aria-label + dialog + concept リード文)
- `empty-state.tsx`: 咎めない空状態(BankQuestion SVG + 軽い誘い)
- `ai-progress.tsx`: O45 段階文言(reading/summarizing)+ 電球アニメ(嘘進捗でない、role=status)
- `illustrations/icons.tsx`: 自作 SVG(BankQuestion/BulbSpark/MarkQuestion、currentColor、絵文字不使用)
- `app-shell.tsx`: ヘッダ(タイトル+InfoButton)/コンテンツ/footer

## 実装計画からの差分
| 項目 | 内容 |
|---|---|
| 追加 | なし |
| 省略 | Tailwind の Vite ビルド配線・実描画は questions Phase 3.5(app shell)。本 target は部品 + tokens/config(成果物) |
| 想定外 | jsdom では Tailwind 計算色を検証不可 → role/aria/variant/文言/主役階層で検証、視覚は /flow:design --review-only に委譲 |

## PR Description
### タイトル
_shared/ui: design-system トークン + コンポーネントライブラリ
### 概要
design-system SoT をコード基盤化。トークン(CSS 変数→Tailwind)+ 基本/複合コンポーネント + 自作 SVG + AppShell。O41 入口理解・O45 進捗体験・煽らない空状態を実装で担保。
### 変更内容
- トークン/Tailwind theme/cn/messages catalog/fonts
- Button/Chip/Card/Input + QuestionCard/CaptureFab/InfoButton/EmptyState/AiProgress/AppShell + 自作 SVG
### テスト
- 18 件 GREEN(primitives 10 + composites 8)。typecheck ✓ / lint ✓。視覚は /flow:design
