# 根本原因分析: 署名 valid な無関係 Stripe イベントが 400 になる

> **入力**: `./000_調査レポート.md`, `src/services/billing/{stripe-provider,webhook,payment-provider}.ts`, `api/webhooks/stripe.ts`, 起点クレーム TRIAGE
> **最終更新**: 2026-06-12

---

## 1. 5 Whys

| # | 問い | 答え |
|---|---|---|
| Why 1 | なぜ署名 valid なイベントで 400 が返るか? | `webhook.ts:24` が `verifyWebhook(...)` の戻り `null` を受けて `WebhookSignatureError`(status 400) を throw するから |
| Why 2 | なぜ署名 valid なのに `verifyWebhook` が `null` を返すか? | `stripe-provider.ts:65-68` が「event type ≠ checkout.session.completed」「`metadata.kind` ≠ ai_credit/pdf」のときも `null` を返すから (署名検証通過後の関連性フィルタが null に相乗り) |
| Why 3 | なぜ「無関係イベント」を署名不正と同じ `null` で表現したか? | `PaymentProvider.verifyWebhook` の戻り型が `WebhookEvent | null` で、`null` の意味が「署名不正」一択しかなく、「署名は正しいが自サービス無関係」を表す第 3 の値が型に存在しないから |
| Why 4 | なぜ戻り型に第 3 状態が無かったか? | SPEC/interface 設計 (2026-05-27) が**単一 Stripe アカウント = 単一サービス**を暗黙前提とし、「自サービス宛でない正規イベントが届く」ケースを想定していなかったから (`payment-provider.ts:24` のコメントも「署名不正は null」とのみ規定) |
| Why 5 | なぜ単一サービス前提だったか? | **同一 Stripe アカウントで複数マイクロサービスを運用する方針 (QUADii 連発) が、billing 基盤設計時点では webhook のアカウント横断配信特性に結び付けられていなかった**。webhook は「自分が作った Checkout の完了通知」しか来ない、という前提でフィルタを 4 値 → 2 値 (event or null) に畳んだ = **根本原因** |

→ 根本原因確定: **webhook 検証の戻り値設計が「署名検証」と「自サービス関連性フィルタ」という独立した 2 関心事を 1 つの `null` に混線させており、マルチサービス・単一 Stripe アカウント構成下で「無関係だが正規」のイベントを誤って署名不正 (400) に分類する。**

## 2. 直接原因

| ファイル | 行 | 問題箇所 |
|---|---|---|
| `src/services/billing/stripe-provider.ts` | 65 | `if (event.type !== "checkout.session.completed") return null;` — 対象外 event type を null に畳む |
| `src/services/billing/stripe-provider.ts` | 68 | `if (kind !== "ai_credit" && kind !== "pdf") return null;` — 他サービスの Checkout (kind なし) を null に畳む |
| `src/services/billing/webhook.ts` | 23-24 | `const event = provider.verifyWebhook(...); if (!event) throw new WebhookSignatureError();` — null を一律「署名不正」と解釈 |
| `src/services/billing/payment-provider.ts` | 24-28 | interface 契約が `WebhookEvent | null` で「署名不正は null」のみ規定 = 第 3 状態を表現できない |

補足: `webhook.ts:54-55` に「未知 kind は無視 → `{handled:false}` (=200)」という**正しい設計意図のパスが既に存在する**が、`StripeProvider.verifyWebhook` が kind フィルタで先に null を返すため **StripeProvider 経由では到達不能 (dead path)**。設計意図と実装が分岐している。

## 3. 根本原因

`PaymentProvider.verifyWebhook` の戻り型 `WebhookEvent | null` が、本来独立した 3 状態 — ① 署名不正 (400 が正しい) / ② 署名 valid だが自サービス無関係 (200 ack が正しい) / ③ 署名 valid かつ自サービス宛 (処理) — のうち ① と ② を区別できない。単一サービス前提で interface を設計したため「② 無関係だが正規」の概念が欠落し、実装者が event type / kind フィルタを null (= ①扱い) に相乗りさせた。マルチサービス・単一 Stripe アカウント運用で ② が常時発生し、顕在化した。

## 4. 寄与要因

| 種別 | 内容 |
|---|---|
| テスト不足 | 単体テスト (`billing.test.ts`) の mock provider (`:36`) は `sig==='bad'\|\|undefined ? null : event` と署名軸だけで null を出し、**「署名 valid だが kind フィルタ外」を null で返すケースを再現していない**。実 `StripeProvider.verifyWebhook` の event-type/kind フィルタ分岐に対する単体テストが存在せず、フィルタが 400 を生む副作用が検知できなかった |
| ドキュメント/設計不足 | interface コメント (`payment-provider.ts:24`)「署名不正は null」が単一サービス前提を固定化。SPEC §4 にも「無関係イベントの応答コード」行が無い |
| 外部/運用要因 | 同一 Stripe アカウントの webhook はアカウント上の**全エンドポイント**にアカウント横断で配信される (Stripe 仕様)。マイクロサービス連発でこの特性が顕在化 |
| 設計の水平展開漏れ | 過去 fix_001 (raw body) も bousai からの水平展開だった。webhook 検証パターンが複数サービスで共有されており、本 ② 問題も他サービスに横展開している可能性が高い |

## 5. 仮説と検証

| 仮説 | 検証方法 | 結果 |
|---|---|---|
| event type / kind フィルタが null を返し 400 になる | `stripe-provider.ts:65,68` を Read | ✅ 確認。両分岐とも `return null` |
| `webhook.ts` には 200 ack の正しいパスが存在するが到達不能 | `webhook.ts:54-55` を Read | ✅ 確認。`{handled:false}` パスは provider が先に null を返すため StripeProvider 経由では dead |
| interface の戻り型に第 3 状態がない | `payment-provider.ts:12-29` を Read | ✅ 確認。`WebhookEvent | null` のみ |
| naze-bako 自身の決済 (kind 付き) は正常 | release スモーク green + コード経路 | ✅ kind 付きは `:74-80` で WebhookEvent を返し正常処理 |

## 6. 更新履歴
| 日付 | 変更 | 実行者 |
|---|---|---|
| 2026-06-12 | 初版 | /flow:fix |
