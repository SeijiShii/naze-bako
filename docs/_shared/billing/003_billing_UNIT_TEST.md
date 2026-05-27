# _shared/billing 単体テスト計画

> **入力**: `./001_billing_SPEC.md`, `./002_billing_PLAN.md`
> **最終更新**: 2026-05-27

---

## 1. テストケース一覧

### 1.1 正常系
| ID | 対象 | 入力 | 期待 |
|---|---|---|---|
| U-N1 | consumeForInvestigation | 無料枠残あり | source=free, free_used++ |
| U-N2 | consumeForInvestigation | 無料枠 0 + credit 残 | source=credit, remaining-- |
| U-N3 | getQuota | verified | periodType=monthly, freeRemaining=20-used |
| U-N4 | getQuota | 匿名 | periodType=lifetime |
| U-N5 | webhook(ai_credit) | 正常 event | credits 付与(total=10,remaining=10) |
| U-N6 | webhook(pdf) | 正常 event | pdf_purchase(status=paid) |
| U-N7 | webhook(donation) | userId なし | donation(user_id=null, amount=100) |
| U-N8 | createCheckout | kind=donation, ゲスト | checkoutUrl(userId 任意) |

### 1.2 異常系
| ID | 対象 | 条件 | 期待 |
|---|---|---|---|
| U-E1 | consumeForInvestigation | 無料0+credit0 | 402(買い切り導線) |
| U-E2 | 並行 consume | 残1を同時2 | 片方成功・片方402(超過売りなし) |
| U-E3 | webhook | 署名不正 | 400(付与なし) |
| U-E4 | webhook 二重 | 同 stripe_payment_id | 2回目 no-op(冪等) |
| U-E5 | createCheckout | Stripe 失敗(mock) | 503 |
| U-E6 | webhook 遅延 | 付与前に consume | 402(未付与) |

### 1.3 境界値
| ID | 対象 | 境界 | 期待 |
|---|---|---|---|
| U-B1 | monthly リセット | 月跨ぎ period_key | free_used リセット相当(新 period 行) |
| U-B2 | credit remaining=1 | 最後の1回 | 0 になり以降402 |
| U-B3 | 投げ銭 複数回 | 同ユーザー2回 | 2 donation 行(複数回可) |

## 2. Mock 方針
| 対象 | 方針 | 理由 |
|---|---|---|
| Stripe | **PaymentProvider interface を mock**(checkout/署名検証) | 実 API/実課金回避(test モードすら CI で叩かない) |
| 署名検証 | mock で有効/無効を制御 | 400 経路の決定性 |
| DB | **実 Postgres**(冪等 UNIQUE・超過売り・tx) | 決済整合は実 DB 必須 |

> 冪等(UNIQUE)・超過売りなし(条件付き UPDATE)・tx は実 Postgres で検証。pure mock 不可。実課金は /flow:release(B-4)。

## 3. カバレッジ目標
| 種別 | 目標 |
|---|---|
| 行 | 80% |
| 分岐 | 70% |
| 冪等性 + 超過売りなし | 100% |

## 4. 既存ユーティリティ依存
- db credits/pdf_purchases/donations/ai_usage repo / withTx / messages catalog / PRICES。

## 5. テスト実行環境
- Vitest + 実 Postgres(ローカル/Neon dev branch)。Stripe は mock。実課金スモークは /flow:release Phase 2。

## 6. 更新履歴
| 日付 | 変更概要 | 実行者 |
|---|---|---|
| 2026-05-27 | 初版作成 | /flow:feature |
