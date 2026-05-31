# D20260530_009 — /flow:release（P4.7 Release gate）

**状態**: デプロイ完了（ドメイン naze-bako.givers.work + Stripe live 配置 + 2回目本番デプロイ + スモーク全 green。残=実機目視 + Stripe活性化 + promote = Class C・外部）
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

## 特商法 販売者情報の確定（Class C FILL、2026-05-30 追補）
- 開示レベル: ユーザー選択=「氏名+メール表示、所在地・電話は請求時開示」（個人事業者、特商法上許容）
- 実値: 販売事業者=四伊清司 / 連絡先=quadii.shii@gmail.com（本人提供 = Class C）
- `src/features/legal/content.ts` TOKUSHOHO body 実値化 + `needsOperatorInfo` true→false。test を実値検証へ追従
- 検証: typecheck 0 / legal 10 green / full unit 170 green。commit 079b837
- 論点-003 resolved。SCENARIO §5 残作業 3 を closed、未デプロイ 20→21 commits に更新

- id: D20260530-030
  question: 特商法 販売者情報の開示レベルと実値
  chosen: 氏名(四伊清司)+連絡先メール表示、所在地・電話は「請求時開示」方式。content.ts 実値化 + needsOperatorInfo false
  chosen_type: explicit-choice
  context: auto-pick-policy §1.5.5 Class C 本人入力。個人事業者の特商法許容方式で自宅住所非公開

## 残（Class C/B、人間必須・変更なし）
- ① Clerk dashboard で session token に email クレーム付与（linkVerify が isVerified=true 要求、Class C browser）
- ② 再デプロイ（21 commits 未デプロイ、Class B 明示確認）
- ③ 実機マルチデバイス引き継ぎ/連携解除目視
- Stripe 本番設定=今回パス

## 2026-05-31 続行（ドメイン + Stripe live + 2回目デプロイ）

**状態更新**: 進行中 → デプロイ完了（残=実機目視 + Stripe活性化 + promote）

### 依存順序の是正（CF-20260531-001）
- ユーザー [flow]「ドメイン設定も終わっていない / 依存関係が整理されていない」を受け、Stripe webhook FILL 着手を中断。release.md §1.2 に「webhook-bound secret は §3.2 canonical ドメイン依存」callout + 依存グラフを追加（flow-suite commit eb52b6a）。canonical 順=ドメイン→URL-bound設定→デプロイ→promote で再整理。

### ① ドメイン設定（§3.2、完了）
- ドメイン: `naze-bako.givers.work`（apex givers.work=ConoHa NS）。`vercel domains add` 成功。
- DNS: ConoHa に CNAME `naze-bako` → `cname.vercel-dns.com.`（A でなく CNAME = CF-20260528-028）。権威NS反映 + 公開リゾルバ解決 + Vercel SSL 発行 → `https://naze-bako.givers.work` HTTP 200。

### ② Stripe live FILL（Class C、完了・活性化待ち）
- `.env.production.local` に `STRIPE_SECRET_KEY=sk_live_*`（len107）+ `STRIPE_WEBHOOK_SECRET=whsec_*`（len38）配置（webhook=canonical URL、event=checkout.session.completed）。junk placeholder 除去済。
- ⚠️ Stripe 本番アカウント未活性（数日中見込み）= 課金パス本番 500。活性化で点灯・再デプロイ不要（live キー同一）。

### ④ prod env 同期 + デプロイ（Class B、完了）
- `bash scripts/sync-env.sh .env.production.local production` → 11 keys 同期（Stripe×2 + HUB_SERVICE_INFO_SECRET 追加）。
- `ENV_FILE=.env.production.local bash scripts/deploy-prod.sh` → `--prebuilt --prod`、readyState READY、dpl_6qjJj29yu7cjFQn9o42zihNVSynU、aliased naze-bako.vercel.app + naze-bako.givers.work。

### ⑤ スモーク（全 green）
- frontend（givers.work + vercel）200 / 認証ゲート 401 / **O22 ゲスト→authed /api/questions 200** / O48 service-info（no-auth 401・HUB secret 200+metrics JSON）/ billing /api/checkout 500（Stripe未活性=想定内）。

- id: D20260530-031
  question: 依存順序（ドメイン未確定で Stripe webhook 着手）
  chosen: 中断し §3.2 ドメイン確定を先行。flow-suite release.md に依存グラフ callout 追加（CF-20260531-001、commit eb52b6a）
  chosen_type: self-learning
  context: seiji [flow]「ドメイン設定も終わっていない / 依存関係が整理されていない」

- id: D20260530-032
  question: Stripe 本番アカウント未活性のままデプロイするか
  chosen: live キー配置 + 同期 + デプロイ（できるところまで進む）。活性化で課金点灯・再デプロイ不要
  chosen_type: explicit-choice
  context: seiji「本番アカウントまだ有効でないが数日中に有効化見込み、その前提で進む」

