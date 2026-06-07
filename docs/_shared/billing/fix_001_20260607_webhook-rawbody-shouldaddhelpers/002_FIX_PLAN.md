# 修正計画: Stripe webhook raw-body 確保

> **入力**: `./000_調査レポート.md`, `./001_ROOT_CAUSE.md`
> **最終更新**: 2026-06-07
> **状態**: 実装完了（GREEN、build-output 検証済み）

---

## 1. 修正対象ファイル

| ファイル | 修正内容 | before | after |
|---|---|---|---|
| `scripts/vercel-fn-config.mjs` | **新規**。`RAW_BODY_ROUTES` + `vcConfigObject(name)` を切り出し（テスト可能化、build-vercel と共有） | （なし） | 生 body 必須ルートは `shouldAddHelpers:false` |
| `scripts/vercel-fn-config.d.mts` | **新規**。上記 `.mjs` の型宣言（tsc / vitest 用） | （なし） | 型あり |
| `scripts/build-vercel.mjs` | `vcConfig` を per-route 化し共有モジュールを使用 | 全関数一律 `shouldAddHelpers:true` | `vcConfig(name)` → `RAW_BODY_ROUTES` で分岐 |
| `api/webhooks/stripe.ts` | helpers 非依存の生 res 化（`res.statusCode`/`setHeader`/`end`）。`readRawBody` を export。無効な `bodyParser:false` 宣言を撤去しコメントで理由明記 | `res.status().json()` + `bodyParser:false` | 生 res + 生 stream 読取 |

## 2. 修正範囲の限定方針
根本原因（ビルダーの一律 `shouldAddHelpers:true`）のみをピンポイント修正。`handleWebhook` / `StripeProvider.verifyWebhook` のロジックは無罪なので触らない。設定ロジックは `vercel-fn-config.mjs` に切り出すことで「ビルダー」と「リグレッションテスト」が同一 SoT を参照する構造にし、再発（一律 true への巻き戻し）をテストで即検知できるようにした。

## 3. 副作用なき確認方法
- 既存テスト維持: 全 28 ファイル 185 tests GREEN（回帰なし）。
- 追加テスト: `vercel-fn-config.test.ts`（4）/ `webhook-rawbody.test.ts`（3）= 003 参照。
- typecheck: `tsc --noEmit` exit 0。
- 実 build 検証: `vite build` → `node scripts/build-vercel.mjs` で
  `.vercel/output/functions/api/webhooks/stripe.func/.vc-config.json` = `shouldAddHelpers:false`、
  catchall = `true` を確認。bundle に生 res（`statusCode`）が含まれることを確認。
- dev 影響なし: dev-api はスタブ provider で webhook 未使用（生 res 化は本番関数のみ）。

## 4. リリース戦略
- 方式: 通常リリース（次回 `vercel deploy --prebuilt --prod`）。**Stripe アカウント切替・活性化の前に必ず本修正をデプロイ**（活性化のブロッカー）。
- 理由: severity=medium（潜在）だが、Stripe 切替の直前作業のため切替前デプロイが必須。
- フィーチャーフラグ: 不要。

## 5. ロールバック方針
- コード revert で戻せる: ✅（3 ファイル + 新規 2 ファイル、`git revert` 可能）。
- DB ロールバック: 無（スキーマ変更なし）。

## 6. 関係者通知
不要（単一メンテナ）。Stripe 切替手順に「切替前に本修正をデプロイ」を組み込む。

## 7. DoD
- [x] 該当バグが再現しない（build-output で `shouldAddHelpers:false` 確認）
- [x] 003 REGRESSION_TEST 全成功
- [x] 既存テスト破壊なし（185 GREEN）
- [x] typecheck OK
- [ ] デプロイ後スモーク（§3.4 #3.6: Dashboard テストイベント 200 + 実課金後 DB 記録 + 登録 URL 一致）= Stripe 切替時に実施

## 8. 更新履歴
| 日付 | 変更 | 実行者 |
|---|---|---|
| 2026-06-07 | 初版 + 実装完了 | /flow:fix |
