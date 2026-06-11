# _shared/billing ドキュメントインデックス

**最終更新**: 2026-05-27
**生成元**: /flow:concept (初期化)

<!-- auto-generated-start -->

## 機能概要 (短縮、詳細は README.md)
Stripe 単発(AI買い切り/PDF/投げ銭)・クレジット残管理。P2・基盤。

## ファイル一覧（番号順）
| 番号 | ファイル | 種別 | 状態 | 最終更新 | 短い説明 |
|---|---|---|---|---|---|
| 001 | [001_billing_SPEC.md](./001_billing_SPEC.md) | 仕様書 | 設計済 | 2026-05-27 | Stripe 3 ストリーム+webhook 冪等+消費順+O43 価格透明性 |
| 002 | [002_billing_PLAN.md](./002_billing_PLAN.md) | 実装計画 | 設計済 | 2026-05-27 | quota→checkout→webhook→実 Stripe inject の 4 Phase |
| 003 | [003_billing_UNIT_TEST.md](./003_billing_UNIT_TEST.md) | 単体テスト計画 | 設計済 | 2026-05-27 | 実 DB で冪等+超過売りなし 100%、Stripe mock |
| (004 E2E) | — | — | スキップ | — | investigate/export 004 で Stripe スタブ、実課金は /flow:release B-4 |
| 101 | [101_billing_IMPL_REPORT.md](./101_billing_IMPL_REPORT.md) | 実装レポート | 実装完了 | 2026-05-27 | prices/quota/webhook/checkout(実 Stripe は release) |
| 102 | [102_billing_UNIT_TEST_REPORT.md](./102_billing_UNIT_TEST_REPORT.md) | 単体テストレポート | 実装完了 | 2026-05-27 | 8 tests GREEN(mock+pglite)、冪等/超過売りなし |

## サブフォルダ（改修・バグ修正・クレーム判定履歴）
| パス | 種別 | issue/slug | 状態 | 概要 | INDEX |
|---|---|---|---|---|---|
| [revise_001_20260529_payment-ux](./revise_001_20260529_payment-ux/) | 改修 | payment-ux | — | 決済 UX 改修 | — |
| [fix_001_20260607_webhook-rawbody-shouldaddhelpers](./fix_001_20260607_webhook-rawbody-shouldaddhelpers/) | バグ修正 | webhook-rawbody | 実装完了 | Stripe webhook 生 body 喪失（shouldAddHelpers:true 一律）で署名検証必ず失敗→課金 DB 未記録。RAW_BODY_ROUTES で per-route false 化 (CF-20260607-001) | [INDEX](./fix_001_20260607_webhook-rawbody-shouldaddhelpers/INDEX.md) |
| [claim_C20260612-001_20260612_webhook-400-foreign-event](./claim_C20260612-001_20260612_webhook-400-foreign-event/) | クレーム判定 | C20260612-001 | 判定完了 → fix 分岐 | webhook 400 invalid signature (秘密鍵正)。判定=バグ: verifyWebhook が署名不正と無関係イベント (他サービス Checkout) を同一 null に畳み込み 400。severity=high (エンドポイント自動無効化リスク) | [INDEX](./claim_C20260612-001_20260612_webhook-400-foreign-event/INDEX.md) |
| [fix_C20260612-001_20260612_webhook-irrelevant-event-400](./fix_C20260612-001_20260612_webhook-irrelevant-event-400/) | バグ修正 | C20260612-001 | 実装完了 (high, 205/205 green) → secure | 署名 valid な無関係イベント (同一アカウント他サービスの Checkout) を 400 にしていた。verifyWebhook を discriminated union 3 状態に分離 → 署名不正のみ 400 / 無関係は 200 ack。実 StripeProvider 分岐テスト新設 | [INDEX](./fix_C20260612-001_20260612_webhook-irrelevant-event-400/INDEX.md) |

## 関連
- 親 concept: `../concept.md` §1.3.2 _shared/billing 行
- 実装コード: §1.4 参照

## 機能性質タグ
- cross-cutting / auth-required(枠は userId、投げ銭は匿名可) / stateful(pdf_purchase)

<!-- auto-generated-end -->

<!-- user-edit-start -->
(ユーザーが手動で追記したい場合はこの間に書く。自動更新で保護される)
<!-- user-edit-end -->
