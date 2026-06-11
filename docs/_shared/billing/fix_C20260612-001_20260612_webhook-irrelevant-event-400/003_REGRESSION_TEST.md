# リグレッションテスト計画: 署名 valid な無関係 Stripe イベントを 200 ack

> **入力**: `./001_ROOT_CAUSE.md`, `./002_FIX_PLAN.md`
> **最終更新**: 2026-06-12

---

## 1. 再発防止テストケース

### 1.1 直接原因を捉えるテスト

実 `StripeProvider.verifyWebhook` の分岐に対する単体テスト (従来欠落していた層)。署名は `stripe.webhooks.generateTestHeaderString` でオフライン生成し、固定 webhookSecret で `StripeProvider(secretKey, secret)` を構築。

| ID | 対象 | 入力 | 期待 (修正前 → 修正後) |
|---|---|---|---|
| RT-01 | `StripeProvider.verifyWebhook` | 署名 valid + `checkout.session.completed` + `metadata` に **kind なし** (他サービス Checkout 模擬) | 修正前: `null` (→ 上位 400) / 修正後: `{ status: "irrelevant" }` |
| RT-02 | `StripeProvider.verifyWebhook` | 署名 valid + event type ≠ `checkout.session.completed` (例 `payment_intent.succeeded`) | 修正前: `null` / 修正後: `{ status: "irrelevant" }` |
| RT-03 | `StripeProvider.verifyWebhook` | 署名 invalid (改竄 body or 誤 secret) | 修正前後とも `{ status: "invalid_signature" }` (→ 400) |
| RT-04 | `StripeProvider.verifyWebhook` | 署名/secret 欠落 (signature=undefined) | `{ status: "invalid_signature" }` |
| RT-05 | `StripeProvider.verifyWebhook` | 署名 valid + `checkout.session.completed` + `metadata.kind=ai_credit` | `{ status: "ok", event: { kind:"ai_credit", ... } }` |
| RT-06 | `handleWebhook` (統合) | provider が `{status:"irrelevant"}` を返す | `{ handled:false }` を返し **throw しない** (200 相当) |
| RT-07 | `handleWebhook` (統合) | provider が `{status:"invalid_signature"}` | `WebhookSignatureError` (status 400) を throw |

### 1.2 修正後に必ず通るテスト

| ID | 対象 | 期待 |
|---|---|---|
| RT-08 | `handleWebhook` + ai_credit | クレジット付与 + `amount` 保存 (既存 `billing.test.ts` 相当) |
| RT-09 | `handleWebhook` 冪等 | 同一 stripePaymentId 二重 → 残/記録が増えない |
| RT-10 | `handleWebhook` + pdf | pdf_purchases に paid 記録 + 冪等 |

## 2. 類似境界条件テスト

| ID | 境界条件 | 期待振る舞い |
|---|---|---|
| RT-11 | `metadata` 自体が undefined (空 metadata の Checkout) | `{ status: "irrelevant" }` (kind 取得で undefined → irrelevant、例外を投げない) |
| RT-12 | `metadata.kind` が既知でない文字列 (例 `donation` — 廃止済) | `{ status: "irrelevant" }` (200 ack。SPEC §「未知 kind は無視」と整合) |
| RT-13 | `payment_intent` が null/object のとき stripePaymentId フォールバック | session.id にフォールバック (既存挙動維持) |
| RT-14 | dev stub (`dev-api/server.ts`) | `{ status: "irrelevant" }` を返し dev で 400 を出さない |

## 3. 既存テスト維持確認

| ID | 既存テスト | 維持理由 |
|---|---|---|
| EX-01 | `billing.test.ts` 「署名不正 → throw」(`:73-76`) | 署名不正の 400 は変えない。mock を新契約に更新しつつ同じ結果 |
| EX-02 | `billing.test.ts` ai_credit 付与・冪等 (`:79-101`) | `{status:"ok",event}` 経路で従来どおり |
| EX-03 | `billing.test.ts` 「未知 kind は無視」(`:113-118`) | irrelevant 化後も `{handled:false}` を維持 (応答コードの意味は同じ 200) |
| EX-04 | `webhook-rawbody.test.ts` / `vercel-fn-config.test.ts` | raw body 経路 (fix_001) に非干渉 |

## 4. E2E シナリオ追加

該当なし (webhook は外部署名付き POST で E2E 困難。単体テストで網羅)。デプロイ後の手動確認 (Stripe ダッシュボード test resend → 200) を 002 §3 手動確認項目でカバー。

## 5. Mock 方針

| 対象 | 固定値 | 理由 |
|---|---|---|
| 署名ヘッダ | `stripe.webhooks.generateTestHeaderString({payload, secret})` でオフライン生成 | 実 `constructEvent` の署名検証を通す/落とすを実コードで再現 (mock provider では検知不能だった層) |
| webhookSecret | 固定テスト値 (`whsec_test_...`) | 再現性 |
| stripeSecretKey | ダミー (`sk_test_...`、constructEvent は secret key 不要) | StripeProvider 構築用 |
| timestamp | generateTestHeaderString のデフォルト (or 明示固定) | 署名検証の許容時刻窓 |

## 6. カバレッジ目標

- 修正コード行 (`stripe-provider.ts` verifyWebhook の 3 分岐 / `webhook.ts` の status 分岐): 100%
- 関連境界条件 (kind なし / 空 metadata / 対象外 event type): 90%+

## 7. 更新履歴
| 日付 | 変更 | 実行者 |
|---|---|---|
| 2026-06-12 | 初版 | /flow:fix |
