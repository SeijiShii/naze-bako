# 実装レポート: webhook 無関係イベント 400 修正 (C20260612-001)

## 実装日時
2026-06-12 (JST)

## モード
fix

## 関連ドキュメント
- [000_調査レポート.md](./000_調査レポート.md)
- [001_ROOT_CAUSE.md](./001_ROOT_CAUSE.md) — 根本原因 (戻り型の表現力不足)
- [002_FIX_PLAN.md](./002_FIX_PLAN.md) — discriminated union 3 状態化
- [003_REGRESSION_TEST.md](./003_REGRESSION_TEST.md) — RT-01〜14
- [004_POSTMORTEM.md](./004_POSTMORTEM.md)
- [AI_LOG セッション](../../AI_LOG/D20260612_025_tdd__shared_billing_fix_C20260612-001.md)

## 注意事項
本レポートのファイルパスと行番号は実装日時時点のもの。以後の変更で行番号がずれる場合がある。

## 変更一覧

### Phase 1 (単一フェーズ): verifyWebhook の戻り値を 3 状態の discriminated union に分離

TDD サイクル: RED (11 失敗、うち RT-06 が実バグ「署名 valid な無関係イベント → 400」を捕捉) → GREEN (205/205) → IMPROVE (stale コメント整理)。

| ファイル | 変更内容 |
|---|---|
| `src/services/billing/payment-provider.ts` | `WebhookVerifyResult` 型を新設 (`{status:"invalid_signature"} \| {status:"irrelevant"} \| {status:"ok";event}`)。`PaymentProvider.verifyWebhook` の戻り型を `WebhookEvent \| null` → `WebhookVerifyResult` に変更。JSDoc で 3 状態の意味と C20260612-001 の背景を明記 |
| `src/services/billing/stripe-provider.ts` | `verifyWebhook` の各 return を union variant に変更。**署名不正/欠落のみ** `invalid_signature`、**署名 valid な対象外** (event type 不一致 / `metadata.kind` が ai_credit・pdf 以外=他サービスの Checkout) は `irrelevant`、自サービス宛は `{status:"ok",event}` |
| `src/services/billing/webhook.ts` | `verifyWebhook` 結果を 3 分岐に。`invalid_signature` → `WebhookSignatureError` (400)、`irrelevant` → `{handled:false}` (200 ack)、`ok` → `event` を従来処理。stale コメント「未知 kind は無視」を「防御的フォールバック (provider が irrelevant で弾く)」に更新 |
| `src/dev-api/server.ts` | dev stub の `verifyWebhook` を `null` → `{status:"irrelevant" as const}` に (dev では webhook 未使用、署名不正でなく無関係扱い) |
| `api/[...path].ts` | 変更なし (lazyPayment が `get().verifyWebhook(...)` を透過返却、新戻り型に自動追従) |
| `src/services/billing/stripe-provider.test.ts` | **新規**。実 StripeProvider の分岐テスト RT-01〜12 + handleWebhook 統合 RT-06〜10。署名は `stripe.webhooks.generateTestHeaderString` でオフライン生成 (実 API 不要) |
| `src/services/billing/billing.test.ts` | mock helper を新契約に (`mkProvider(WebhookVerifyResult)` + `okProvider(event)`)。「未知 kind は無視」テストを「無関係イベントは 200 ack」に置換 |
| `src/server/route-api.test.ts` | mock の `verifyWebhook: () => null` → `{status:"invalid_signature"}` |
| `src/services/service-info/revenue-metric.test.ts` | mock の `verifyWebhook: () => event` → `{status:"ok",event}` |

## 実装計画からの差分

| 項目 | 内容 |
|---|---|
| 計画にない追加変更 | `route-api.test.ts` / `revenue-metric.test.ts` の mock 更新 (戻り型変更の波及。計画では billing.test.ts のみ言及だったが型契約変更で 2 ファイル追加被弾) |
| 計画から省略した変更 | なし |
| 想定外の問題と対処 | なし (typecheck の網羅性チェックで波及先 2 ファイルを即検出 → 修正) |

## PR Description

### タイトル
fix(billing): 署名 valid な無関係 Stripe イベントを 200 ack にする (C20260612-001)

### 概要
同一 Stripe アカウント (QUADii) 上の他サービス (prayer-list 等) の決済イベントが、アカウント横断配信で naze-bako の webhook に届くと、署名が正しくても 400 invalid signature を返していた。`verifyWebhook` が「署名不正」と「署名 valid だが自サービス無関係」を同一 `null` に混線させていたのが原因。失敗配信の蓄積で Stripe がエンドポイントを自動無効化すると naze-bako 自身の課金付与が止まる時限リスクがあった。

### 変更内容
- `verifyWebhook` の戻り値を discriminated union 3 状態 (`invalid_signature` / `irrelevant` / `ok`) に分離
- 署名不正/欠落のみ 400、署名 valid な無関係イベント (対象外 event type / 他サービスの Checkout) は 200 ack
- 実 StripeProvider 分岐の単体テスト層を新設 (従来 mock provider が署名軸でしか null を出さず、このフィルタ層が無検証だった)

### テスト
- 新規 RT-01〜12 + 統合 RT-06〜10 (オフライン署名生成)
- typecheck exit 0 / lint exit 0 / 全 205 テスト green (新規 +12 程度)
