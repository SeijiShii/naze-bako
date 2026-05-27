# D20260527_024 — /flow:tdd _shared/billing（連続実装 対象5）

**状態**: 完了
**コマンド**: /flow:tdd（連続実装モード、P2 _shared/billing）
**実行日**: 2026-05-27
**対象**: _shared/billing（cross-cutting, P2）
**decision 範囲**: D20260527-132〜135

## 主要決定サマリ
- PaymentProvider interface(O35) + PRICES(O43 SoT) + quota(消費順 無料枠→クレジット R3)+ webhook(署名検証 + stripe_payment_id 冪等)+ checkout(donation ゲスト可)
- 消費は db の consumeFree/credits.consume（原子・超過売りなし）を orchestrate
- webhook 冪等: credits.grant / pdf_purchases・donations は onConflictDoNothing
- 実 Stripe provider + HTTP handler/rate-limit 配線は release/app-shell。実課金は release B-4
- 58 tests GREEN（累計）

## Decisions
- id: D20260527-132
  command: /flow:tdd
  phase: Step 0.3 / Phase1
  question: 次対象 + prices/provider
  chosen: _shared/billing。PaymentProvider interface + PRICES(O43)。実 Stripe は release。
  chosen_type: auto-recommended
- id: D20260527-133
  command: /flow:tdd
  phase: Phase1(quota)
  question: 消費順・残管理
  chosen: getQuota + consumeForInvestigation(無料枠→クレジット、db 原子操作、402)。R3 契約準拠。
  chosen_type: auto-recommended
  depends_on: [D20260527-117]
- id: D20260527-134
  command: /flow:tdd
  phase: Phase3(webhook)
  question: webhook 冪等
  chosen: 署名検証(provider)→ credit.grant / pdf・donation onConflictDoNothing。二重 webhook 吸収。
  chosen_type: auto-recommended
  depends_on: D20260527-133
- id: D20260527-135
  command: /flow:tdd
  phase: Phase2(checkout)
  question: checkout
  chosen: kind 別金額、donation は userId 任意（ゲスト可）。mock provider テスト。
  chosen_type: auto-recommended
  depends_on: D20260527-132

## 生成・更新ファイル
- src/services/billing/{prices,payment-provider,quota,webhook,checkout}.ts + billing.test.ts
- docs/_shared/billing/101 + 102 + INDEX / docs/INDEX / AI_LOG INDEX

## 学習・改善
- なし。billing は db の原子操作を orchestrate するだけで冪等・超過売りなしを担保、実 Stripe は release という分担。
