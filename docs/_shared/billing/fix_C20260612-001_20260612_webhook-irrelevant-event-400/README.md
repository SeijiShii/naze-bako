# バグ修正: 署名 valid な無関係 Stripe イベントが 400 になる

- **起点クレーム**: `../claim_C20260612-001_20260612_webhook-400-foreign-event/001_TRIAGE.md` (decision: D20260612-006)
- **fix id**: C20260612-001
- **severity**: high
- **状態**: 着手（/flow:fix が本フォルダに 000〜003 を生成する）

## 概要

同一 Stripe アカウント (QUADii) 上の他サービス (prayer-list 等) の決済イベントが naze-bako の `/api/webhooks/stripe` に配信されると、署名が正しくても `verifyWebhook` (`src/services/billing/stripe-provider.ts:65-68`) が無関係イベントを署名不正と同じ `null` に畳み込み、400 `{"error":"invalid signature"}` を返す。失敗配信の蓄積で Stripe がエンドポイントを自動無効化すると naze-bako 実決済の付与が停止する。

修正方向 (TRIAGE §3): 「署名不正 (400)」と「無関係イベント (200 ack)」の分離。
