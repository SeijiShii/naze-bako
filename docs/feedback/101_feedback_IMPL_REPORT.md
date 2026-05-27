# 実装レポート: feedback

## 実装日時
2026-05-27 13:55 (JST) / モード: feature (連続実装 対象9)

## 変更一覧
- `src/db/repositories/feedback.ts`: feedbackRepo.record(user_id nullable=匿名可、ownedRepo 非対象のため repositories 層)
- `src/features/feedback/api.ts`: submitFeedback(reaction PII なし / bug は scrubPII 保存、context は route/version/ua のみ、SEC-003)
- `src/features/feedback/notify.ts`: notifyBug(PII なし要約、bug のみ、論点-FB-001。実送信は release)
- `src/components/feedback/feedback-widget.tsx`: 控えめウィジェット(常時主張しない、reaction/bug)

## 実装計画からの差分
| 項目 | 内容 |
|---|---|
| 設計判断 | nullable user_id のため feedbackRepo を repositories 層に配置(ownedRepo は user_id 必須専用)。features/api が scrub(lib 再利用)+record+notify を orchestrate |
| 省略(委譲) | 実通知送信(メール/webhook)は release。honeypot/Turnstile は論点-FB-002(顕在化時 revise)。レート制限は共有 lib を HTTP 層で適用 |

## PR Description
### タイトル
feedback: reaction/bug ウィジェット(O40) + PII scrub
### 概要
👍/👎 + バグ報告。匿名可、PII scrub(payload/通知)、bug のみ運用通知。控えめ・非侵入。
### テスト
- 8 件 GREEN(api 5 + widget 3)。typecheck ✓ / lint ✓
