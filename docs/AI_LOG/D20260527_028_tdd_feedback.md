# D20260527_028 — /flow:tdd feedback（連続実装 対象9）

**状態**: 完了
**コマンド**: /flow:tdd（連続実装モード、P3 feedback）
**実行日**: 2026-05-27
**対象**: feedback（feature, P3）
**decision 範囲**: D20260527-146〜148

## 主要決定サマリ
- reaction(👍/👎)+ bug 報告。匿名可(feedbackRepo は user_id nullable で ownedRepo 非対象→repositories 層に配置)
- SEC-003: bug text を scrubPII して保存、context は route/version/ua のみ(PII 除外)、通知も本文非載せ
- 論点-FB-001: bug のみ通知(reaction は集計のみ)、実送信は release
- FeedbackWidget(控えめ・常時主張しない、UC7/O40)
- 96 tests GREEN(累計)

## Decisions
- id: D20260527-146
  command: /flow:tdd
  phase: Step0.3/Phase1
  question: 次対象 + feedbackRepo 配置
  chosen: feedback。user_id nullable のため feedbackRepo を repositories 層に(ownedRepo 非対象)、features/api が orchestrate。
  chosen_type: auto-recommended
- id: D20260527-147
  command: /flow:tdd
  phase: Phase1(api)
  question: scrub + 通知
  chosen: submitFeedback(reaction PII なし / bug は scrubPII 保存 + PII なし通知)。論点-FB-001。
  chosen_type: auto-recommended
  context: scrubPII は @/lib 再利用。通知に本文を載せない。
- id: D20260527-148
  command: /flow:tdd
  phase: Phase2(widget)
  question: FeedbackWidget
  chosen: 控えめトリガ→展開、reaction/bug。jsdom テスト。
  chosen_type: auto-recommended

## 生成・更新ファイル
- src/db/repositories/feedback.ts(+index 再エクスポート)+ src/features/feedback/{api,notify}.ts + feedback.test.ts
- src/components/feedback/feedback-widget.tsx + .test.tsx
- docs/feedback/101 + 102 + INDEX / docs/INDEX / AI_LOG INDEX

## 学習・改善
- なし。nullable user_id テーブル(feedback/donations)は repositories 層に record() を置き features は API 経由、という分担を確立(ownedRepo は user_id 必須テーブル専用)。
