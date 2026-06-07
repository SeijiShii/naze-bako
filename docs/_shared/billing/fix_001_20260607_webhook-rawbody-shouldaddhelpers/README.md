# バグ修正: Stripe webhook の生 body 喪失（署名検証が必ず失敗 → 課金 DB 未記録）

- **issue / slug**: webhook-rawbody-shouldaddhelpers
- **重大度**: medium（naze-bako は Stripe 未活性で潜在。活性化で high 相当に顕在化）
- **実施日**: 2026-06-07
- **対象**: ../README.md（_shared/billing）
- **基準 SPEC**: ../001_billing_SPEC.md
- **バグレポート**: bousai-bag-checker CF-20260607-001 と同一構成を naze-bako で確認（custom Build Output ビルダーが `shouldAddHelpers:true` 一律付与 → Vercel ランチャが body 事前消費 → Stripe 署名検証が必ず失敗 → 課金が DB 未記録）。flow に水平展開済みのため naze-bako にも適用。
- **状態**: 実装完了（185 tests GREEN、build-output 検証済み）。デプロイ後スモークは Stripe 切替時に実施。

## ドキュメント
- `000_調査レポート.md`
- `001_ROOT_CAUSE.md`
- `002_FIX_PLAN.md`
- `003_REGRESSION_TEST.md`

## 修正ファイル
- `scripts/vercel-fn-config.mjs`（新規・共有設定）+ `.d.mts`
- `scripts/build-vercel.mjs`（per-route 化）
- `api/webhooks/stripe.ts`（生 res 化、`readRawBody` export）
- `src/services/billing/vercel-fn-config.test.ts` / `webhook-rawbody.test.ts`（新規テスト）

## 関連
- flow SoT: `CF-20260607-001`（release.md §3.1c #7 / §3.4 #3.6）
- 後続: ② service-info に課金メトリクス追加（`/flow:revise`）/ ③ service-hub 追従起票（CF-20260607-002）
