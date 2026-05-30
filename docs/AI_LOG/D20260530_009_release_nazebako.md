# D20260530_009 — /flow:release（P4.7 Release gate）

**状態**: 進行中（Phase 1 live判定完了 + account-linking Phase 4 keyed 配線実装済、残=Clerk dashboard + 再デプロイ + 実機目視 = Class C/B）
**コマンド**: /flow:release（/flow:auto P4.7 Release gate から dispatch）
**実行日**: 2026-05-30
**decision 範囲**: D20260530-026〜

## Step 0 コンテキスト
- スタック: Vite + React + Vercel Functions / Neon / Clerk / OpenAI(第一)+Anthropic(代替) / Stripe / Upstash
- dev 起動: `bash scripts/dev.sh`。デプロイ: `ENV_FILE=.env.production.local bash scripts/deploy-prod.sh`（Build Output API + esbuild + --prebuilt）
- API 関数 2 個（[...path].ts + webhooks/stripe.ts）= Hobby 12 上限問題なし
- 本番 1782efc 以降 20 commits 未デプロイ

## Phase 1.0 live化判定（SoT② 実 read、ユーザー承認済）
- `vercel env ls production` → 8 vars 設定済（23h 前）。`vercel env pull .env.production.local` の prefix 確認:
  - **CLERK_SECRET_KEY=sk_live_… / VITE_CLERK_PUBLISHABLE_KEY=pk_live_… → Clerk 本番 live 化済**
  - OPENAI=sk-proj-… / DATABASE_URL=postgres… / GUEST_TOKEN_SECRET・SERVICE_INFO_TOKEN=64桁 設定済
  - **STRIPE_SECRET_KEY / STRIPE_WEBHOOK_SECRET は vercel env ls に不在 = 本番未設定**（課金フロー 500、lazy 化で他 EP 非伝播）
- SCENARIO §5 の旧「Clerk dev instance」は stale → §5 reconcile で訂正

## account-linking Phase 4（実 Clerk 配線、Class A コード実装）
- `src/components/auth/clerk-account.tsx`（新規、useClerkAccount）+ main.tsx KeyedRoot/KeylessRoot 分離
- onLink: 連携待ちフラグ + Clerk openSignIn → isSignedIn effect で link API（Authorization=ゲストトークンで ctx=匿名固定 / body.account_token=Clerk JWT、SEC-001/R6）→ 昇格 → reload
- onSignOut/onUnlink: 共有 orchestration（account-actions）に Clerk signOut 注入
- 検証: typecheck 0 / build clean / unit 170 green / keyless E2E パス非干渉。commit 333a843

## Decisions

- id: D20260530-026
  question: live化判定（SoT 順序）
  chosen: ユーザー承認のもと vercel env ls + pull で prefix 確認 → Clerk live化済、Stripe 本番未設定を確定。SCENARIO §5 stale 記述を訂正
  chosen_type: explicit-choice
  context: CF-20260528-011 SoT②。テキスト fallback より実 env 優先

- id: D20260530-027
  question: リリース着手項目（Stripe / account-linking / 特商法）
  chosen: Stripe は今回パス（ユーザー判断）。account-linking Phase 4 keyed 配線を先に実装
  chosen_type: explicit-choice
  context: ユーザー「Stripeはパスで進める」

- id: D20260530-028
  question: account-linking Phase 4 keyed Clerk 配線の実装
  chosen: useClerkAccount モジュール新規 + main.tsx 配線。link は redirect/modal-close 両対応の isSignedIn effect で実行。ゲストトークンで ctx=匿名固定して昇格元を解決（SEC-001）
  chosen_type: auto-recommended
  context: revise_002 004 §4 / 002 PLAN Phase 4 / spec-review R5/R6 準拠。Class A（typecheck/build/unit green）

- id: D20260530-029
  question: 残リリース工程（Class C/B 境界）
  chosen: Clerk dashboard email クレーム付与 + 再デプロイ + 実機マルチデバイス目視 + 特商法は人間必須として handoff。自律 Class-A は keyed 配線まで出し尽くし
  chosen_type: auto-recommended
  context: auto-pick-policy §1.5.5 Class C 本質入力 / Class B 操作 = 唯一の正当な停止境界

## 生成・更新ファイル
- src/components/auth/clerk-account.tsx（新規）
- src/main.tsx（KeyedRoot/KeylessRoot 配線）
- docs/SCENARIO.md（§5 live判定 reconcile）
- docs/AI_LOG/D20260530_009_release_nazebako.md（本ファイル）
- .env.production.local（pull、gitignored、コミットせず）

## 学習・改善
- live判定は SoT② 実 read が text fallback を上書き（SCENARIO「dev instance」は stale で実 env は live）。CF-20260528-011 の有効性を再確認
