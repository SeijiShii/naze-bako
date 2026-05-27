# 実装前準備チェックリスト

**最終更新**: 2026-05-27
**集約元**: §4.3 リソース選定 / §6 外部連携 / §9 法務 / §4.5 ローカル開発 / §4.4 コスト / charter / perspectives O22 / O25 / O27
**生成元**: /flow:concept (本 Step) + /flow:secure (補足)

> 開発運用者向け実装前準備チェックリスト。状態列 (`❌ / ✅ / △ / N/A`) は `<!-- user-edit -->` 区間で手動更新可。
> `<!-- auto-generated -->` 区間は concept 実行のたびに最新化される（項目自体は再生成、ステータスはユーザー編集が保護対象）。

<!-- auto-generated-start -->

## 1. 外部 API キー (環境変数 `.env.local`)

| サービス | 環境変数名 | 用途 | 取得 URL | プラン / 無料枠 | 推奨コスト管理 |
|---|---|---|---|---|---|
| OpenAI | `OPENAI_API_KEY` | AI 調査(gpt-4o-mini、第一候補) | platform.openai.com | 従量 | §4.6.2 自前ログ積算、`store=false` |
| Anthropic | `ANTHROPIC_API_KEY` | AI 調査(Claude Haiku、代替) | console.anthropic.com | 従量 | 同上 |
| Stripe | `STRIPE_SECRET_KEY` / `STRIPE_WEBHOOK_SECRET` | 一律 ¥100(AI 買い切り/PDF/投げ銭) | dashboard.stripe.com | 従量手数料 | Webhook 署名検証 |
| Clerk | `CLERK_SECRET_KEY` / `CLERK_PUBLISHABLE_KEY` | 認証(ゲスト/段階的) | clerk.com | Free 10k MAU | — |
| Neon | `DATABASE_URL` | DB 接続 | neon.tech | Free | — |
| Sentry | `SENTRY_DSN` | エラー監視 | sentry.io | Free 5k events/月 | beforeSend で PII マスク |
| Upstash | `UPSTASH_REDIS_REST_URL` / `UPSTASH_REDIS_REST_TOKEN` | レート制限(SEC-004、本番は in-memory→Upstash) | upstash.com | Free 10k cmd/日 | AI 調査 API 濫用防止の release provider |
| service-hub | `SERVICE_INFO_TOKEN` | service-info pull の共有秘密(O48) | (自己発行) | — | `/api/hub/service-info` 認証用 |

> **AI / Stripe キーは server side のみで使用、ブラウザ非露出。`.gitignore` で `.env*.local` 除外必須。**

## 2. BaaS / インフラアカウント (§4.3、charter §0 デフォルト = Neon スタック)

| サービス | 用途 | 取得 URL | プラン | 制限 |
|---|---|---|---|---|
| **Neon** | DB (Postgres、本サービス専用 DB) | neon.tech | Free | 0.5 GB × 10 DB、コンピュート月 191.9h |
| **Vercel** | ホスティング + Functions | vercel.com | Hobby (Free) | 100 GB 帯域、Functions/Cron |
| **Clerk** | Auth プロバイダ | clerk.com | Free | 10,000 MAU |

> 本 PJ は Cloudflare R2 を MVP では使わない(画像/添付なし、テキスト中心)。将来画像対応時に追加。

## 3. ドメイン (公開 PJ、§4.7 連携)

| 項目 | 内容 |
|---|---|
| 既存ドメイン | seiji の既存ドメイン(取得済み想定) |
| 本サービスの URL | `nazebako.<example.com>` (サブドメ) |
| DNS 設定 | CNAME or A レコード追加(Vercel の指示に従う) |
| 撤退時 | DNS レコード 1 行削除で完結(O29) |
| 検証段階 | `<project>.vercel.app` で開始可 |

## 4. 認証プロバイダ設定 (perspectives O22)

| 項目 | 取得方法 | 必要性 | 備考 |
|---|---|---|---|
| Clerk App 作成 | clerk.com → New Application | charter §0 デフォルト Auth | Publishable / Secret Key を .env.local に |
| Anonymous (ゲスト) sign-in | Clerk: Anonymous を有効化 | 気軽さ(O22)で推奨 | 起動 → 即・問い投稿 |
| Google OAuth Client | console.cloud.google.com → Credentials | アカウント連携(課金/同期時) | Clerk Social Provider に登録 |

