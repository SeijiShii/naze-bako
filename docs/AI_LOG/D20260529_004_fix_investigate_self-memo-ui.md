# D20260529_004 — fix: investigate「自分でメモ」未完成 UI

**状態**: 完了
**コマンド**: /flow:revise からの派生 fix（ユーザー実機指摘）
**対象**: investigate
**実行日**: 2026-05-29

## バグ
idle/fallback の「自分でメモ」ボタンが `onMemo("")`（空文字即実行）で、入力欄が無いまま空メモを記録して一覧に戻るだけ＝何も書けず無意味（UC2 の本来意図=AI 不使用で自分の言葉を残す が未配線）。

## 修正
- ラベル「自分でメモ」→「**AIを使わずにまとめる**」
- 押下で**テキスト入力欄を開く**（memo view 新設、idle/fallback 共通）→ 書いて「まとめを残す」で onMemo(text)
- App.memoQuestion: /api/memo 記録 + 問いを resolved 化 + フラッシュ（AI まとめ導線と統一、枠消費なし）
- messages.failFallback の参照ラベルも統一
- tests: investigate-ui memo フロー + summaryDraft prefill 追加（143 unit green）

## Decisions
- id: D20260529-016
  command: fix(investigate)
  chosen: ラベル変更 + 入力 UI 追加 + 保存=記録+解決済み（ユーザー承認: 「AIを使わずにまとめるに変更してUIを追加」）
  chosen_type: explicit-choice
