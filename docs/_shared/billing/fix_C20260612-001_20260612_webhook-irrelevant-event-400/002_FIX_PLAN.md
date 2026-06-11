# 修正計画: 署名 valid な無関係 Stripe イベントを 200 ack に分離する

> **入力**: `./000_調査レポート.md`, `./001_ROOT_CAUSE.md`, `src/services/billing/{stripe-provider,webhook,payment-provider}.ts`, `src/services/billing/billing.test.ts`, `src/dev-api/server.ts`, `api/[...path].ts`
> **最終更新**: 2026-06-12

---

## 1. 修正対象ファイル

修正方針: **「署名不正 (400)」と「署名 valid・無関係 (200 ack)」を型で分離**する。`verifyWebhook` の戻り値を 3 状態に拡張し、`null` の意味を「署名不正」一択に純化する。

### 1.1 `src/services/billing/payment-provider.ts` — 戻り型に第 3 状態を追加

`before`:
```ts
export interface PaymentProvider {
  createCheckout(req: CheckoutRequest): Promise<{ checkoutUrl: string; sessionId: string }>;
  /** raw body + 署名を検証し WebhookEvent を返す。署名不正は null。 */
  verifyWebhook(rawBody: string, signature: string | undefined): WebhookEvent | null;
}
```

`after` (案: discriminated union で 3 状態を明示):
```ts
/** 署名検証の結果。
 *  - { status: 'invalid_signature' }: 署名不正 or 署名/secret 欠落 → 呼び出し側 400
 *  - { status: 'irrelevant' }: 署名 valid だが自サービス対象外 (他 event type / 他サービスの Checkout) → 呼び出し側 200 ack
 *  - { status: 'ok', event }: 署名 valid かつ自サービス宛 → 処理 */
export type WebhookVerifyResult =
  | { status: "invalid_signature" }
  | { status: "irrelevant" }
  | { status: "ok"; event: WebhookEvent };

export interface PaymentProvider {
  createCheckout(req: CheckoutRequest): Promise<{ checkoutUrl: string; sessionId: string }>;
  verifyWebhook(rawBody: string, signature: string | undefined): WebhookVerifyResult;
}
```

### 1.2 `src/services/billing/stripe-provider.ts` — フィルタ分岐を irrelevant に振り分け

`before` (`:50-81`):
```ts
verifyWebhook(rawBody, signature): WebhookEvent | null {
  if (!signature || !this.webhookSecret) return null;
  let event: Stripe.Event;
  try { event = this.client.webhooks.constructEvent(rawBody, signature, this.webhookSecret); }
  catch { return null; } // 署名不正
  if (event.type !== "checkout.session.completed") return null;
  const session = event.data.object as Stripe.Checkout.Session;
  const kind = session.metadata?.kind as PurchaseKind | undefined;
  if (kind !== "ai_credit" && kind !== "pdf") return null;
  ...
  return { type: "checkout.completed", kind, stripePaymentId, userId, amount: ... };
}
```

`after`:
```ts
verifyWebhook(rawBody, signature): WebhookVerifyResult {
  if (!signature || !this.webhookSecret) return { status: "invalid_signature" };
  let event: Stripe.Event;
  try { event = this.client.webhooks.constructEvent(rawBody, signature, this.webhookSecret); }
  catch { return { status: "invalid_signature" }; } // 署名不正のみ 400
  // ↓ ここから先は署名 valid。自サービス対象外は irrelevant (200 ack)
  if (event.type !== "checkout.session.completed") return { status: "irrelevant" };
  const session = event.data.object as Stripe.Checkout.Session;
  const kind = session.metadata?.kind as PurchaseKind | undefined;
  if (kind !== "ai_credit" && kind !== "pdf") return { status: "irrelevant" }; // 他サービスの Checkout
  const userId = session.metadata?.userId ? session.metadata.userId : null;
  const stripePaymentId = typeof session.payment_intent === "string" ? session.payment_intent : session.id;
  return { status: "ok", event: { type: "checkout.completed", kind, stripePaymentId, userId, amount: session.amount_total ?? 0 } };
}
```

### 1.3 `src/services/billing/webhook.ts` — null 解釈を 3 分岐に

`before` (`:22-24`):
```ts
): Promise<{ handled: boolean; kind?: string }> {
  const event = provider.verifyWebhook(rawBody, signature);
  if (!event) throw new WebhookSignatureError();
```

`after`:
```ts
): Promise<{ handled: boolean; kind?: string }> {
  const result = provider.verifyWebhook(rawBody, signature);
  if (result.status === "invalid_signature") throw new WebhookSignatureError();
  if (result.status === "irrelevant") return { handled: false }; // 署名 valid・無関係 → 200 ack
  const event = result.event;
  // 以降は従来どおり (ai_credit / pdf 分岐)
```
`:54-55` の「未知 kind は無視」コメント/パスは irrelevant 化で provider 側に移ったため、`event.kind` は型上 `ai_credit | pdf` に絞られる (最後の `return { handled:false }` は到達しなくなるので削除 or 安全網として残す)。

