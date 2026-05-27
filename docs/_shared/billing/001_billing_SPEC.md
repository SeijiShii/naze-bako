# _shared/billing 仕様書（課金基盤・一律 ¥100・横断）

> **役割**: Stripe 単発決済(Checkout)で **AI 調査買い切り(¥100/10回・無期限)・PDF 書き出し(¥100)・投げ銭(¥100)** を提供。webhook 署名検証 + 冪等処理、無料枠/クレジット残管理(消費順: 無料枠 → 買い切り)、価格透明性(O43)を担う。サブスクなし(全単発)。
> **タグ**: `cross-cutting`, `auth-required`(枠は userId 紐付け、投げ銭は匿名可), `stateful`(purchase 状態)
> **最終更新**: 2026-05-27
> **入力アーティファクト**: `../../concept.md`(§1.1/§1.2 収益 / §3.1 SEC-004 / §4.6 / §5(credit/pdf_purchase/donation/ai_usage) / §9.4 特商法), `../db/001_db_SPEC.md`, `../auth/001_auth_SPEC.md`, `./README.md`

---

## 1. 提供インターフェース

> 可逆性(O35): Stripe を `PaymentProvider` interface に隠蔽。`StripeProvider` を最終 Phase で inject。webhook 署名検証も interface 経由でテスト可能に。

| 提供物 | シグネチャ(例示) | 期待動作 |
|---|---|---|
| `createCheckout(input)` | `{ userId?, kind:'ai_credit'\|'pdf'\|'donation' } → { checkoutUrl, sessionId }` | 一律 ¥100 の Checkout セッション作成。kind で商品/メタデータ切替。投げ銭は userId 任意(ゲスト可) |
| `handleWebhook(rawBody, sig)` | `→ { handled:boolean }` | **署名検証** → event 種別ごとに credit 付与 / pdf_purchase / donation 記録。**stripe_payment_id UNIQUE で冪等**(二重 webhook は no-op) |
| `getQuota(userId)` | `→ { freeRemaining, creditRemaining, periodType }` | 無料枠 + 買い切りクレジット残を返す(UI の残数表示・O43) |
| `consumeForInvestigation(userId)` | `→ { source:'free'\|'credit', remaining } \| throw 402` | **消費順: 無料枠 → 買い切りクレジット**。両方 0 なら 402(買い切り導線) |
| `PRICES`(定数) | `{ AI_CREDIT:100, PDF:100, DONATION:100, AI_CREDIT_COUNT:10 }` | O43 価格透明性の単一情報源(UI が早期表示に使用) |

## 2. 入出力
### 2.1 API（billing が提供、HTTP 公開は各 feature/route）
| メソッド | パス | 入力 | 出力 | 認証 |
|---|---|---|---|---|
| POST | `/api/billing/checkout` | { kind } | { checkoutUrl } | ai_credit/pdf=要 / donation=任意 |
| POST | `/api/billing/webhook` | Stripe event(raw + 署名) | 200 | Stripe 署名(認証不要だが署名必須) |
| GET | `/api/billing/quota` | — | { freeRemaining, creditRemaining } | 要 |

### 2.2 副作用
- 外部: Stripe(Checkout 作成 / webhook 受信)。
- DB: credits / pdf_purchases / donations 追加(冪等)、ai_usage / credits 残更新(消費)。
- レート制限(SEC-004): checkout / webhook / quota に IP+ユーザー単位レート制限。

## 3. データモデル
新規なし。db の `credits`(total=10/remaining/無期限)・`pdf_purchases`・`donations`(user_id nullable)・`ai_usage`(monthly/lifetime, free_used) を読み書き。全 purchase テーブルに `stripe_payment_id` UNIQUE(冪等の要)。

## 4. バリデーション + エラーケース
| ID | 条件 | 状態 | 表示 | ログ |
|---|---|---|---|---|
| E-01 | webhook 署名不正 | 400 | (透過) | warn(本文ログなし) |
| E-02 | 同一 stripe_payment_id 二重 webhook | 冪等 no-op | (ユーザー無影響) | info |
| E-03 | consumeForInvestigation 残 0 | 402 | 「追加回数がありません。100 円で 10 回 追加できます」(O43) | info |
| E-04 | 並行消費(残 1 を 2 リクエスト) | 片方 402 | 同上 | info |
| E-05 | Checkout 作成失敗(Stripe) | 503 | 「いま購入手続きを開始できません。少し待って再度お試しください」 | error |
| E-06 | webhook 遅延で付与前に消費要求 | 402(未付与) | 「反映に少し時間がかかることがあります」 | info |