- id: D20260530-033
  question: 2回目本番デプロイ（Class B）
  chosen: agent 実行で sync-env + deploy-prod.sh（masked、CF-018）。~40 commits 反映、スモーク全 green
  chosen_type: explicit-choice
  context: ユーザー承認「できるところまで進む」

## 2026-05-31 追補: Clerk 本番ドメイン DNS 完了 + canonical 制約の判明
- Clerk production instance の DNS 5 CNAME（accounts/clerk/clk._domainkey/clk2._domainkey/clkmail → *.clerk.services）を ConoHa に追加（ユーザー実施）。権威 NS で 5 件正値確認（末尾ドット OK）。
- `clerk.naze-bako.givers.work`（Frontend API）= HTTP 200・SSL Valid → Clerk verify 完了。
- **制約（重要）**: 本番 Clerk キーは `naze-bako.givers.work` に固定。`naze-bako.vercel.app` では Origin 不一致で 400（`Production Keys are only allowed for domain naze-bako.givers.work`）。サインイン/連携の実機確認は **canonical ドメイン `https://naze-bako.givers.work`** で行う。ゲスト（自前トークン）は全ドメインで動作。
- 推奨: Vercel Settings→Domains で givers.work を Primary 化 + `.vercel.app`→givers.work リダイレクト（壊れた入口を塞ぐ）。

- id: D20260530-035
  question: Clerk 本番 401/400（naze-bako.vercel.app でサインイン不能）
  chosen: DNS は正常（5件 verify済）。原因は .vercel.app アクセス（本番キーは givers.work 固定）。canonical ドメインで実機確認するよう案内 + .vercel.app リダイレクト推奨
  chosen_type: auto-recommended
  context: Clerk 400 "Production Keys are only allowed for domain naze-bako.givers.work"。Frontend API clerk.naze-bako.givers.work=200

## 2026-05-31 追補2: Clerk 本番 Google 連携が client_id 空で失敗（CF-20260531-002）
- 症状: `https://naze-bako.givers.work` で Google 連携 → `accounts.google.com/.../error` で `invalid_request / Missing required parameter: client_id`（URL に `&client_id&` = 空）。
- 真因: **Clerk production instance に Google のカスタム OAuth 認証情報が未設定**。dev instance は Clerk 共有 OAuth で代行されるが production は不可（自前の Google OAuth client が必要）。アカウント固有でなく全アカウント失敗。
- 是正（人間 browser）: Google Cloud Console で OAuth consent screen を External+本番公開 → OAuth client ID 作成（redirect URI = `https://clerk.naze-bako.givers.work/v1/oauth_callback`）→ Clerk 本番 Social Connections の Google で Use custom credentials に Client ID/Secret 設定。
- flow 反映: release.md §3.1 に CF-20260531-002 として追加（flow-suite commit 89d8bba）。
- 代替: OAuth を避け Clerk の Email コード（パスワードレス）を有効化すれば、どの Gmail でもメール認証で連携可（Google Cloud Console 不要）。

## 2026-05-31 追補3: 本番 hotfix — resolveUser 並行 lazy-create race (500)
- 症状: Google サインイン直後、`/api/quota`・`/api/questions` が同時 500（ゲストは 200）。500 ボディ = `Failed query: insert into users ... clerk_user_id=guest_... is_verified=false`。
- 真因: `resolveUser` が SELECT→INSERT の素朴な get-or-create。SPA がロード時に複数 API を**並列**で投げ、未作成 subject を同時 INSERT → `users.clerk_user_id` unique 違反で 500。スモークが逐次だったため未検出。account-linking でゲスト行が Clerk id へ改名された後、残存ゲストトークンで再発。**課金は無関係**（/api/quota は残枠の読み取りのみ、Stripe 不在）。
- 修正: `resolveUser` を race-safe 化（`onConflictDoNothing({target: users.clerkUserId})` + 0 行時に再 SELECT で同一行へ収束）。回帰テスト U-RACE（並行5件→同一行）追加。commit 7776fe5、full 178 green。
- デプロイ: 7776fe5 を本番へ（dpl_AwPzuph4bLTCDYSck3hzfYi2PQSS、READY）。本番スモークで再現シナリオ（新規ゲスト+並列5）が全 200 を確認。

- id: D20260530-036
  question: 本番 verified ユーザー 500 の真因と修正
  chosen: resolveUser の並行 lazy-create race（unique 違反）と特定 → onConflictDoNothing + 再SELECT で冪等化、U-RACE テスト追加、本番デプロイ + 再現スモークで検証
  chosen_type: explicit-choice
  context: 500 レスポンスボディの実エラーで特定（推測せず）。Class A バグ修正 + Class B デプロイ（ユーザー承認）
