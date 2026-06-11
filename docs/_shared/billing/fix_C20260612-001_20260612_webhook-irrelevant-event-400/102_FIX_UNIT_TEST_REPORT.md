# 単体テストレポート: webhook 無関係イベント 400 修正 (C20260612-001)

## 実施日時
2026-06-12 (JST)

## 関連ドキュメント
- [003_REGRESSION_TEST.md](./003_REGRESSION_TEST.md) — テスト計画 (RT-01〜14)

## テスト実行環境
- ランタイム: Node.js (Vite/Vitest)
- テストフレームワーク: Vitest (`vitest run`)
- Stripe SDK: stripe ^22.1.1 (`webhooks.generateTestHeaderString` でオフライン署名生成)
- DB: pglite (`@/test/pglite` makeTestDb)

## テスト結果

| # | テストケース | テストファイル | 結果 | 備考 |
|---|---|---|---|---|
| RT-01 | 署名 valid + metadata.kind なし(他サービス Checkout) → irrelevant | stripe-provider.test.ts | ✅ | 本バグの中核ケース |
| RT-02 | 署名 valid + 対象外 event type (payment_intent.succeeded) → irrelevant | stripe-provider.test.ts | ✅ | |
| RT-03 | 署名不正(改竄 body) → invalid_signature | stripe-provider.test.ts | ✅ | |
| RT-04 | 署名ヘッダ欠落 (undefined) → invalid_signature | stripe-provider.test.ts | ✅ | |
| RT-05 | 署名 valid + kind=ai_credit → ok + event 復元 (kind/userId/paymentId/amount) | stripe-provider.test.ts | ✅ | |
| RT-06 | handleWebhook: 署名 valid な無関係イベント → throw せず handled:false | stripe-provider.test.ts | ✅ | **修正前は WebhookSignatureError(400) = RED** |
| RT-07 | handleWebhook: 署名不正 → WebhookSignatureError (400) | stripe-provider.test.ts | ✅ | 既存挙動維持 |
| RT-08 | handleWebhook: 署名 valid + ai_credit → 10 付与 | stripe-provider.test.ts | ✅ | |
| RT-10 | handleWebhook: 署名 valid + pdf → pdf_purchase 1 件 | stripe-provider.test.ts | ✅ | |
| RT-11 | 署名 valid + metadata 空 → irrelevant (例外なし) | stripe-provider.test.ts | ✅ | 境界条件 |
| RT-12 | 署名 valid + 廃止済 kind(donation) → irrelevant | stripe-provider.test.ts | ✅ | 境界条件 |
| EX-01 | 署名不正は 400 (mock) | billing.test.ts | ✅ | 既存維持 (mock 新契約化) |
| EX-02 | ai_credit 付与・二重冪等 | billing.test.ts | ✅ | 既存維持 |
| EX-03 | 無関係イベントは 200 ack = handled:false | billing.test.ts | ✅ | 旧「未知 kind は無視」を置換 |
| EX-04 | pdf 記録・冪等 | billing.test.ts | ✅ | 既存維持 |
| 波及 | revenue-metric (credit+pdf 収益 sum / 二重冪等) | revenue-metric.test.ts | ✅ | mock 新契約化で green |
| 波及 | route-api 全体 | route-api.test.ts | ✅ | mock 新契約化で green |

## 追加テストケース

| # | 対象 | テストケース | 追加理由 |
|---|---|---|---|
| RT-01〜12 | 実 StripeProvider.verifyWebhook | 署名生成 → 分岐検証 | 従来 mock provider が署名軸でしか null を出さず、event-type/kind フィルタ層 (バグ発生箇所) が全く無検証だった (ROOT_CAUSE §4 寄与要因)。実コードの当該層をオフライン署名で初めてカバー |

注: RT-09 (handleWebhook 冪等) / RT-13 (paymentId フォールバック) / RT-14 (dev stub) は既存 billing.test.ts の冪等テスト + dev 経路で間接カバー済みのため専用ケース未追加。RT-09 相当は RT-08/RT-10 の付与確認 + 既存 EX-02/EX-04 冪等で担保。

## サマリー

| 項目 | 値 |
|---|---|
| 計画テスト数 (RT-01〜14) | 14 (うち専用追加 11) |
| 追加テスト数 (新規 stripe-provider.test.ts) | 11 ケース |
| 全スイート合計 | 205 件 (30 files) |
| 成功 | 205 件 |
| 失敗 | 0 件 |
| 成功率 | 100% |
| typecheck | exit 0 |
| lint | exit 0 |

修正コード行 (stripe-provider.ts verifyWebhook の 3 分岐 / webhook.ts の status 分岐) はすべて RT で網羅。
