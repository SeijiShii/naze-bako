# クレーム判定レポート

**claim id**: C20260612-001
**判定日**: 2026-06-12
**判定者**: Claude (claude-fable-5) + seiji
**判定**: バグ (fix)

## 1. 三項照合

### 1.1 期待 (Expected)
webhook 秘密鍵が正しければ Stripe の正規配信は 400 にならない。400 は「署名不正」の場合に限定されるはず。

### 1.2 既存仕様 (Spec)
- `001_billing_SPEC.md` §4 E-01: 「**webhook 署名不正** | 400 | (透過) | warn」 — **400 は署名不正に予約**されており、「自サービスに無関係なイベント」を 400 にする仕様記述は存在しない
- `001_billing_SPEC.md` §1: `handleWebhook` は「署名検証 → event 種別ごとに処理」— 種別フィルタは署名検証の**後段**の関心事
- 実装側の設計意図も同様: `src/services/billing/webhook.ts:54-55` に「未知 kind は無視」→ `{ handled:false }` (= 200 応答) の正常系パスが存在する（が、後述の通り到達不能）

### 1.3 現実 (Actual)
- `src/services/billing/stripe-provider.ts:50-81` `verifyWebhook` が **4 つの異質なケースをすべて `null` に畳み込んでいる**:
  1. 署名ヘッダ/secret 欠落 (`:54`)
  2. 署名検証失敗 (`:62-64`)
  3. `event.type !== "checkout.session.completed"` (`:65`) ← 無関係イベント
  4. `metadata.kind` が `ai_credit`/`pdf` でない (`:68`) ← **他サービスの Checkout**
- `src/services/billing/webhook.ts:23-24` が `null` を一律 `WebhookSignatureError` として throw → `api/webhooks/stripe.ts:44-45` が 400 `{"error":"invalid signature"}` を返す
- 添付イベントはケース 4 に該当: prayer-list の Checkout (`metadata={ownerId}`、`kind` なし) が同一 Stripe アカウント (QUADii) のアカウント横断配信で naze-bako エンドポイントに届き、**署名が正しくても** 400 になる
- `webhook.ts:54-55` の「未知 kind は無視 (200)」パスは、provider 側 (`stripe-provider.ts:65-68`) が先に `null` に落とすため **StripeProvider 経由では到達不能** (dead path)

### 1.4 照合結果
期待 = SPEC 記載 (400 は署名不正のみ、E-01) ≠ 現実 (署名 valid な無関係イベントも 400) → **バグ**。
「署名検証」と「イベントの関連性フィルタ」という別の関心事が `verifyWebhook` の `null` 戻り値 1 つに混線していることが直接原因。

## 2. 判定根拠

SPEC E-01 は 400 を「署名不正」に明確に限定しており、ユーザー期待は SPEC と完全に一致する。一方実装は、署名が正しい「無関係イベント」（他サービスの Checkout・対象外 event type）まで署名不正と同じ 400 に落としており、SPEC からの乖離が `file:line` 単位で特定できる。さらに `webhook.ts` には「未知 kind は無視して 200」という正しい設計意図のコードが既に存在するのに provider 側のフィルタ位置の誤りで到達不能になっている = 仕様が曖昧なのではなく実装の構造誤りである。よって仕様検討漏れ (revise) ではなくバグ (fix) と判定する。

なお Stripe は配信失敗をリトライし続け、失敗率の高いエンドポイントを自動無効化し得るため、放置すると **naze-bako 自身の実決済の付与が止まる**二次被害（課金事故）に発展する。同一アカウントでサービスを増やす方針 (QUADii マイクロサービス連発) のため発生頻度は今後増加する。severity=high。

## 3. 推奨分岐先

- **コマンド**: `/flow:fix`
- **引数**: `_shared/billing C20260612-001 --severity=high --from-claim=C20260612-001`
- **severity**: high — 実決済の機能不全には未到達だが、エンドポイント自動無効化 → 課金付与停止に直結する時限性
- **優先度**: high（000_CLAIM_REPORT §2.4 から継承）
- **修正方向の示唆** (fix 側で精査):
  - `verifyWebhook` の戻り値を「署名不正」と「無関係イベント (ack すべき)」に分離する（例: `null` = 署名不正 / `{ type:'irrelevant' }` = 200 ack、あるいは throw と戻り値の使い分け）
  - 無関係イベント (event type 不一致 / `kind` なし / 他サービスの Checkout) は **200 で ack** し Stripe のリトライ・失敗率カウントから外す
  - 回帰テスト: 「署名 valid + `metadata.kind` なし (他サービスイベント)」→ 200 / 「署名 invalid」→ 400 の両方を固定
  - 余裕があれば Stripe ダッシュボード側のイベント種別フィルタ (checkout.session.completed のみ購読) も運用緩和として記録（コード修正の代替にはしない — kind なし checkout は依然届く）

## 4. 却下時の対応 (Won't Fix の場合のみ)

(該当なし)

## 5. 判定保留時の論点 (保留の場合のみ)

(該当なし)

## 6. 関連

- クレーム原文: `./000_CLAIM_REPORT.md`
- 過去類似 fix: `../fix_001_20260607_webhook-rawbody-shouldaddhelpers/001_ROOT_CAUSE.md` (同症状・別原因。raw body 喪失は修正済みで、本件はその修正後も残る第 2 の 400 経路)
- 分岐先サブフォルダ: `../fix_C20260612-001_20260612_webhook-irrelevant-event-400/` (Step 6 で作成)
