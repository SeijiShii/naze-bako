# D20260527_010 — /flow:feature _shared/billing（連続設計 対象5）

**状態**: 完了
**コマンド**: /flow:feature（連続設計モード、P2 _shared/billing を auto-pick）
**実行日**: 2026-05-27
**対象**: _shared/billing（cross-cutting, P2, 基盤、db 依存=設計済）
**decision 範囲**: D20260527-058〜063

## 主要決定サマリ
- Stripe 単発 ¥100 の 3 ストリーム(ai_credit 10回無期限 / pdf / donation ゲスト可)
- webhook 署名検証 + stripe_payment_id UNIQUE 冪等
- 消費順: 無料枠 → 買い切りクレジット(tx + 条件付き UPDATE で超過売りなし)
- 無料枠 period: verified=monthly20 / 匿名=lifetime(論点-BILL-001)
- O43 価格透明性の SoT = PRICES 定数(UI が早期表示)
- PaymentProvider interface(O35)、実 Stripe は最終 Phase inject、実課金は /flow:release B-4
- 論点-BILL-001(匿名枠 N)/-002(webhook 遅延 UX)/-003(特商法)登録
- 生成: 001/002/003（E2E は investigate/export で Stripe スタブ）

## decision ログ（append-only）

- id: D20260527-058
  question: 連続設計 次対象
  chosen: _shared/billing
  chosen_type: auto-recommended
  context: P2、db 依存解決済。investigate(有料ループ)/export が依存。

- id: D20260527-059
  question: billing タグ
  chosen: [cross-cutting, auth-required(枠 userId), stateful(pdf_purchase)]
  chosen_type: auto-recommended

- id: D20260527-060
  question: SPEC(3 ストリーム/webhook 冪等/消費順/O43)
  chosen: createCheckout/handleWebhook/getQuota/consumeForInvestigation + PRICES。消費順=無料枠→クレジット。
  chosen_type: auto-recommended
  context: concept §1.1/§4.6/§5/§9.4 + SEC-004。匿名枠/特商法は論点へ。
  depends_on: [D20260527-037, D20260527-031]

- id: D20260527-061
  question: PLAN(Phase)
  chosen: quota 消費 → checkout(mock) → webhook 冪等 → 実 Stripe inject+rate-limit の 4 Phase。
  chosen_type: auto-recommended
  depends_on: D20260527-060

- id: D20260527-062
  question: UNIT_TEST
  chosen: PaymentProvider mock + 実 DB(冪等 UNIQUE/超過売りなし/tx)。冪等+超過売りなし 100%。実課金は /flow:release B-4。
  chosen_type: auto-recommended
  depends_on: D20260527-061

- id: D20260527-063
  question: E2E 要否(cross-cutting)
  chosen: スキップ。購入 journey は investigate/export 004 で Stripe スタブ、実課金は /flow:release。
  chosen_type: auto-recommended
  depends_on: D20260527-060

## 生成・更新ファイル
- docs/_shared/billing/001_billing_SPEC.md / 002_billing_PLAN.md / 003_billing_UNIT_TEST.md（新規）
- docs/_shared/billing/INDEX.md / docs/INDEX.md / docs/AI_LOG/INDEX.md（更新）

## 学習・改善
- なし。課金基盤は「webhook 冪等(UNIQUE)+ 消費の原子性(条件付き UPDATE)」を実 DB テストで担保し、実課金は /flow:release に集約する分担を明確化。
