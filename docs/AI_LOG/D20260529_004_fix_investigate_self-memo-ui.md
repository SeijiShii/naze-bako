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

## 追加 fix: 「もやもや」状態の廃止（ユーザー指示）
- 指摘: 「また考える」が無言で もやもや 状態を付けて一覧に戻るのが不明瞭 → 「もやもや状態も廃止」
- 対応: question_status を 未調査/解決済み の 2 状態に縮小（mulling 全廃）。「また考える」→「一覧に戻る」(状態変更なし)
- 範囲: schema pgEnum / questions-types / chip / messages / status.ts / questions api / reflection api+UI / App / InvestigatePanel / 関連テスト / concept reconcile
- migration 0002: 既存 mulling 行を unexplored に変換 → enum 付替え（データ保全）。0001(donations DROP)と共に未適用 → 本番 migrate で適用
- 143 unit green / typecheck / lint / build green / deploy 済
- id: D20260529-017
  command: fix(questions)
  chosen: もやもや status 廃止（2 状態化）+ 一覧に戻る。enum 縮小 migration はデータ変換付き
  chosen_type: explicit-choice（ユーザー指示「もやもやという状態も廃止する」）
