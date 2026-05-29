# D20260527_046 — /flow:release（P4.7 Release gate）

**状態**: 進行中（Phase 1 FILL 完了、Phase 3 GitHub remote setup §3.0a へ）
**コマンド**: /flow:release（/flow:auto P4.7 Release gate から dispatch）
**実行日**: 2026-05-27
**decision 範囲**: D20260527-190〜

## Step 0 コンテキスト
- スタック: Vite + React + Vercel Functions / Neon / Clerk / OpenAI(第一)+Anthropic(代替) / Stripe / Upstash(rate-limit) / service-info hub
- dev 起動: `bash scripts/dev.sh`（0.0.0.0 bind 可）
- デプロイ: Vercel（vercel.json）。preview 先行 → prod promote 推奨
- 公開戦略(§4.7): 既存ドメインのサブドメ `nazebako.<domain>`（PaaS 完結、独自ドメイン運用 → §3.2 サブドメ設定対象）
- `.gitignore`: `.env.local` / `.env.*.local` 除外済 ✅

## Phase 1.1 不足検出
- `.env.local` 不在 = **全 var 未設定**。.env.example を SoT に provider グループ化:
  - **Neon**: DATABASE_URL（必須）
  - **Clerk**: CLERK_SECRET_KEY / VITE_CLERK_PUBLISHABLE_KEY
  - **AI**: OPENAI_API_KEY（第一候補）/ ANTHROPIC_API_KEY（代替）/ COST_*（config、default 可）
  - **Stripe**: STRIPE_SECRET_KEY / STRIPE_WEBHOOK_SECRET
  - **Upstash**: UPSTASH_REDIS_REST_URL / UPSTASH_REDIS_REST_TOKEN（rate-limit release provider）
  - **service-info**: SERVICE_INFO_TOKEN（O48、自己発行=生成可）

## Decisions
- id: D20260527-190
  command: /flow:release
  phase: Phase 1 起動 + 不足検出
  chosen: .env.local 全 var 未設定を確認。実キー値は Class C（人間のみ保有）→ test/live モード + 収集の進め方をユーザーに 1 問確認
  chosen_type: explicit-choice
  context: §3.0c 鮮度ゲート（audit/secure）通過後、P4.7 へ合流。CF-009 に従い test モード先行 → 早期 live 化を推奨

## Phase 1 Resume (D20260528 /flow:auto 続き)

- `.env.local` 17:02 作成 (7 keys filled): DATABASE_URL / CLERK_SECRET_KEY / VITE_CLERK_PUBLISHABLE_KEY / OPENAI_API_KEY / STRIPE_SECRET_KEY / STRIPE_WEBHOOK_SECRET / SERVICE_INFO_TOKEN
- 未設定: ANTHROPIC_API_KEY (任意・代替) / COST_* (defaults) / UPSTASH (rate-limit、in-memory fallback あり=src/lib/rate-limit.ts) → 全て deferred 可
- §1.0 live 化判定: `.env.production.local` 不在 + `.vercel/` 不在 + git remote 不在 = **初回 release / test/dev のまま** 確定
- §1.0b 宣言: Vite なので `.env.local` が dev/test 用書込先 (§0.5.3a FW 別 default)。Phase 1 = 便宜 DEV 構築、Phase 3 で本番リリース (live 差し替えは P4.7 動作確認後に B-4 で)
- `.env.local` gitignore 確認済 ✅

## Phase 2 戦略判断

- vite + dev-api = stub auth/AI (no-key) → real-key 検証不可
- `vercel dev` = real key OK だが事前 Vercel link が必要 (循環依存)
- **判断**: P4.4b visual review GREEN + E2E gate green の蓄積から、Phase 2 ローカル real-key smoke は **Phase 3 preview deploy 上の smoke** で代替する (preview = 本物の Vercel Functions + 本物の env var = real-key 検証としては local `vercel dev` 同等以上)。release.md Phase 2 「課金系正常系を含む軽め smoke」は **preview URL 上で実施**して Phase 2 責務を満たす。Class A judgment。

## Decisions (続き)

- id: D20260527-191
  command: /flow:release (resume from /flow:auto)
  phase: Phase 1 完了確認 + Phase 2 戦略判断
  chosen: Phase 1 = 7 keys 設定済で進行可能 (UPSTASH/ANTHROPIC/COST_* deferred、in-memory fallback で safe)。Phase 2 = preview deploy で real-key smoke (vite local + vercel dev は冗長)
  chosen_type: auto-recommended
  context: live 判定 = test/dev confirmed (production env 不在 + Vercel unlink + git remote 不在 = 初回 release)

## Phase 3a §3.0a GitHub remote setup ✅

- repo: `SeijiShii/naze-bako` (private、UI 作成 + rename `nazo-bako`→`naze-bako`)
- push: `flow/secure-20260527` → `origin/main` (HEAD:main syntax で初回 push、ローカル branch 名は保持)
- commit at push: bd380a3 (Phase 1/2 AI_LOG 更新)

- id: D20260527-192
  command: /flow:release
  phase: Phase 3a §3.0a GitHub remote
  chosen: GitHub UI 作成 + URL 貼り戻し + `git remote add` + `git push -u origin HEAD:main` (CF-20260528-023 既定路)
  chosen_type: explicit-choice
  context: gh CLI install は CF-023 で release skill 責務外と判定、UI fallback 既定化
