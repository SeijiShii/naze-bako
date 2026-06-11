# クレーム判定: Stripe webhook が 400 invalid signature を返す（秘密鍵は正しい）

- **claim id**: C20260612-001
- **実施日**: 2026-06-12
- **対象**: ../README.md （_shared/billing）
- **基準 SPEC**: ../001_billing_SPEC.md
- **クレーム内容**: STRIPE webhook からのリクエストが 400 (BadRequest, `{"error":"invalid signature"}`) になる。WEBHOOK 秘密鍵は正しい（403 ではない）。添付イベントは同一 Stripe アカウント (QUADii) 上の別サービス prayer-list の checkout.session.completed (livemode, ¥100 定期導通確認)
- **状態**: 判定完了 → 分岐実行 (fix)
- **判定結果**: バグ (fix) — `verifyWebhook` が「署名不正」と「無関係イベント (他サービスの Checkout 等)」を同じ `null` に畳み込み、署名 valid な無関係イベントまで 400 にしている (`src/services/billing/stripe-provider.ts:65-68` → `webhook.ts:23-24`)
- **分岐先**: `../fix_C20260612-001_20260612_webhook-irrelevant-event-400/`

## このフォルダに置くドキュメント

- `000_CLAIM_REPORT.md` — クレーム整理（期待 / 現実 / 文脈 / 影響 / 報告経路）
- `001_TRIAGE.md` — 判定レポート（種別判定 + 三項照合根拠 + 分岐先）

## 関連

- 過去類似 fix: `../fix_001_20260607_webhook-rawbody-shouldaddhelpers/` (同症状「署名検証 400」・別原因 raw body 喪失。修正済み。本件はその修正後も残る第 2 の 400 経路)
- 分岐先: `../fix_C20260612-001_20260612_webhook-irrelevant-event-400/`
