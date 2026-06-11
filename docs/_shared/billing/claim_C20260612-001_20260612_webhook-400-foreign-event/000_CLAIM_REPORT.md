# クレーム調査レポート

**claim id**: C20260612-001
**実施日**: 2026-06-12
**対象機能**: _shared/billing
**緊急度推定**: high

## 1. クレーム原文

```
STRIPE webhookからのリクエストが400エラーになる。WEBHOOK秘密鍵は正しい。（403ではない。）BadRequest

（添付: Stripe イベント JSON — checkout.session.completed, livemode:true,
 id=evt_1TfzetQpIY3gI0AXmMeA150n, cs_live_a1aa...,
 amount_total=100 JPY, payment_status=paid,
 cancel_url=https://prayer-list.givers.work/support?status=cancel,
 metadata={ ownerId: user_3Eqbx5t8HOwzcz50ZaLu92DEy6W },
 branding=QUADii アカウント）

（エンドポイント応答: {"error": "invalid signature"} = HTTP 400）

補足: おそらく定期的な導通確認と思われる（¥100 決済）
```

## 2. 分解結果

### 2.1 期待挙動 (Expected)
- webhook 秘密鍵 (`STRIPE_WEBHOOK_SECRET`) が正しい以上、Stripe からの正規配信は 400 にならず受理される（400 は「署名不正」のときだけのはず）。

### 2.2 現実挙動 (Actual)
- naze-bako の `/api/webhooks/stripe` が `{"error": "invalid signature"}` で HTTP 400 を返す。エラーボディは `api/webhooks/stripe.ts:45` の `WebhookSignatureError` ハンドリングと一致 = naze-bako のエンドポイントで発生していることが確定。

### 2.3 発生条件
- 操作手順: 同一 Stripe アカウント (QUADii) 上の**別サービス (prayer-list.givers.work) の Checkout 決済**が完了 → アカウント全体配信の webhook が naze-bako のエンドポイントにも届く
- 環境: 本番 (livemode:true)、Vercel
- 時刻: 2026-06-09 頃 (event created=1780911591)
- 重要な特徴: 添付イベントの `metadata` は `{ ownerId: ... }` のみで **`kind` キーが無い**（naze-bako の Checkout は `metadata.kind=ai_credit|pdf` を必ず付与する）

### 2.4 影響範囲
- naze-bako 自身の決済 (`metadata.kind` 付き) は正常処理される見込み（直近 release のスモーク green と整合）
- しかし **QUADii アカウント上の他サービスの決済イベントすべて**が naze-bako エンドポイントで 400 になる
- Stripe は失敗配信を最大 3 日リトライし、**失敗率が高い状態が続くとエンドポイントを自動無効化**し得る → 無効化されると naze-bako の実決済の付与 (credit/pdf) が止まる = 課金事故に直結
- マイクロサービス連発方針で同アカウントのサービスが増えるほど悪化する構造的問題

### 2.5 報告経路
- 経路: 社内 (seiji 本人、Stripe ダッシュボードの配信失敗を確認)
- 温度感: 冷静（定期導通確認での検知）

### 2.6 報告者文脈
報告者が達成したかったこと: 定期導通確認 (¥100 実決済) で全サービスの webhook が健全であることを確認したかったが、naze-bako エンドポイントが 400 を返し続けているのを発見した。

## 3. 過去類似クレーム

| claim id / fix id | 日付 | 判定 | 関連度 |
|---|---|---|---|
| fix_001 webhook-rawbody (CF-20260607-001) | 2026-06-07 | バグ (修正完了) | 中 — 同じ「署名検証 400」症状だが原因は別 (raw body 喪失 / 全イベント failed)。今回は raw body 修正**後**も残る別経路: 署名は valid でも「無関係イベント」を 400 にしてしまう |
| claim_C20260529-001 (feedback) | 2026-05-29 | — | 低 (無関係) |