## 5. 機能固有 NFR + 連携
### 5.1 NFR
| 項目 | 目標 | 根拠 |
|---|---|---|
| 冪等性 | webhook 二重でも残/記録が増えない(UNIQUE + 条件付き INSERT) | 決済整合 |
| 消費の原子性 | 無料枠/クレジット消費は tx + 条件付き UPDATE(超過売りなし) | 残高整合 |
| 価格透明性(O43) | 金額+対価(「100 円で 10 回」)を CTA より前・ファーストビュー内に表示(UI 側、本基盤は PRICES 提供) | charter §2.2 |
| 秘密管理 | STRIPE_SECRET_KEY / WEBHOOK_SECRET は server only(O25)。Live 鍵注意 | SEC |

### 5.2 連携
| 連携先 | 種別 | 内容 |
|---|---|---|
| _shared/db | 参照 | credits/pdf_purchases/donations/ai_usage |
| _shared/auth | 参照 | userId(投げ銭は匿名可)、isVerified で無料枠 period(monthly/lifetime) |
| _shared/ai, investigate | 提供 | consumeForInvestigation / getQuota(無料枠→クレジット消費) |
| export | 提供 | PDF 購入(¥100)→ webhook → pdf_purchase |
| _shared/legal | 連携 | 特商法/返金原則不可の明示(§9.4、論点-003) |
| _shared/ui | 連携 | 課金勧奨 UI が PRICES で O43 早期価格表示 |

## 6. タグ別追加項目
### 6.1 認可（auth-required）
- credit/ai_usage は userId 必須(所有者強制 SEC-001)。投げ銭のみ user_id nullable(ゲスト可・機能アンロックなし)。
- 無料枠 period: isVerified=true → monthly(月 20、リセット) / false → lifetime(論点-002 の N)。

### 6.2 状態遷移（stateful = pdf_purchase）
```mermaid
stateDiagram-v2
  [*] --> paid: Checkout 完了 webhook
  paid --> generated: PDF 生成完了(export feature)
```
- credit は「付与(total=10,remaining=10)→ 消費で remaining 減」。無期限(失効なし)。

## 7. スコープ外
- サブスクリプション/継続課金(全単発・買い切り)。
- 返金処理の自動化(原則返金不可・§9.4。個別対応は手動)。
- 多通貨(¥のみ)。
- 機能アンロック型課金(投げ銭は支援のみ)。

## 8. 未決事項（論点リスト）

### [論点-BILL-001] 匿名の無料枠 lifetime 値（concept §8 論点-002 の実装面）
- **影響範囲**: ai_usage(lifetime), getQuota, consumeForInvestigation, 濫用耐性(O47)
- **詰めるべき問い**: 匿名 lifetime 枠 N(目安 5)。検証済は月 20。買い切りはゲストも可(O46)
- **推奨**: concept 論点-002 推奨に従い N=5 を初期値(実コスト §4.6.2 を見て調整)。買い切り決済を濫用障壁に
- **判断期限**: billing 実装着手時(/flow:tdd)、auth(論点-AUTH-002)と同時
- **担当**: seiji

### [論点-BILL-002] webhook 反映遅延時の UX（即時クレジット反映 vs ポーリング）
- **影響範囲**: createCheckout 後の導線, E-06
- **詰めるべき問い**: Checkout 成功 → webhook 付与までの数秒〜のラグをどう見せるか(成功画面でポーリング / 楽観表示)
- **推奨**: 成功画面で getQuota をポーリング(数回)+「反映に少し時間がかかることがあります」。webhook を正(信頼)、client は表示のみ
- **判断期限**: billing/export 実装時
- **担当**: seiji

### [論点-BILL-003] 特商法表記の整備（concept §8 論点-003）
- **影響範囲**: _shared/legal, §9.4, 有料機能公開可否
- **詰めるべき問い**: 販売者情報の開示方式(請求時開示 or バーチャルオフィス)。有料機能公開の前提条件
- **推奨**: concept 論点-003 推奨(案 A: 特商法表記整備)。**有料機能(ai_credit/pdf)公開前に legal で §9.4 確定**。それまで投げ銭のみ先行も可
- **判断期限**: 有料機能公開前(legal feature と連動)
- **担当**: seiji

## 9. 更新履歴
| 日付 | 変更概要 | 実行者 |
|---|---|---|
| 2026-05-27 | 初版作成(Stripe 単発 3 ストリーム + webhook 冪等 + 消費順 + O43 価格透明性 + 特商法連携) | /flow:feature |
