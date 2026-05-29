# D20260529_002 — /flow:revise _shared/billing payment-ux（課金 UX 整理）

**状態**: 設計完了
**コマンド**: /flow:revise（/flow:release 実機確認からの改修要望）
**対象**: _shared/billing / issue=001 payment-ux
**実行日**: 2026-05-29

## 改修要望（本番実機確認）
1. 残り AI 調査回数（無料枠 + 買い切り）が UI で確認できない → GET /api/quota + 常時表示
2. 課金パス煩雑 → 「応援」(donation) 全削除（AI回数買い切り + PDF に集約）

## 主要決定
| id | 判断 | type |
|---|---|---|
| D20260529-008 | Read スコープ = billing 配線 + investigate UI + schema donations（後方互換: donation データ無し） | auto-recommended |
| D20260529-009 | quota 表示は GET /api/quota 追加（後方互換）+ QuotaBadge | auto-recommended |
| D20260529-010 | donation は全レイヤ削除 + donations DROP migration（空・安全） | auto-recommended |
| D20260529-011 | リリース = 一括（小規模・フラグ不要）、ロールバック = code revert + 空テーブル再作成 | auto-recommended |

## 依存
- depends_on: feature billing 初期設計（001_billing_SPEC）/ investigate api（getQuota, consumeForInvestigation R3）

## 生成アーティファクト
- docs/_shared/billing/revise_001_20260529_payment-ux/{README,001_REVISE_SPEC,002_REVISE_PLAN,003_REVISE_UNIT_TEST,004_REVISE_E2E_TEST,005_REVISE_MIGRATION}.md

## Decisions
- id: D20260529-008
  command: /flow:revise
  phase: Step2 Read スコープ
  chosen: billing 配線 + investigate UI + schema donations
  chosen_type: auto-recommended
- id: D20260529-009
  command: /flow:revise
  phase: Step3 残数表示設計
  chosen: GET /api/quota 追加（認証必須、SEC-001 ctx.userId）+ QuotaBadge UI
  chosen_type: auto-recommended
- id: D20260529-010
  command: /flow:revise
  phase: Step3 donation 削除設計
  chosen: prices/型/checkout/webhook/stripe-provider/route-api/schema/UI/messages/concept から除去 + donations DROP migration
  chosen_type: auto-recommended
  context: 本番 donations 空・UI 経由のみで実運用なし → 非互換だが実害なし

## 実装 + デプロイ（同セッション、flow:revise → 実装）
- **状態: 完了**
- 実装: route-api GET /api/quota / App 残数常時表示 / donation 全削除（prices/型/checkout/webhook/stripe-provider/route-api/schema/UI/messages/legal gate コメント/repositories）+ donations DROP migration 0001 + concept reconcile（2 ストリーム）
- tests: route-api.test.ts 4件追加 / billing.test donation 削除 → 138 unit green / typecheck / lint / build green
- commit: 80ea152
- 本番 smoke（prebuilt deploy）: GET /api/quota 200(lifetime freeRemaining:5) / checkout donation 400 / バンドル「応援」0 = 両改修稼働
- 残: donations DROP migration の本番適用（任意クリーンアップ、Class B user 実行）。コードは table 有無非依存

- id: D20260529-012
  command: /flow:revise(impl)
  phase: 実装 + デプロイ
  chosen: 設計どおり実装・138 unit green・prebuilt deploy・smoke 確認
  chosen_type: explicit-choice