## 5. 決済プロバイダ設定 (有償役務販売、charter §1)

| 項目 | 取得方法 | 必要性 | 備考 |
|---|---|---|---|
| Stripe アカウント本人確認 | dashboard.stripe.com → アカウント設定 | 国内有償時必須 | 個人事業主登記が必要な場合あり |
| Stripe API キー (test / live) | dashboard.stripe.com/apikeys | 同上 | live は本番デプロイ後 |
| Webhook エンドポイント登録 | dashboard.stripe.com/webhooks | 買い切り/PDF/投げ銭で必須 | 署名検証鍵を `.env.local` に |
| 商品/価格 (¥100) 登録 | Stripe Products | AI 買い切り/PDF/投げ銭の 3 種 | 一律 ¥100 |

## 6. 法務書類準備 (§9 / charter §3)

| 書類 | 必要性 | 配置 URL | 作成方法 |
|---|---|---|---|
| プライバシーポリシー | 必須(個人情報 + 外部 AI 送信) | `/legal/privacy` | テンプレ + 第三者提供(AI プロバイダ)明示 |
| 利用規約 | 必須 | `/legal/terms` | AI 機能のデータ扱い(O20) + 免責(概説) |
| 特定商取引法表記 | **必須(有償役務販売)** | `/legal/specified-commercial-transactions` | 販売者情報 / 価格 / 提供時期 / 返金原則不可 |

## 7. 監視・アナリティクス (perspectives O01 / O02)

| サービス | 用途 | 取得 URL | プラン |
|---|---|---|---|
| Sentry | エラー監視 | sentry.io | Free (5,000 events/月) |
| (GA4 等) | — | — | **不採用**(個人ツール、Cookie バナー回避) |

## 9. ボット対策 (perspectives O27、公開/AI 調査エンドポイント)

| サービス | 用途 | プラン |
|---|---|---|
| Cloudflare Turnstile | feedback / AI 調査エンドポイントの濫用対策 | Free (1M req/月) |

## 10. ローカル開発環境準備 (§4.5)

| 項目 | コマンド / 手順 |
|---|---|
| Node.js ランタイム | nvm / asdf 等で管理 |
| Vercel CLI | `npm i -g vercel`(`vercel dev` で Functions ローカル実行) |
| `.env.example` 作成 | §1, §4, §5 のキー名をダミー値付きで列挙 |
| `.env.local` 作成 | 実値を入力、`.gitignore` 確認(AI/Stripe キー特に注意) |
| Git pre-commit hook | gitleaks で秘密情報のコミット防止(O25) |

## 11. コスト試算 (§4.4 由来)

- **初期コスト**: $0(無料枠) + 外部 AI 従量
- **AI コスト**: gpt-4o-mini ~$0.001〜0.005/調査。買い切り ¥10/調査(≈$0.067)で十分回収可
- **無料枠超過アラート設定** (perspectives O04): AI 無料枠 + Neon/Vercel で 80%/100%/120%

## 12. 実装着手前 最終チェックリスト

- [ ] §1-§9 の必須項目すべて取得済み (状態列 ✅)
- [ ] `.env.example` 作成、必須キー全定義
- [ ] `.gitignore` に `.env*.local` / `.env` 追加 (perspectives O25)
- [ ] 法務書類ドラフト作成(**特商法表記**含む、有料機能公開前)
- [ ] `~/.claude/flow-data/preferences.md` に採用ベンダー記録
- [ ] `/flow:secure` で L1 設計レビュー実施済 (Critical/High なし)
- [ ] CI に `npm audit` / Dependabot 組み込み

<!-- auto-generated-end -->

<!-- user-edit-start -->

## ユーザー手動メモ (auto-generated で保護)

### 取得状況 (状態列)

| 項目 | 状態 | 取得日 / 備考 |
|---|---|---|
| OPENAI_API_KEY | ❌ | |
| ANTHROPIC_API_KEY | ❌ | |
| Stripe アカウント | ❌ | |
| Clerk プロジェクト | ❌ | |
| Neon プロジェクト | ❌ | |
| Sentry プロジェクト | ❌ | |
| 特商法表記の住所方針 | ❌ | バーチャルオフィス or 請求時開示(論点-003) |

### その他メモ
(ユーザー自由記述)

<!-- user-edit-end -->
