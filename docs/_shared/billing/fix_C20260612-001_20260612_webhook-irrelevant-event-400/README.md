# バグ修正: 署名 valid な無関係 Stripe イベントが 400 になる

- **issue / slug**: C20260612-001 (webhook-irrelevant-event-400)
- **重大度**: high
- **実施日**: 2026-06-12
- **対象**: ../README.md (_shared/billing)
- **基準 SPEC**: ../001_billing_SPEC.md
- **起点クレーム**: `../claim_C20260612-001_20260612_webhook-400-foreign-event/001_TRIAGE.md` (decision: D20260612-006)
- **バグレポート**: 同一 Stripe アカウント (QUADii) 上の他サービス (prayer-list) の checkout.session.completed が naze-bako webhook に配信され、署名 valid でも 400 invalid signature。`verifyWebhook` が「署名不正」と「無関係イベント」を同一 null に混線。
- **状態**: 修正計画済 → /flow:tdd で実装

## このフォルダのドキュメント

- `000_調査レポート.md` — 症状・再現・影響範囲・AI_LOG タイムライン
- `001_ROOT_CAUSE.md` — 5 Whys / 直接原因 / 根本原因 (戻り型の表現力不足) / 寄与要因
- `002_FIX_PLAN.md` — verifyWebhook を discriminated union 3 状態 (invalid_signature/irrelevant/ok) に分離。署名不正のみ 400、無関係は 200 ack
- `003_REGRESSION_TEST.md` — RT-01〜14 (実 StripeProvider 分岐の単体テスト層を新設)
- `004_POSTMORTEM.md` — severity=high 必須。再発防止策 (型分離 / 実 provider テスト / マルチサービス横断観点登録)

## 修正方向 (要約)

`PaymentProvider.verifyWebhook` の戻り型を `WebhookEvent | null` →
`{status:"invalid_signature"} | {status:"irrelevant"} | {status:"ok",event}` に変更。
- 署名不正 / 署名欠落 → `invalid_signature` → 400 (既存維持)
- 署名 valid + 対象外 event type / 他サービスの Checkout (kind なし) → `irrelevant` → 200 ack
- 署名 valid + 自サービス宛 (kind=ai_credit/pdf) → `ok` → 処理

## 関連

- 過去類似バグ: `../fix_001_20260607_webhook-rawbody-shouldaddhelpers/` (同症状・別原因)
