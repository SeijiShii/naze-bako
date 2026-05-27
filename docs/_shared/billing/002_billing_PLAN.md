# _shared/billing 実装計画書

> **入力**: `./001_billing_SPEC.md`, `../db/001_db_SPEC.md`, `../../concept.md` §1.4 / §4.3 / §4.6 / §9.4
> **最終更新**: 2026-05-27

---

## 1. 実装対象ファイル一覧

| ファイル | 責務 | 依存 | LOC 見積 |
|---|---|---|---|
| `src/services/billing/payment-provider.ts` | `PaymentProvider` interface(checkout 作成 / 署名検証) | — | ~40 |
| `src/services/billing/stripe-provider.ts` | Stripe 実装(最終 Phase inject) | stripe SDK | ~90 |
| `src/services/billing/prices.ts` | PRICES 定数(¥100 / 10 回)= O43 SoT | — | ~15 |
| `src/services/billing/checkout.ts` | createCheckout(kind 別メタ) | provider, prices | ~70 |
| `src/services/billing/webhook.ts` | handleWebhook(署名→冪等付与: credit/pdf/donation) | provider, db, tx | ~120 |
| `src/services/billing/quota.ts` | getQuota / consumeForInvestigation(消費順 tx) | db | ~90 |
| `api/billing/checkout.ts`,`webhook.ts`,`quota.ts` | HTTP ハンドラ(レート制限適用) | rate-limit | ~30×3 |

## 2. 実装 Phase 分割

### Phase 1 (RED→GREEN→IMPROVE): quota 消費ロジック
- 対象: `prices.ts` + `quota.ts`
- テスト: 消費順(無料枠→クレジット)/ 両 0 で 402 / **並行消費で超過売りなし**(条件付き UPDATE)/ monthly vs lifetime 分岐
- ゴール: 残管理が原子的に正しい(実 DB)

### Phase 2: PaymentProvider interface + checkout(mock)
- 対象: `payment-provider.ts` + `checkout.ts`
- テスト: kind 別メタ / 投げ銭は userId 任意 / mock provider で checkoutUrl
- ゴール: 実 Stripe なしで Checkout 作成ロジック green

### Phase 3: webhook 冪等付与
- 対象: `webhook.ts`
- テスト: **署名検証** / credit 付与(total=10) / pdf_purchase / donation / **二重 webhook 冪等 no-op**(stripe_payment_id UNIQUE) / 署名不正 400
- ゴール: 決済結果の冪等反映(実 DB)

### Phase 4(最終): 実 Stripe inject + HTTP + レート制限
- 対象: `stripe-provider.ts` inject + api ハンドラ + rate-limit 適用 + `.env.example`(STRIPE_*; 実キーなし)
- テスト: provider 契約テスト / レート制限。実決済は /flow:release Phase 2 で **test モード優先・B-4 まとめ確認・Live 鍵注意**
- bootstrap: `stripe` install + webhook secret 配線(O35)

> E2E スキップ(cross-cutting)。購入 journey は investigate/export の 004 E2E で **Stripe をスタブ**。実課金スモークは /flow:release(B-4)。

## 3. 依存関係順序
```mermaid
graph TD
  PR[prices] --> Q[quota]
  PP[PaymentProvider interface] --> CO[checkout]
  PP --> WH[webhook]
  Q --> WH
  PP --> SP[StripeProvider 実装]
  CO --> API[api handlers + rate-limit]
  WH --> API
  Q --> API
```

## 4. 既存ファイルへの影響
| ファイル | 変更 | リスク |
|---|---|---|
| (新規基盤) | — | 低 |

## 5. 横断フォルダへの追加・変更
| 横断 | 内容 |
|---|---|
| _shared/db | credits/pdf_purchases/donations/ai_usage repo 利用、UNIQUE 冪等 |
| _shared/ai, investigate | consumeForInvestigation / getQuota 連携 |
| _shared/legal | 特商法/返金原則不可の明示(論点-BILL-003) |

## 6. リスク・注意点
- **冪等性**: webhook 二重・リトライで残/記録が増えないこと(UNIQUE + ON CONFLICT DO NOTHING、テスト必須)。
- **超過売り**: consume は条件付き UPDATE(`remaining>0` を WHERE)+ check 制約。並行テスト必須。
- **Live 鍵 / 実課金**: 開発は test モード。実課金スモークは /flow:release で 1 回まとめ確認(B-4)。STRIPE_SECRET は server only(O25)。
- **webhook 遅延**: client は webhook を正とし表示のみ(論点-BILL-002)。

## 7. 完了の定義（DoD）
- [ ] 全 Phase / カバレッジ 行80 分岐70
- [ ] 冪等性・超過売りなしの実 DB テスト green
- [ ] 署名検証 + 不正 400
- [ ] mock provider で全ロジック green + 実 Stripe inject 後も契約一致
- [ ] SEC-004 レート制限が checkout/webhook/quota に適用
- [ ] E2E は investigate/export 004(Stripe スタブ)、実課金は /flow:release B-4
- [ ] /flow:spec-review 通過

## 8. 更新履歴
| 日付 | 変更概要 | 実行者 |
|---|---|---|
| 2026-05-27 | 初版作成 | /flow:feature |
