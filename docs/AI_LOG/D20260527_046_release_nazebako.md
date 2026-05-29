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

## Phase 3b §3.0a アカウント整合性 + Vercel project link (D20260529 /flow:auto 続き)

- §1.0 live判定: `.env.production.local` 不在 + `.vercel/` 不在 + git remote=SeijiShii(個人) = **test/dev のまま / 初回 release** 確定
- §3.0a 手順0 mismatch: Vercel=`quadiishii-9506`(quadii) ↔ GitHub owner=`SeijiShii`(個人) = cross-account
- **seiji [flow] 明示方針 (2026-05-29)**: GitHub と Vercel は今後とも別 Gmail、両者を**連携しない** → **(C) CLI デプロイ (git 連携なし) 既定**採用。memory user-microservice-account 更新 + CF-20260529-001 feedback 登録
- `vercel project add naze-bako` → 作成 (quadiishii-9506s-projects)
- `vercel link --yes --project naze-bako` → 既存 project に link 成功 (git import なし=400 回避)。`.vercel/project.json` 生成 (gitignored)
- Class-A release infra commit: b5fc504 (deploy scaffold + favicon + env example + gitignore !.env.*.example)

- id: D20260529-002
  command: /flow:release (resume)
  phase: Phase 3b account + link
  chosen: CLI デプロイ (git 連携なし)。vercel project add + link to existing (git import skip で cross-account 400 回避)
  chosen_type: explicit-choice
  context: seiji [flow] GitHub/Vercel 非連携方針。test/dev のまま → preview deploy で real(test)-key smoke 予定

## Phase 3 deploy 準備 (D20260529 /flow:auto 続き)

- §1.0 live 判定 (SoT 順): ① `.env.production.local` 不在 / ② `vercel env ls`=0 / DEV live-prefix 0 → **test/dev のまま・初回 release** 確定
- Vercel link 済: project=naze-bako (prj_dxb2...) @ quadiishii-9506
- Phase 2 戦略 (D-191 確定済) 踏襲: preview deploy 上で real(test)-key smoke = ローカル real-key smoke の代替。O51 関数起動 + 実 test-key 結合を実 Vercel Functions で検証
- Class A: `scripts/sync-env.sh <env-file> <target>` 汎用版を追加 (preview スコープへ test キー同期用、後方互換で sync-prod-env.sh は据置)
- 次: preview env へ 7 test キー同期 (user 実行) → `vercel deploy` (Class B) → /api スモーク (O51)

- id: D20260529-004
  command: /flow:release (resume)
  phase: Phase 3 preview deploy 準備
  chosen: preview deploy (test キー) を実施。sync-env.sh 汎用版で preview スコープ同期 → vercel deploy → /api 200 検証
  chosen_type: auto-recommended
  context: test/dev 確定、Phase2 戦略=preview smoke。deploy は Class B で user 承認待ち

## Phase 3 deploy 実行 + O51 修正 (D20260529 /flow:auto 続き)