### 1.4 `src/dev-api/server.ts` — stub の戻り値更新 (`:39-41`)

`before`: `verifyWebhook() { return null; }`
`after`: `verifyWebhook() { return { status: "irrelevant" as const }; }` (dev では webhook 未使用、署名不正でなく無関係として ack)

### 1.5 `src/services/billing/billing.test.ts` — mock provider 更新 (`:31-37`)

mock を新契約に合わせる + **本バグの再発防止ケースを追加** (003 参照)。`provider(event)` ヘルパを `WebhookVerifyResult` ベースに書き換え。

### 1.6 `api/[...path].ts` (`:35`) — 委譲のみのため戻り型変更に追従 (透過、ロジック変更なし)

## 2. 修正範囲の限定方針

- **根本原因のみ修正 + 型による恒久防止**: 戻り値を discriminated union 化することで「null = 署名不正」の曖昧さを型レベルで排除し、将来同じ混線を起こせなくする。tagged union 採用は単なる対症 (kind チェックを webhook.ts に移すだけ) より再発防止に優れる。
- **代替案検討**: (A) `verifyWebhook` を boolean throw 方式に / (B) `null` のまま webhook.ts 側で event type を再判定。→ いずれも「署名不正」と「無関係」の区別を呼び出し側に再実装させ root cause (表現力不足) を残すため不採用。discriminated union (本案) を採用。
- 影響は billing webhook 経路に限定。checkout / quota / consume には非干渉。

## 3. 副作用なき確認方法

- 既存テスト維持: `billing.test.ts` の「署名不正 → throw」(`:73-76`)、「ai_credit 付与・冪等」(`:79-101`)、「未知 kind は無視」(`:113-118`) が新契約で全て green であること
- 追加テスト: `003_REGRESSION_TEST.md` 参照 (署名 valid + kind なし → 200 / 対象外 event type → 200 / 署名不正 → 400)
- 手動確認項目:
  1. `tsc --noEmit` exit 0 (discriminated union の網羅性で全 caller がコンパイル通過)
  2. 実 build (`build-vercel`) で webhook 関数が従来どおり生成される
  3. (デプロイ後) Stripe ダッシュボードで naze-bako エンドポイントに他サービスイベントを test resend → 200 を確認

## 4. リリース戦略

- 方式: **通常リリース (即時寄り)**。severity=high だが現時点でユーザー実損ゼロ、かつ修正は型安全な局所変更のため hotfix 級の緊急デプロイは不要。次回 release で確実に本番反映する。
- 理由: エンドポイント自動無効化までには猶予 (Stripe のリトライ→無効化は数日〜失敗率閾値) があり、その前に通常リリースで間に合う。ただし**放置しない** (next release に必ず載せる)。
- フィーチャーフラグ: 不要 (戻り値の意味変更のみ、UI/データ非干渉)。
- 展開計画:
  1. 本 fix を tdd で実装 (RED→GREEN)
  2. /flow:secure (webhook 認証経路の変更のため L1 軽チェック) → audit
  3. /flow:release で本番デプロイ + Stripe ダッシュボードで test resend 確認

## 5. ロールバック方針

- コード revert で戻せる: ✅ (単一コミット、型変更含むが自己完結)
- DB ロールバック: 無 (スキーマ・データ非干渉)
- 手順: 当該コミットを revert → 再デプロイ。revert すると 400 に戻るが、それは修正前の既知状態であり新たな破壊はない。

## 6. 関係者通知

- 通知先: seiji (single maintainer)
- 通知タイミング: リリース時。Stripe ダッシュボードでエンドポイントが既に無効化されていないか確認 (されていれば手動 re-enable + 失敗イベントの resend 要否を判断)

## 7. DoD

- [ ] 署名 valid + kind なし (他サービス Checkout) → 200 `{handled:false}`
- [ ] 対象外 event type (署名 valid) → 200 `{handled:false}`
- [ ] 署名不正 / 署名欠落 → 400 `{error:"invalid signature"}` (既存維持)
- [ ] ai_credit / pdf 付与・冪等の既存テスト green
- [ ] `tsc --noEmit` exit 0 / 全 unit green
- [ ] 003 REGRESSION_TEST 全成功
- [ ] (Postmortem) 再発防止策の担当 + 期限が設定された

## 8. 更新履歴
| 日付 | 変更 | 実行者 |
|---|---|---|
| 2026-06-12 | 初版 | /flow:fix |
