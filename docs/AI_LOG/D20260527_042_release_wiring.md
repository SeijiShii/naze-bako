# D20260527_042 — 本番バックエンド + フロント認証配線（release 前 no-key ビルド）

**状態**: 完了（no-key build 検証まで。実検証は release のキー FILL 後）
**コマンド**: /flow:release Phase 1.1 で本番配線の欠落を検出 → ユーザー承認のもと no-key で一式ビルド
**実行日**: 2026-05-27
**対象**: 本番 HTTP 層（api/）/ 実プロバイダ / フロント認証 / 決済導線
**decision 範囲**: D20260527-180〜183

## 主要決定サマリ
- /flow:release Phase 1.1 で **本番バックエンド層が未実装**と判明（O35 で release 配線として後回し: api/ Functions / 実 Clerk・OpenAI・Stripe アダプタ / vercel.json / SDK / フロント Clerk）。`.env.local` 未作成
- §4.5.1#0（停止前 no-key 枯渇証明）に照らし、これらの**コード執筆・SDK 導入・build/import 検証は no-key Class-A**。ユーザーが「今 no-key でビルド（推奨）」を選択 → 一式構築
- **共通ルーター方式**: `src/server/route-api.ts` を新設し dev-api[stub] と 本番[Vercel] が共有（認証/AI/決済を注入）= 配線 drift を構造的に防止。dev-api は routeApi 委譲に refactor（重複 switch 除去）
- **実アダプタ**（既存 interface 準拠の薄い wrapper）: OpenAiProvider/ClaudeProvider(store=false/出力上限) / ClerkAuthProvider(verifyToken→subject) / StripeProvider(checkout + webhook 署名)
- **api/**: `[...path].ts`(Clerk 認証解決→routeApi) + `webhooks/stripe.ts`(raw body 署名)。`POST /api/checkout`(ai_credit/pdf/donation) + `GET /api/export/pdf` 追加
- **フロント認証**: api-client(apiFetch が Clerk トークン自動付与、dev は keyless) + main.tsx ガード(VITE_CLERK_PUBLISHABLE_KEY 有無で ClerkProvider/keyless 分岐) + 全 fetch 集約。決済導線(paywall/PDF/寄付)結線 = audit AUDIT-monetization-001(寄付 UI 不在)も解消
- **検証**: typecheck 0 / lint 0 / build OK / unit 122 / 全 8 E2E 33 green（keyless ガード機能・dev-api 回帰なし）/ **esbuild バンドル + node import で O51(ERR_MODULE_NOT_FOUND)罠を no-key 確認** / checkout ルート疎通 / npm audit 0 件
- **release 検証待ち（キー必須・実環境）**: 実 AI/Stripe/Clerk 呼び出しの正しさ / Clerk 匿名セッション起動 UX(O22) / Vercel webhook raw-body 取得 / 実デプロイでの関数起動(O51 実機) / `@` alias の Vercel 解決

## Decisions
- id: D20260527-180
  command: /flow:release→build
  phase: 本番配線判断
  question: release gate で判明した本番バックエンド未実装をどう進めるか
  chosen: 今 no-key でビルド（§4.5.1#0、build 検証のみ・実検証はキー後）。共通ルーター方式で dev/prod 配線を一本化
  chosen_type: explicit-choice
  context: api/ なし / 実アダプタ interface のみ / SDK 未導入 / vercel.json なし。dev-api が契約実証済のため本番は薄いアダプタ。
- id: D20260527-181
  command: build(backend)
  phase: 本番 HTTP 層
  chosen: route-api 共通化 + 実アダプタ4種 + api/2関数 + vercel.json + SDK 導入。O51 バンドル/import 検証
  chosen_type: auto-recommended
  depends_on: D20260527-180
- id: D20260527-182
  command: build(frontend)
  phase: フロント認証
  chosen: apiFetch トークン付与 + main.tsx keyed/keyless ガード + 決済導線。keyless で全 E2E green 維持
  chosen_type: auto-recommended
  depends_on: D20260527-181
- id: D20260527-183
  command: build(monetization)
  phase: 決済導線 + 寄付 UI
  chosen: checkout 結線 + 寄付 CTA 常設（O43 透明）で AUDIT-monetization-001 解消。実 Stripe は release
  chosen_type: auto-recommended
  depends_on: D20260527-182

## 生成・更新ファイル
- src/server/route-api.ts(新) / src/dev-api/server.ts(委譲 refactor)
- src/services/ai/{openai,claude}-provider.ts(新) / src/services/auth/clerk-auth-provider.ts(新) / src/services/billing/stripe-provider.ts(新)
- api/[...path].ts / api/webhooks/stripe.ts(新) / vercel.json(新) / tsconfig.json(api 追加)
- src/lib/api-client.ts(新) / src/main.tsx(Clerk ガード) / src/App.tsx(apiFetch+決済+寄付) / src/features/questions/use-questions.ts(apiFetch) / src/vite-env.d.ts(新)
- package.json(openai/@anthropic-ai/sdk/@clerk/backend/stripe/@vercel/node/@clerk/clerk-react)

## 学習・改善
- 「実 SDK は release 配線」と設計してあっても、**配線コード自体は no-key で書けて build/import 検証できる**（§4.5.1#0）。release gate で「キーが無い＝停止」ではなく、まず deployable な成果物まで no-key で作るのが正。
- 共通ルーター(routeApi)に認証/AI/決済を注入する形にすると、dev(stub)で E2E 実証した配線が本番にそのまま効く（drift ゼロ）。O35 injectable を HTTP 層にも適用。
- O51 罠(serverless ESM の拡張子なし/alias import が実デプロイ関数のみで ERR_MODULE_NOT_FOUND)は、`esbuild --bundle --alias:@=./src` + `node import` で no-key 事前検出できる（実デプロイ前の最良の近似）。