- deploy 先判断: 非 git 連携のため preview env の CLI 非対話投入不可 (all-branches=action_required ループ / branch-scope=git連携必須) → user 承認で **production 直接** (本番一本化モデル)
- env 同期: `sync-env.sh .env.development.local production` で 7 test keys (Stripe placeholder は skip)。VITE_CLERK は publishable 警告のみ
- DB migrate: user 実行 `with-env.sh drizzle-kit migrate` → ✓ applied (Neon 本番にスキーマ)
- 1st deploy (remote build): `/api/questions` 500 **FUNCTION_INVOCATION_FAILED**
  - logs: `ERR_MODULE_NOT_FOUND: Cannot find package '@/db' imported from /var/task/api/[...path].js`
  - 原因 (O51): @vercel/node が TS path alias (@/* → src/*) を runtime で解決しない
- 修正 (Class A): esbuild self-contained bundle + Build Output API
  - `scripts/build-vercel.mjs`: esbuild で各関数を bundle (@/ + node_modules inline) → .vercel/output v3
  - `scripts/deploy-prod.sh`: remote build → `vercel deploy --prebuilt --prod`
  - ローカル import sanity で ERR_MODULE_NOT_FOUND 解消を事前確認
  - commit 5db45df
- 2nd deploy (--prebuilt): **O51 解消確認** — `/api/questions` 500 → **401 正規 JSON**、`/api/reflection` 401、frontend 200
- 公開 URL (alias): https://naze-bako.vercel.app (target=production、test キー)
- **finding (O48 require 観点)**: service-info handler 実装済だが HTTP 未配線 (route-api になく専用関数もない、Clerk 非経由 token 認証のため catchall に載らない) → 本番 `/api/hub/service-info` 404。リリースブロッカーではないが要配線 (flow:auto audit #4 / revise 対象)
- 残: 実機スマホ smoke (login + 実 OpenAI、Stripe 後回し) = user / live 化 (test→live swap) / service-info 配線 / promote

- id: D20260529-005
  command: /flow:release (resume)
  phase: Phase 3 deploy + O51 fix
  chosen: production prebuilt deploy。O51 (@/ alias) を esbuild bundle + Build Output API で修正、/api 401 回復
  chosen_type: explicit-choice
  context: 非git連携で preview不可→production承認。test キー本番一本化、Stripe後回し

## ゲスト認証実装 (O22, CF-20260529-011 PJ 側) — 本番 401 解消

- 発覚: 本番 /api 全 401。診断: 認証 UX (ゲスト/匿名セッション起動 O22) が「release で確定」と先送りされ未実装 (dev stub auth が隠蔽)
- Clerk probe: インスタンスは email+password 必須 → 匿名 Clerk user 作成不可 → Clerk-ticket 方式は fake email 量産で不適
- 採用: 自前署名 guest JWT (HS256, node:crypto, iss=naze-bako-guest, isVerified:false, 1y)
  - src/services/auth/guest-token.ts (mint/verify/peekIssuer) + 12 unit tests
  - resolve-session.ts: issuer で guest/Clerk 振り分け
  - api/[...path].ts: 公開 /api/auth/guest (IP rate-limit 10/min) + resolveSession
  - api-client.ts getOrCreateGuestToken (localStorage 永続) / main.tsx Clerk 無時 fallback
  - GUEST_TOKEN_SECRET 生成 (openssl) → .env.development.local + Vercel production sync
- 検証 (typecheck/lint/build/134 unit) green、commit f049838
- 本番 smoke (CF-011 authed happy-path 必須チェック): mint 200 / GET questions 200(was 401) / POST 201(guest user 行作成) / no-token 401(SEC-001 維持) = **全 pass**
- deploy: naze-bako-36gl07hfn (prebuilt prod、alias naze-bako.vercel.app)
- O22 データ引き継ぎ (guest→Clerk 連携時の移行) は将来 (verified サインイン実装時)

- id: D20260529-006
  command: /flow:release (resume)
  phase: Phase 3 後 — O22 guest auth 実装
  chosen: 自前 guest JWT で匿名セッション。Clerk probe で email+password 必須を確認し Clerk-ticket を回避
  chosen_type: explicit-choice
  context: CF-011 (認証 UX 先送り→401)。本番 happy-path smoke 全 pass でアプリ可用化

## 本番ハッピーパス修正 (effect 順 401 + neon-http tx 500)

- ① 初回 /api 401 再発: ClerkBridge useEffect で tokenGetter 登録 → 子(App)のデータ取得 effect が親登録 effect より先に走り初回トークン無し。修正: enableGuestFallback() をモジュールロード同期化 + apiFetch 内で guest fallback (commit 5dccd70)。ブラウザで /api/auth/guest 200 → /api/questions 200 確認
- ② investigate 500 = "No transactions support in neon-http driver": 消費契約(R3)の withTx が本番 neon-http(tx 非対応)で throw (dev pglite は tx 対応で緑)。AI 呼び出し自体は成功。修正: withTx を neon-http 固有メッセージ検出時のみ逐次実行に degrade、R3 は race-tolerant 設計 (commit 019fb28)
- 本番 smoke: guest mint 200 / question POST 201 / **investigate 200 ok (実 OpenAI レイリー散乱回答 + consume+記録)** = フルハッピーパス green
- 残: ユーザーブラウザ最終確認 / live 化(test→live) / service-info(O48 後回し) / Stripe(後回し) / promote

- id: D20260529-007
  command: /flow:release (resume)
  phase: Phase 3 後 — 本番ハッピーパス修正
  chosen: effect 順 401 を module-load 同期化で解消、neon-http tx 非対応を withTx degrade で解消
  chosen_type: explicit-choice
  context: dev(pglite/stub) 緑・本番のみ露見の 2 ギャップ。実 OpenAI investigate 200 で本番可用
