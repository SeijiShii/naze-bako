# なんで?の貯金箱

> **一行で言うと**: ふと浮かんだ「なんでだろう?」をその場で 1 タップ貯めておき、後で自分や AI と一緒に調べて「スッキリ」を記録する、好奇心のための小さなノート。

| 項目 | 内容 |
|---|---|
| ユーザー | 日常で疑問が浮かぶがその場で調べられず忘れてしまう人(学び直したい社会人・知的好奇心の強い人・子の「なんで?」を育てたい親) |
| 解決する課題 | 「なんでだろう?」と思った瞬間に調べられず忘れる。検索しても問いも答えも蓄積されない |
| 提供価値 | 「答え」でなく「問い」を主役にした蓄積。好奇心の軌跡をコレクション化する |
| 現フェーズ | 企画 (concept 初版、MVP 設計前) |
| 最終更新 | 2026-05-27 |

`source_wants: ../wants.md` / `source_idea: I20260526-020 (batch 20260526_001、既存 active から選定)`

---

## 1. プロダクト概要

ふと浮かんだ「なんでだろう?」を 1 タップで貯め、落ち着いたときに自分や AI と一緒に調べて「分かったこと」を一言で残す。検索や AI チャットが「答えを得て終わり」なのに対し、本サービスは**疑問のライフサイクル(浮かぶ→貯める→調べる→腑に落ちる)を管理**し、自分の好奇心の軌跡を残す。AI は調査の補助役であって主役ではなく、回答には必ず「概説であり出典確認を」の注意書きと、自分の言葉での要約導線を添える。

MVP は **1 人で価値が完結する単一ユーザー設計**(自分の好奇心ノートを後から読み返す)。複数ユーザーでの共有・共同編集は想定せず、1〜2 ヶ月・1 人開発で運用開始する。

### 1.1 主要ユースケース
1. **貯める** — 疑問が浮かんだら 1 タップで「?」を投稿(タイトルだけでも可)。ステータスは「未調査」。楽観的 UI で即時反映
2. **あとで調べる** — 一覧から未調査の問いを選び「AI に聞く」or「AIを使わずにまとめる」。AI 回答は**出典/根拠を併記**し「概説です」を明示、自分の言葉で要約する導線を出す。**AI 調査は月 20 回まで無料、超過は ¥100 で 10 回追加(買い切り・無期限)**
3. **スッキリ記録** — 分かったら一言で「分かったこと」を残し「解決済み」に
4. **振り返る** — 月次/年次で「今月の問い」「よく疑問に思うテーマ」を眺める。好奇心の地図ができる
5. **エクスポート** — 溜まった問いと答えを「好奇心ノート PDF」に書き出す(**¥100 の買い切り**)
6. **フィードバックを送る** — 好き嫌い(👍/👎)+ バグ報告ウィジェット(運用品質シグナル、O40)

### 1.2 スコープ
**含むもの (MVP / v1)**:
- 単一ユーザーの問い管理(投稿・ステータス=未調査/解決済み・タグ・一覧)
- ゲスト開始 → クラウド同期/課金時に Clerk 認証(段階的認証、O22)
- AI 調査(外部 AI で平易な解説 + 出典/概説注記 + 自分の言葉での要約導線)
- AI 調査の無料枠(認証済=月 20 回リセット / 匿名=生涯有限枠、O47 濫用耐性)+ **超過 ¥100/10 回の買い切り(無期限クレジット)**
- 好奇心ノート PDF 書き出し(**¥100 買い切り**)
- 月次/年次の振り返り(問い数・テーマ集計)
- フィードバックウィジェット

**含まないもの（明示除外）**:
- 複数ユーザーでの問いの共有・共同編集(本サービスはソロ前提。比較・ランキングも作らない)
- Web 検索 API 連携による出典 URL 自動添付 → **v2 以降**(MVP は LLM 知識ベース回答 + 「出典は自分で確認」明示で誤答リスクを設計緩和)
- 画像/添付ファイル(テキストの問い + 短い答え + 任意の参考リンクのみ)
- 自前 AI モデル/学習(外部 AI API のみ、`store=false` で学習拒否)
- 連続記録ストリーク・無限スクロール・ガチャ等の中毒性誘導(charter §2.2)

### 1.3 ドキュメントフォルダ分割設計

> ここで設計するのは `docs/` 配下のドキュメント置き場であり、実装コード(`src/`)構造ではない。

#### 1.3.1 機能フォルダ（業務ドメイン別）

| フォルダ (docs/ 配下) | 含む機能 | 担当する画面 / API | 依存 | 優先度 | 基盤 |
|---|---|---|---|---|---|
| docs/questions/ | 問いの投稿・編集・一覧・ステータス(未調査/解決済み)・タグ(UC1, UC3) | 問い一覧・投稿/編集フォーム・ステータス更新・問い CRUD API | _shared/db, _shared/auth, _shared/ui | 3 | ✅ |
| docs/investigate/ | AI 調査(平易な解説 + 出典/概説注記 + 自分の言葉での要約)。無料枠/買い切りクレジット消費(UC2、**コア有料ループ**) | 調査画面・AI 回答表示・要約入力・調査 API | questions, _shared/ai, _shared/billing | 4 | ❌ |
| docs/reflection/ | 月次/年次の振り返り・テーマ集計・好奇心の地図(UC4) | 振り返りダッシュボード・集計 API | questions | 4 | ❌ |
| docs/export/ | 好奇心ノート PDF 書き出し(UC5、**¥100 買い切り**) | エクスポート画面・PDF 生成 API・購入導線 | questions, _shared/billing | 4 | ❌ |
| docs/feedback/ | 好き嫌い + バグ報告ウィジェット(UC7, O40) | フィードバックウィジェット・送信 API | _shared/db, _shared/auth | 3 | ❌ |

#### 1.3.2 横断フォルダ（機能をまたぐ技術設計）

| フォルダ (docs/ 配下) | 責務 | 含む設計 | 依存 | 優先度 | 基盤 |
|---|---|---|---|---|---|
| docs/_shared/db/ | DB スキーマ・マイグレーション | Neon(Postgres) テーブル・Drizzle スキーマ・インデックス | (なし) | 1 | ✅ |
| docs/_shared/ui/ | UI 基盤・デザイントークン | shadcn/ui + Tailwind + design-system トークン(O39) | (なし) | 1 | ✅ |
| docs/_shared/auth/ | 認証基盤(ゲスト/段階的認証) | Clerk Anonymous → アカウント連携、データ引き継ぎ(O22) | _shared/db | 2 | ✅ |
| docs/_shared/ai/ | 外部 AI 呼び出し基盤 | AI クライアントラッパ(OpenAI/Claude)、`store=false`、**送信前 PII scrub(O26)**、出典/概説注記付与、コストログ積算(§4.6.2) | _shared/db | 2 | ✅ |
| docs/_shared/billing/ | 課金基盤(一律 ¥100) | Stripe 単発決済、AI 調査買い切りクレジット(無期限)・PDF 買い切り、無料枠/クレジット残管理 | _shared/db | 2 | ✅ |
| docs/_shared/legal/ | 法務書類 | プライバシーポリシー/利用規約/特商法表記(公開前) | (なし) | 2 | ❌ |
| docs/_shared/service-info/ | service-hub 連携(O48) | service-info エンドポイント(アプリ層指標を HUB が pull) | _shared/db | 2 | ❌ |

#### 1.3.3 依存・優先度・基盤の定義
- **依存**: 先に必要とする他フォルダ。循環なし
- **優先度**: topological sort 順(小さいほど先)。P1=依存なし基盤、P2=P1 のみ依存、…
- **基盤**: 他から多く参照されるもの。横断の db/ui/auth/ai/billing を ✅、機能では questions が他機能(investigate/reflection/export)から参照されるため ✅

#### 1.3.4 優先度算出結果(topological sort)
```
P1: _shared/db (基盤), _shared/ui (基盤)
P2: _shared/auth (←db, 基盤), _shared/ai (←db, 基盤), _shared/billing (←db, 基盤), _shared/legal, _shared/service-info (←db)
P3: questions (←db, auth, ui, 基盤), feedback (←db, auth)
P4: investigate (←questions, ai, billing), reflection (←questions), export (←questions, billing)
```
循環依存: なし。

#### 1.3.5 命名規約
- 機能フォルダ: ケバブケース業務名(`questions`, `investigate`, `reflection`, `export`, `feedback`)
- 横断フォルダ: `_shared/<技術領域>/`

### 1.4 実装コードフォルダ構成（たたき台）

> Q10/Q11 で確定した Vite + React + TS / Vercel Functions / Neon / Drizzle に整合。あくまでたたき台。

```
src/
  features/            # 機能単位（§1.3.1 と命名統一）
    questions/
    investigate/
    reflection/
    export/
    feedback/
  components/          # 共通 UI 部品（shadcn/ui ベース）
  hooks/               # 共通フック
  lib/                 # ユーティリティ（日付・集計・PII scrub）
  services/            # Neon/Clerk/AI(OpenAI/Claude)/Stripe クライアントラッパ
  db/                  # Drizzle スキーマ・マイグレーション（_shared/db に対応）
  types/               # 共通型
  routes/              # ルーティング（or pages/）
api/                   # Vercel Functions（CRUD / AI 調査 / PDF 生成 / webhook / service-info）
```

機能名は §1.3 の機能フォルダと意味を揃える。横断 `_shared/*` は `src/db` `src/lib` `src/services` 等に分散実装される(揃わない場合あり)。

## 2. 前提条件・制約
- **業務前提**: 知的好奇心を持つ個人向け。テキスト中心の軽量データ。低頻度〜中頻度利用(数件〜数十件/月)
- **技術制約**: 初期コスト $0、無料枠厳守。charter §0.2 Neon スタック。外部 AI コストは無料枠上限 + 買い切り課金で自己資金化。1〜2 ヶ月・1 人開発
- **体制・予算・納期**: 1 人開発 / 初期 $0 / MVP 1〜2 ヶ月で運用開始

## 3. 非機能要件

| 項目 | 目標値 | 根拠 |
|---|---|---|
| 性能 | 問い投稿は楽観的 UI で即時反映。問い CRUD < 300ms (p95)。AI 調査はローディング表示で数秒許容 | 取りこぼし防止が価値の核。テキスト中心の軽量データ |
| 可用性 | 個人ツール水準(SLA なし)。Vercel/Neon 無料枠の可用性に準拠 | 低〜中頻度利用、ミッションクリティカルでない |
| セキュリティ | 問いは本人限定(認証で保護)。**AI 送信前に PII を scrub(O26、wants 明示)**。外部 AI は `store=false` で学習拒否。フィードバック送信前にも PII scrub(O28/O40)。Neon は RLS 非対応のためアプリ層で全クエリ所有者強制 | 問いの内容は本人のもの。AI へ機微情報を送らない設計境界 |
| 出力品質(AI) | AI 回答は「概説であり出典確認を」を必ず明示、出典/根拠を併記、自分の言葉での要約を促す | ハルシネーション緩和、射幸的な過信を防ぐ(charter §2.2) |
| 運用・監視 | Sentry(エラー)+ 自前コストログ。**AI API コストを請求積算(§4.6.2)**。無料枠超過アラート | 外部 AI コストの可視化が継続判断の鍵。Cookie バナー回避のため GA4 は入れない |
| スケール上限 | 無料枠内(Neon 0.5GB/DB, Vercel Hobby)。超過時は §4.3 代替へ切替判断 | 商用化想定なし、無料枠厳守 |

### 3.1 セキュリティ要件

<!-- auto-generated-start:sec-nfr -->
> L1 設計レビュー(`/flow:secure --phase=design` 2026-05-27、観点 O23-O27)で検出した Critical/High を **要件**として確定。PJ 性質=複数ユーザー(各自 own data の公開サービス)/公開/有償/個人情報あり/AI あり/国内。詳細レポート `docs/SECURITY_REVIEW_20260527.md`、追跡は §8 [論点-006〜009]。

- **[SEC-001 / O23] 所有者分離・認可(High)**: Neon は RLS 非対応のため、**全 DB クエリで `user_id = <認証ユーザー>` を強制する単一の集約レイヤ**(Drizzle のリポジトリ/クエリヘルパ)を設け、各 API が生クエリで所有者条件を書き忘れる経路を作らない。問い・調査記録・課金記録など全 user スコープのテーブルが対象。**認可マトリクス**(エンドポイント × リソース × 許可操作)を questions/investigate/export feature 設計時に明文化。
- **[SEC-002 / O24] 入力検証・出力サニタイズ(High)**: 全 API 入力を **Zod スキーマで一元検証**(title/body/tags/resolution_note/user_summary/AI prompt/feedback payload)。AI 回答・user_summary を Markdown/HTML 表示する場合は **rehype-sanitize 等で必ずサニタイズ**(`dangerouslySetInnerHTML` 禁止)。PDF/CSV エクスポートは **CSV インジェクション対策**(`= + - @` 始まりのセル値をエスケープ)。SQLi は Drizzle のパラメタライズで担保(文字列結合禁止)。MVP は外部 URL fetch なし=SSRF 対象外(v2 検索連携時に再評価)。
- **[SEC-003 / O26] PII ログ漏洩(High・法令必須)**: 個人情報保護法対応。**Sentry `beforeSend` で PII(メール/問い本文/AI prompt・応答)をマスク**し外部監視へ送らない。エラーメッセージに DB 内容を含めない。自前コストログ(§4.6.2)は **トークン数・コストのみ**記録し prompt 本文を残さない。AI 送信前 PII scrub(§3 既定)と二段で担保。
- **[SEC-004 / O27] レート制限・濫用対策(High)**: 公開/認証エンドポイント、特に **AI 調査 API(有料 AI を叩く=コスト爆発の温床)にレート制限**(IP+ユーザー単位、例 Upstash Ratelimit / Vercel Edge)。ログイン不要の投げ銭・フィードバック・service-info にも IP レート制限。匿名の生涯有限枠(論点-002, O47)+ 買い切り決済を濫用の自然な障壁とし、必要に応じ Turnstile 等 bot 対策を追加。コスト超過アラート(§4.6.2)と二重防御。
- **[O25] 秘密情報管理(対応済み・要件として明文化)**: §4.5.3 / §10.7 で `.env*.local` の `.gitignore`・server side のみで AI/Stripe SECRET キー使用・gitleaks 方針を確定済み。**追加要件**: Vite の `VITE_` プレフィックス変数はクライアントバンドルに同梱されるため、SECRET 系を絶対に `VITE_` で公開しない(ビルド成果物 grep で検証)。コード scaffold 時に `.env.example`(ダミー値)を作成。
<!-- auto-generated-end:sec-nfr -->

## 4. 全体アーキテクチャ

```
ユーザー(PWA/ブラウザ)
   │
   ▼
Vercel (Vite+React フロント / Functions API)
   ├─ Clerk (Auth: ゲスト→段階的認証)
   ├─ Neon (Postgres, この PJ 専用 DB) ── Drizzle ORM
   ├─ 外部 AI API (OpenAI gpt-4o-mini / Claude Haiku、store=false、送信前 PII scrub)
   ├─ Stripe (一律 ¥100: AI 買い切り / PDF)
   └─ /api/hub/service-info (service-hub が pull、O48。共通秘密 HUB_SERVICE_INFO_SECRET)
   │
   ▼
Sentry (エラー監視) / 自前コストログ(AI API コスト積算)
```

### 4.1 主要コンポーネント
| 名前 | 責務 | 技術領域 (具体名は例示) |
|---|---|---|
| フロント PWA | 問い管理・調査・振り返り UI | Vite + React + TS + shadcn/ui |
| API | CRUD / AI 調査 / PDF 生成 / webhook / service-info | Vercel Functions |
| DB | 問い・調査記録・AI 利用枠・課金記録 | Neon (Postgres) + Drizzle |
| 認証 | ゲスト→段階的認証 | Clerk |
| AI 調査 | 平易な解説 + 出典/概説注記 + コストログ | 外部 AI API(OpenAI/Claude) |
| 課金 | 一律 ¥100(AI 買い切り/PDF) | Stripe |

### 4.2 技術スタック（方向性）
- フロント: SPA + PWA(例: Vite + React + TypeScript + shadcn/ui + Tailwind)
- バック: サーバーレス関数(例: Vercel Functions、AI 呼び出しを server side に隠蔽し API キー秘匿)
- データ層: マネージド Postgres(例: Neon)+ 型安全 ORM(例: Drizzle)
- インフラ: PaaS 完結(例: Vercel Hobby)
- 外部 AI: 安価な要約/解説向けモデル(例: OpenAI gpt-4o-mini / Claude Haiku、`store=false`)
- 監視・ログ: エラー監視(例: Sentry)+ 自前コストログ(AI API コスト積算)

### 4.3 リソース選定たたき台

> 各 pricing は変動。採用時は最新公式 pricing を必ず確認。

| カテゴリ | 推奨具体名 | 代替候補 | 選定根拠 | 想定単価 (USD/月) |
|---|---|---|---|---|
| フロント FW | Vite + React + TS | Next.js | preferences §2.1(3 PJ、強い選好)、PWA に十分 | $0 ※ 2026-05 時点想定、最新 pricing 要確認 |
| UI | shadcn/ui + Tailwind | MUI | preferences §2.14(3 PJ、強い選好)、軽量・カスタム容易 | $0 ※ 同上 |
| DB | Neon (Postgres) | Supabase Pro / CF D1 | charter §0.2、サービスごと DB 分離、無料 10 DB | $0(Free) ※ 同上 |
| ORM | Drizzle | Prisma | preferences §2.13(2 PJ)、Neon 親和 | $0 ※ 同上 |
| 認証 | Clerk | Supabase Auth / Lucia | charter §0.2、ゲスト/段階的認証(O22)、Free 10k MAU | $0(Free) ※ 同上 |
| ホスティング | Vercel (Hobby) | Cloudflare Pages | preferences §2.5(3 PJ、強い選好)、Functions/Cron 統合 | $0(Hobby) ※ 同上 |
| 外部 AI | OpenAI gpt-4o-mini | Claude Haiku | preferences §2.10、安価($0.001〜/req)・平易な解説・`store=false` | 従量(無料枠 + 買い切りで自己資金化) ※ 同上 |
| 課金 | Stripe | — | 一律 ¥100(AI 買い切り/PDF)、従量手数料のみ | 売上の ~3.6%+固定費 ※ 同上 |
| 監視 | Sentry (Free) | — | preferences §2.6(3 PJ、強い選好)、5k events/月 | $0(Free) ※ 同上 |
| CI/CD | GitHub Actions + Vercel Preview | — | preferences §2.8(3 PJ、強い選好) | $0 ※ 同上 |
| ドメイン | 既存ドメインのサブドメ | 新規取得 | O29 撤退リスク最小、DNS 1 行で完結 | $0(既存) ※ 同上 |

> 同時稼働マイクロサービス数: **連発前提**(charter §0)。サービスごとに Neon DB を完全分離(Supabase 無料 2 プロジェクト制約を回避)。

### 4.4 想定コストサマリ

| 区分 | 月額目安 (USD) | 内訳の例 |
|---|---|---|
| 個人・無料枠(本 PJ) | $0 + 外部 AI 従量 | Neon Free + Vercel Hobby + Clerk Free + Sentry Free + 既存ドメインのサブドメ。外部 AI のみ従量(無料枠 20 回/月 + 買い切りで回収) |

**本プロジェクトのレンジ**: 個人・無料枠。商用化想定なし、**無料枠厳守、上限到達時は §4.3 代替候補に切替判断**。
**収益と AI コストの関係(重要)**: AI 買い切りは ¥100/10 回 = **¥10/調査**(≈ $0.067)。gpt-4o-mini の 1 調査コストは ~$0.001〜0.005 程度の桁感で、**買い切り単価がコストを十分上回る**ため、無料枠超過分は自己資金化できる(§4.6.2 で実コストを積算検証)。PDF は付随的収益。Stripe 手数料(~3.6% + 固定費)控除後の実手取りは小さく、収益目的でなく運用コスト回収。

### 4.5 ローカル開発環境計画

#### 4.5.1 開発スタイル
**選定**: サーバーレス emulation + マネージド DB(ハイブリッド)。
**理由**: §4.3 が Vercel Functions + Neon + Clerk(全てマネージド/エミュレート可)。重いコンテナは不要。外部 AI キーはローカルのみ。

#### 4.5.2 必要サービス（ローカル起動対象）
| サービス | 役割 | ローカル起動方式 | ポート | 永続化 |
|---|---|---|---|---|
| Vite dev server | フロント | `npm run dev` | 5173 | (なし) |
| Vercel dev (Functions) | API(AI 呼び出し含む) | `vercel dev` | 3000 | (なし) |
| Neon dev ブランチ | DB | クラウド dev ブランチ(branch per env) | — | volume(クラウド) |
| Clerk development | 認証 | Clerk dev インスタンス(キー切替) | — | クラウド |
| 外部 AI API | 調査補助 | 実 API(ローカル `.env.local` の AI キー) | — | クラウド |

#### 4.5.3 環境変数・シークレット管理
- `.env.example`(ダミー値、コミット可) / `.env.local`(実値、`.gitignore` 必須)
- シークレット管理: 平文 `.env.local`(個人開発)。pre-commit で gitleaks 推奨(O25)
- **AI キーはリポジトリに含めない**(server side のみで使用、ブラウザ露出禁止)

#### 4.5.4 起動・停止・リセットコマンド
| 操作 | 抽象表現 | 例 |
|---|---|---|
| 起動 | フロント+API起動 | `./scripts/dev.sh`(or `npm run dev` + `vercel dev`) |
| マイグレーション | スキーマ適用 | `npm run db:migrate`(drizzle-kit) |
| リセット | dev DB リセット | `npm run db:reset` |

#### 4.5.5 開発フロー上の留意点
- 初回: `npm install` + `.env.local` 準備(AI キー含む) + Neon dev ブランチ作成
- マイグレーション: drizzle-kit、起動前に手動 or 自動
- スマホ実機確認: Windows/WSL2 のポートフォワード案内(/flow:release 手順)
- ホットリロード: Vite HMR、API は vercel dev
- AI 調査の正常系は実キーで軽く目視確認(/flow:release Phase 2)

#### 4.5.6 CI/CD との関係
- CI で同じ Neon dev ブランチ + モック Clerk + AI 呼び出しはモック/スタブ(コスト/レート対策)
- 本番との差異: 本番は Neon main ブランチ + Clerk production キー + 実 AI キー
- E2E: Playwright、dev server 相手に headless 実行(Class A)。AI 呼び出しはスタブ

### 4.6 コスト・収益追跡と継続判断ループ

#### 4.6.1 PJ 性質別の必要レベル
**本 PJ の該当レベル**: 個人ツール / 無料枠(コスト追跡 + 無料枠超過アラート + 撤退判断は必須)。**ただし外部 AI 従量コストと ¥100 課金があるため、AI コスト積算と売上の任意記録を行う**(BEP/MRR の本格管理は不要)。

#### 4.6.2 コスト集計メカニズム
- 外部 AI 呼び出し(リクエスト数・入力/出力トークン数・プロバイダ・成否)を **1 件ごとに自前ログへ積算**(外部請求は遅延があり無料枠超過手前で気づけないため)
- 単価は `.env` で管理(ハードコード禁止):
  ```
  COST_OPENAI_GPT4O_MINI_PER_1K_INPUT_TOKENS=...
  COST_OPENAI_GPT4O_MINI_PER_1K_OUTPUT_TOKENS=...
  COST_CLAUDE_HAIKU_PER_1K_INPUT_TOKENS=...
  COST_CLAUDE_HAIKU_PER_1K_OUTPUT_TOKENS=...
  ```
- `トークン数 × 単価 = 概算コスト`を日次・ユーザー別に集計。**AI 買い切り単価(¥10/調査)との差で粗利を確認**
- 無料枠 80%/100%/120% でアラート(メール)

#### 4.6.3 追跡するコスト指標
| 指標 | 集計頻度 | 集計元 |
|---|---|---|
| AI API 呼び出しコスト(プロバイダ別) | 日次 | 自前ログ × .env 単価 |
| AI 調査 1 件あたり平均コスト | 日次 | 自前ログ(買い切り単価 ¥10 との比較) |
| Neon コンピュート時間 | 日次 | Neon ダッシュボード |
| Vercel 帯域 / Functions 実行 | 日次 | Vercel ダッシュボード |

#### 4.6.4 収益指標
本 PJ はサブスクなし(全課金が単発/買い切り)のため MRR/ARR/Churn は不要。**累計のみ任意記録**(Stripe ダッシュボード): AI 買い切り購入数 / PDF 購入数。AI 売上が AI コストを上回っているか(粗利)を月次で確認。

#### 4.6.7 継続 / 縮退 / 撤退判断基準
| 判断 | 基準 | 対応 |
|---|---|---|
| 継続 | 無料枠内 + AI コストが買い切り売上 + 無料枠で吸収できる | 通常運用 |
| 縮退 | AI コストが想定超過 | 無料枠回数を下げる / 安価モデルに固定 / 出力トークン上限を下げる |
| 撤退 | 無料枠超過の代替もなく利用も低迷 | §4.7.5 撤退手順 |

#### 4.6.8 判断主体
本人。月次(任意、四半期推奨)でコストログ + 売上を確認。

### 4.7 公開戦略・ドメイン・リバースプロキシ

#### 4.7.1 ドメイン情報
- **既存ドメイン**: あり想定(seiji の既存ドメイン)。本サービス URL = `nazebako.<example.com>`(サブドメ運用)
- 新規ドメイン取得はしない(O29 撤退リスク最小)

#### 4.7.2 公開構成パターン
**採用: (A) PaaS 完結**(Vercel)。リバースプロキシ不要、運用負担ゼロ。
```
ユーザー → DNS(サブドメ CNAME) → Vercel(フロント + Functions) → Neon / Clerk / 外部 AI / Stripe
```

#### 4.7.3 リバースプロキシ設定
なし(PaaS 完結)。

#### 4.7.4 サブドメ命名規約
- `nazebako.<domain>`: 本サービス
- `staging-nazebako.<domain>` or Vercel preview: ステージング

#### 4.7.5 撤退時の手順
1. ユーザーに事前通知(1〜3 ヶ月前、アプリ内 + メール)
2. データエクスポート機能を提供(CSV/JSON + 既存の PDF 書き出しで問い/答えを持ち出し)
3. 課金停止(全て単発/買い切り・継続課金なし。未提供の対価はないため精算不要)
4. DNS サブドメレコード削除(1 行)
5. Vercel プロジェクト停止
6. データバックアップ 6 ヶ月保管(個人情報保護法対応)
7. Neon DB 削除 / registry の `adopted_pj` を retired に(将来)

### 4.8 サービス公開周知 / マーケティング戦略

#### 4.8.1 チャネル使い分け
- ターゲット: 知的好奇心の強い個人・学び直したい社会人(一般層 + 開発者界隈の一部)
- 視覚性: 中(問いのコレクション・好奇心の地図のスクショ)
- **本 PJ の選定**: note(「問いを貯める学び方」記事)+ X(Build in Public、既存活動継続)+ SEO 必須。一般 SNS の新規開設はしない

#### 4.8.2 製品内グロース設計
- シェアしたくなる成果物: 「今月の問い」振り返り / 好奇心ノート PDF。**ただし控えめな導線**(シェアしなくても全機能が使える)
- 招待/競争/ガチャは作らない(charter §2.2、ソロ前提・比較なし)
- アンチパターン回避: 「未調査が溜まってますよ!」の急かし・「知らないと損」式の不安煽りは禁止(未調査は溜まってよい)

#### 4.8.3 SEO / ASO
- 狙うキーワード: 「疑問 メモ アプリ」「なぜ 調べる 記録」「好奇心 ノート」「気になったこと メモ」
- 技術 SEO: OGP/構造化データ、Core Web Vitals 合格、HTTPS(Vercel 自動)
- コンテンツ SEO: 「問いを起点にした学び方」を note で月 1 記事

#### 4.8.4 Build in Public ストーリー軸
- 「AI 駆動開発で週 1 ペースの新サービス公開」の 1 つとして淡々と紹介(控えめフッター)
- 「AI を答え製造機でなく好奇心の伴走役にする」という設計思想を素材化

#### 4.8.5 OGP / Twitter Card
- `og:title`/`og:description`/`og:image`/`twitter:card=summary_large_image` 設定

#### 4.8.7 コンテンツペース
- 最小: 月 1 note 記事 + 週 1 X(無理なく継続)

### 4.9 デザイン方向(Q12.12、UI を持つため)
- **世界観・ムード**: 穏やか・知的・ちょっと遊び心(好奇心をくすぐる。不安や競争を煽らない)
- **主色の方向**: 落ち着いた中に好奇心のアクセント色(例: 生成りベース + 1 色アクセント)。AI が concept から提案、確定は /flow:design
- **タイポ**: 読みやすい中立サンセリフ + 見出しにやわらかさ
- **アイコン&イラスト**: OSS アイコンセット + 自作 SVG(no-key)。「?」「貯金箱」「電球」のモチーフ
- 詳細なデザインシステム生成は Phase 1.5 `/flow:design` が担う(本欄はヒアリングのみ)

## 5. データ設計（高レベル）

### 5.1 主要エンティティ
- **user**(Clerk 連携、ゲスト→アカウント): id, clerk_user_id, is_verified(匿名 vs 検証済、無料枠ロジックに使用), created_at
- **question**(問い): id, user_id, title, body?(任意の補足), status(unexplored=未調査 / resolved=解決済み), tags[], resolution_note(分かったこと一言), created_at, resolved_at
- **investigation**(AI 調査記録): id, question_id, user_id, prompt(scrub 済), ai_provider(gpt-4o-mini/claude-haiku), ai_response, disclaimer_shown(概説/出典注記), user_summary(自分の言葉), input_tokens, output_tokens, cost_estimate, created_at
- **ai_usage**(調査回数枠): user_id, period_type(monthly=検証済 / lifetime=匿名), period_key(例 2026-05 or "lifetime"), free_used(消費した無料回数), updated_at
- **credit**(買い切りクレジット、**無期限**): id, user_id, kind(ai_investigation), total(=10), remaining, stripe_payment_id, created_at(失効日なし)
- **pdf_purchase**(PDF 書き出し購入): id, user_id, stripe_payment_id, status(paid/generated), export_url?, created_at
- **feedback**: id, user_id?, type(reaction/bug), payload(PII scrub 済), context(route/version/UA), created_at

### 5.2 データフロー
```
問い投稿 → question(status=unexplored、楽観的 UI)
AI 調査 → 無料枠チェック(ai_usage: 検証済=月20回 / 匿名=生涯有限) → 残あり: 消費 / 無: credit.remaining を消費 / 両方無: 買い切り導線
        → 送信前 PII scrub → 外部 AI(store=false) → 出典/概説注記付き回答 → user_summary 入力 → investigation 記録 + コストログ積算
スッキリ記録 → question.status=resolved + resolution_note
振り返り → question を月次/年次・タグ別に集計
PDF 書き出し → Stripe Checkout(¥100) → webhook(署名検証) → pdf_purchase → 問い/答えを PDF 生成 → export_url
service-hub → /api/hub/service-info を pull(アプリ層指標、MAU 含む)
```

> 無料枠の消費順: **無料枠 → 買い切りクレジット**。買い切りクレジットは無期限(D20260527-009)。

## 6. 外部連携

| 連携先 | 用途 | 方式 | 認証 |
|---|---|---|---|
| Clerk | 認証(ゲスト/段階的) | SDK + REST | API キー(.env.local) |
| Neon | DB | Drizzle / 接続文字列 | DATABASE_URL |
| 外部 AI(OpenAI/Claude) | 調査補助(平易な解説 + 出典/概説注記) | REST API(server side のみ、`store=false`) | API キー(.env.local、ブラウザ非露出) |
| Stripe | 一律 ¥100(AI 買い切り/PDF) | SDK + Webhook | API キー + Webhook 署名 |
| service-hub | アプリ層指標の提供(O48) | `GET /api/hub/service-info`(HUB が pull、共通秘密) | 契約 SoT=service-hub |

**外部 AI サービス利用: あり**(Q12.5)。
- **用途**: ユーザーの「問い」への平易な解説 + 「概説です、出典は確認を」注記
- **プロバイダ**: OpenAI gpt-4o-mini(第一候補) / Claude Haiku(代替)。安価・要約/解説向き
- **プライバシー方針**: `store=false` 相当で学習拒否。**送信前に PII scrub(O26、wants 明示)**。AI キーは server side のみ
- **オプトアウト**: AI 調査は「AIを使わずにまとめる」と並ぶ任意機能(ON/OFF はユーザー選択)。利用規約・プラポリに AI 送信を明記(O20)
- **フォールバック**: API ダウン/レート超過時は「AIを使わずにまとめる」へ誘導(機能停止でなく代替導線)
- **AI 価値検証観点(Q12.5(7)、差別化根拠)**: ユーザーが直接 AI チャットを叩くのに対し、本サービス経由が優れる根拠 = **(a) その場 1 タップ投稿で疑問の取りこぼしを防ぐ**(チャットを開く摩擦すら無くす)、**(b) 問いの蓄積・状態管理・振り返り**という AI チャットに無い構造、**(c) 出力後処理**(出典/概説注記の強制付与 + 自分の言葉での要約導線で「調べて分かった」体験に変換)。= UI 統合 + 文脈構造 + 出力後処理 で差別化。AI は補助であり主役ではない

**アナリティクス・計測ツール利用: 最小構成**(Q12.6)。Sentry(エラー監視)+ 自前コストログ(§4.6、特に AI API コスト積算)のみ。**GA4 等の行動分析は入れない**(個人ツール、Cookie バナー実装コスト回避、preferences §2.7 と同方針)。トラッキング Cookie 不使用のため consent banner 不要。

## 7. 決定事項ログ

| 日付 | 決定内容 | 根拠 | 影響セクション | decision_id |
|---|---|---|---|---|
| 2026-05-27 | wants 由来の Q1-Q10 を確認採用(名称/ユーザー/課題/UC/規模/NFR/技術=Neon スタック) | wants.md | §1, §2, §3, §4 | [D20260527-002](./AI_LOG/D20260527_001_concept_initial.md#decisions) |
| 2026-05-27 | MVP = 単一ユーザー(自分の好奇心ノート)、複数ユーザー共有は対象外 | wants「最終読者=同一」、1〜2 ヶ月・1 人開発 | §1.2 スコープ | [D20260527-003](./AI_LOG/D20260527_001_concept_initial.md#decisions) |
| 2026-05-27 | 外部 AI を使う(調査補助、gpt-4o-mini/Claude Haiku、store=false、送信前 PII scrub)。差別化=取りこぼし防止 + 蓄積構造 + 出力後処理 | wants §外部 AI、Q12.5(7) | §6, _shared/ai, §3 NFR | [D20260527-004](./AI_LOG/D20260527_001_concept_initial.md#decisions) |
| 2026-05-27 | 収益モデル=一律 ¥100 の 3 ストリーム(AI 調査超過 ¥100/10 回買い切り + PDF ¥100 + 投げ銭 ¥100)、サブスクなし | wants 収益モデル(seiji 編集)、charter §1 PWYW + one-time | §1.1, §1.2, _shared/billing, §4.4, §5, §9 | [D20260527-008](./AI_LOG/D20260527_001_concept_initial.md#decisions) |
| 2026-05-27 | AI 買い切り 10 回クレジットは**無期限**(使い切るまで保持)。無料枠を先に消費 | ユーザー選択(「買い切り」の語義、charter §2.2 "使わないと消える"圧の回避) | _shared/billing, investigate, §5 | [D20260527-009](./AI_LOG/D20260527_001_concept_initial.md#decisions) |
| 2026-05-27 | 無料枠=検証済は月 20 回リセット / 匿名は生涯有限枠(O47 濫用耐性)。買い切りはゲストも可(O46) | wants §外部 AI 課金、O46/O47 | _shared/billing, _shared/auth, investigate | [D20260527-010](./AI_LOG/D20260527_001_concept_initial.md#decisions) |
| 2026-05-27 | アナリティクスは Sentry + 自前コストログのみ(GA4 不採用)。AI コスト積算を重視 | 個人ツール、Cookie バナー回避、AI 従量コスト可視化 | §4.6, §6 | [D20260527-011](./AI_LOG/D20260527_001_concept_initial.md#decisions) |
| 2026-05-27 | Git=GitHub private / trunk-based + protected main / Conventional Commits | preferences §2.8 | §10 | [D20260527-012](./AI_LOG/D20260527_001_concept_initial.md#decisions) |
| 2026-05-27 | 公開=既存ドメインのサブドメ(`nazebako.<domain>`)+ Vercel 完結(PaaS) | O29 撤退リスク最小 | §4.7 | [D20260527-013](./AI_LOG/D20260527_001_concept_initial.md#decisions) |

## 8. 未決事項（論点リスト）

### [論点-001] AI 回答の出典・根拠付与の実装方針(MVP は検索連携なし)
- **影響範囲**: investigate, _shared/ai
- **詰めるべき問い**:
  1. MVP は LLM 知識ベース回答 + 「概説です、出典は自分で確認を」明示で始める(wants 確定)。出典 URL の自動添付(検索 API 連携)は v2。MVP でどこまで「根拠らしさ」を出すか(モデルに参考分野/キーワードを挙げさせる程度に留めるか)
  2. ハルシネーションが疑われる回答へのユーザー報告導線(feedback と統合?)
- **候補案**:
  - 案 A: MVP は「概説 + 確認喚起 + 自分の言葉での要約必須」で割り切る ／ 利点: 軽量・誤答リスクを設計で緩和 ／ 欠点: 出典の自動性が弱い
  - 案 B: モデルに「確認に使えそうな検索語/分野」を併記させる ／ 利点: 自分で調べる足がかり ／ 欠点: それも誤りうる(過信注意)
- **推奨**: 案 A をベースに、案 B の「検索語サジェスト」を低コストで併載。理由: wants の「AI は補助、出典は自分で確認」方針に整合、検索連携 v2 への橋渡し
- **判断期限**: investigate feature 設計時(/flow:feature investigate)
- **担当**: seiji
- **status**: resolved（2026-05-27 audit reconcile）— 案A+B 実装済: `_shared/ai` の disclaimer(概説/出典注記強制)+ 検索語サジェスト + investigate の自分の言葉要約導線(AnswerView)。検索 API 連携は v2。ハルシネ報告は feedback で受付

### [論点-002] 匿名ゲストの「生涯有限枠」の具体値と濫用耐性
- **影響範囲**: _shared/billing, _shared/auth, investigate
- **詰めるべき問い**:
  1. 匿名(未検証)ユーザーの生涯無料 AI 調査回数を何回にするか(例: 累計 5 回)。検証済(Clerk アカウント連携)で月 20 回に昇格
  2. デバイス ID / Clerk Anonymous の使い回しによる濫用をどう抑えるか(O47)。買い切りはゲストも可(O46)だが決済が濫用の自然な障壁になる
- **候補案**:
  - 案 A: 匿名=生涯累計 N 回(小さめ)、検証済=月 20 回。買い切りは匿名/検証済とも可 ／ 利点: 気軽さ(O22)と濫用耐性の両立 ／ 欠点: N の調整が必要
  - 案 B: AI 調査は検証済のみ(匿名は問い投稿/AIを使わずにまとめるまで) ／ 利点: 濫用耐性高 ／ 欠点: 気軽さが下がる
- **推奨**: 案 A。理由: charter §1.1「無料で気軽に触れる」+ O22 ゲスト段階認証に整合。N は実コスト(§4.6.2)を見て feature 設計時に確定(初期値の目安: 累計 5 回)
- **判断期限**: _shared/billing / investigate feature 設計時
- **担当**: seiji
- **status**: resolved（2026-05-27 audit reconcile）— 案A 実装済: `_shared/billing` `FREE_QUOTA`(検証済=月20 / 匿名=lifetime 5)+ 買い切りはゲスト可。N=5 は実コスト確認後に調整余地（env/定数で可変）

### [論点-003] 特商法表記の該当範囲(有償デジタル役務の販売)
- **影響範囲**: _shared/legal, _shared/billing, §9
- **詰めるべき問い**: AI 追加回数(¥100/10 回)と PDF 書き出し(¥100)は**有償の役務/デジタル商品の販売**であり、特商法「通信販売」に該当する(投げ銭は対価なき任意支援で原則非該当)。販売者情報(氏名/住所/連絡先)の開示をどう扱うか(個人事業主の住所開示問題)
- **候補案**:
  - 案 A: 特商法表記を整備(個人事業主は「請求あれば遅滞なく開示」記載で住所省略 or バーチャルオフィス) ／ 利点: 法令順守 ／ 欠点: 個人住所/連絡先の準備が必要
  - 案 B: 有償機能の公開を保留し、当面は無料 + 投げ銭のみで開始 ／ 利点: 特商法整備を後回し ／ 欠点: AI コスト回収の柱を欠く
- **推奨**: 案 A。理由: 収益モデルの核(AI 買い切り)が役務販売のため特商法は必須。有料機能公開前に §9.4 を確定。住所はバーチャルオフィス or 請求時開示で対応
- **判断期限**: 有料機能(AI 買い切り/PDF)公開前
- **担当**: seiji
- **status**: **resolved（2026-05-30、commit 079b837）** — 該当範囲確定 + 特商法ページ・価格/返金原則不可・公開ゲートを `_shared/legal` に実装済。**販売者情報の実値を確定**: 販売事業者=四伊清司 / 連絡先=quadii.shii@gmail.com を表示、所在地・電話は「請求があれば遅滞なく開示」方式（個人事業者・特商法上許容）。`content.ts` の `needsOperatorInfo` false 化、legal 10 + full unit 170 green。有料機能の公開可否は別途 `LEGAL_TOKUSHOHO_READY` + Stripe 本番設定に依存（Stripe は今回パス）

### [論点-004] feedback-hub が未構築
- **影響範囲**: feedback
- **詰めるべき問い**: O40 の中央 feedback-hub がまだ無い。本サービスを最初の連携先にするか、MVP は即時通知(運用チャンネル)のみにするか
- **候補案**:
  - 案 A: MVP は自前 DB + 運用チャンネル通知のみ、hub 連携は hub 構築後 ／ 利点: MVP 軽量 ／ 欠点: 横断トリアージは後回し
  - 案 B: 共有 feedback-hub を別 PJ で先に立ち上げ ／ 利点: 全サービス横断 ／ 欠点: 本 PJ の MVP が遅れる
- **推奨**: 案 A。理由: 1〜2 ヶ月 MVP を優先、hub は別途 /flow:ideate→concept で独立 PJ 化
- **判断期限**: feedback feature 設計時
- **担当**: seiji
- **status**: resolved（2026-05-27 audit reconcile）— 案A 実装済: `feedback` は自前 DB(feedback テーブル)+ 運用チャンネル通知(PII なし要約)。中央 feedback-hub は別 PJ として将来 /flow:ideate→concept で独立化(本 PJ スコープ外と決定)

### [論点-005] service-info エンドポイントのスキーマ
- **影響範囲**: _shared/service-info
- **詰めるべき問い**: service-hub の pull 契約スキーマ(O48)が service-hub 側で確定しているか。確定版に合わせる
- **推奨**: service-hub の concept/SPEC を参照して契約確定後に実装(契約 SoT=service-hub)。MVP では最小(uptime/エラー数/ユーザー数程度)で先行可
- **判断期限**: _shared/service-info 設計時
- **担当**: seiji
- **status**: resolved（2026-05-27 audit reconcile）— MVP 最小 ServiceInfo(status/users/questions/investigations/errors、PII 非含)を実装済。service-hub 側の確定契約スキーマが出たら追従(契約 SoT=service-hub、型 + 契約テストで drift 管理)

### [論点-006] [SEC-001] 所有者分離・認可(Neon RLS 非対応): High

- **status**: `accepted-as-requirement`
- **status 履歴**: 2026-05-27 08:37 open → 2026-05-27 08:37 accepted-as-requirement(/flow:secure design L1、§3.1 NFR に要件化)
- **影響範囲**: §3.1, §5, _shared/db, _shared/auth, questions, investigate, export
- **観点 ID**: O23_authorization_check
- **severity**: High
- **検出根拠**: 複数ユーザーが各自 own data を持つ公開サービスだが、Neon は RLS 非対応。§3 NFR で「アプリ層で全クエリ所有者強制」と方針は明示されるも、生クエリで所有者条件を書き忘れると他人の問い(私的内容)が露出する高リスク
- **dispatch 先**: §3.1 NFR(accepted-as-requirement)。具体の認可マトリクスは feature 設計時(/flow:feature questions/investigate/export)
- **詰めるべき問い**: 全クエリ所有者強制を「リポジトリ層の集約」で担保するか / feature ごとの認可マトリクス粒度
- **推奨**: 案 A 採用(集約レイヤで `user_id` 強制 + feature 設計で認可マトリクス明文化)。Critical/High のため自動採用
- **判断期限**: questions feature 設計着手前
- **L1 レポート**: `./SECURITY_REVIEW_20260527.md#sec-001`
- **実装反映**（2026-05-27 audit reconcile）: `_shared/db` ownedRepo/ownedAggregate(全クエリ user_id 強制)+ features からの db 直接 import を eslint ガードで禁止。実 pglite で他人データ 0 件を検証(8 tests)。**unit 実装完了**

### [論点-007] [SEC-002] 入力検証・出力サニタイズ(XSS/CSV インジェクション): High

- **status**: `accepted-as-requirement`
- **status 履歴**: 2026-05-27 08:37 open → 2026-05-27 08:37 accepted-as-requirement(/flow:secure design L1、§3.1 NFR に要件化)
- **影響範囲**: §3.1, §5, §6, questions, investigate, export, feedback
- **観点 ID**: O24_input_validation
- **severity**: High
- **検出根拠**: 公開 PJ だが concept に入力検証スキーマ・AI 出力サニタイズの明示なし。AI 回答/ユーザー要約を Markdown 表示する際の XSS、PDF/CSV 書き出し時の CSV インジェクションが主リスク。SQLi は Drizzle で緩和、MVP は外部 fetch なしで SSRF 対象外
- **dispatch 先**: §3.1 NFR(accepted-as-requirement)。Zod スキーマ + rehype-sanitize + CSV エスケープを feature 実装時に適用
- **詰めるべき問い**: 入力検証を Zod 一元化するか / Markdown レンダラの sanitize 構成
- **推奨**: 案 A 採用(Zod 一元検証 + rehype-sanitize + CSV エスケープ)。Critical/High のため自動採用
- **判断期限**: questions/investigate feature 設計着手前
- **L1 レポート**: `./SECURITY_REVIEW_20260527.md#sec-002`
- **実装反映**（2026-05-27 audit reconcile）: questions/feedback の入力検証(軽量バリデータ)+ export の CSV インジェクションエスケープ + AI 出力は AnswerView で表示(Markdown sanitize は実レンダリング時)。**unit 実装完了**（rehype-sanitize は実 Markdown 描画導入時に配線）

### [論点-008] [SEC-003] PII ログ漏洩(Sentry beforeSend): High(法令必須)

- **status**: `accepted-as-requirement`
- **status 履歴**: 2026-05-27 08:37 open → 2026-05-27 08:37 accepted-as-requirement(/flow:secure design L1、§3.1 NFR に要件化)
- **影響範囲**: §3.1, §4.6.2, §9.1, §9.2, _shared/ai, feedback
- **観点 ID**: O26_pii_logging(legal_required=true)
- **severity**: High(個人情報保護法・除外不可)
- **検出根拠**: 個人情報扱いの公開 PJ。AI 送信前 PII scrub は §3/§6 で明示されるが、**Sentry 等エラー監視への PII 送信マスク(beforeSend)**と自前コストログの prompt 本文非保持が未確定。委託先(Sentry/AI プロバイダ)への PII 流出は漏洩扱いになり得る
- **dispatch 先**: §3.1 NFR(accepted-as-requirement)。Sentry beforeSend マスク + コストログはトークン/コストのみ記録を _shared/ai 実装時に適用
- **詰めるべき問い**: マスク対象フィールドの定義 / コストログに残す最小情報
- **推奨**: 案 A 採用(beforeSend マスク + ログは非 PII のみ)。法令必須のため自動採用
- **判断期限**: _shared/ai feature 設計着手前
- **L1 レポート**: `./SECURITY_REVIEW_20260527.md#sec-003`
- **実装反映**（2026-05-27 audit reconcile）: `_shared/ai` scrubPII(送信前必須)+ cost ログに prompt 本文非保持 + feedback payload/通知の PII 除去。**unit 実装完了**。**Sentry beforeSend マスクは release で実 Sentry 配線時**（監視 SDK 導入は release 工程）

### [論点-009] [SEC-004] レート制限・濫用対策(AI 調査コスト爆発防止): High

- **status**: `accepted-as-requirement`
- **status 履歴**: 2026-05-27 08:37 open → 2026-05-27 08:37 accepted-as-requirement(/flow:secure design L1、§3.1 NFR に要件化)
- **影響範囲**: §3.1, §4.3, §4.6.2, _shared/ai, _shared/billing, investigate, feedback, _shared/service-info
- **観点 ID**: O27_rate_limit_scope
- **severity**: High
- **検出根拠**: 公開 PJ で具体的なレート制限設計が未確定。特に **有料 AI を叩く調査 API はコスト爆発の温床**。ログイン不要の投げ銭/フィードバック/service-info も乱用面。無料枠(論点-002)はコスト面の障壁だが req レベルのレート制限とは別
- **dispatch 先**: §3.1 NFR(accepted-as-requirement)。IP+ユーザー単位レート制限(例 Upstash/Vercel Edge)+ 必要に応じ Turnstile を _shared/ai/investigate 実装時に適用
- **詰めるべき問い**: レート制限の具体閾値 / bot 対策(Turnstile)を MVP に入れるか
- **推奨**: 案 A 採用(AI/公開エンドポイントにレート制限 + コスト超過アラートと二重防御)。Critical/High のため自動採用
- **判断期限**: _shared/ai / investigate feature 設計着手前
- **L1 レポート**: `./SECURITY_REVIEW_20260527.md#sec-004`
- **実装反映**（2026-05-27 audit reconcile）: 横断 `src/lib/rate-limit.ts`(in-memory)を ai/investigate/feedback で使用 + investigate は getQuota 事前チェックでコスト爆発防止。**unit 実装完了**。**Upstash/Edge アダプタは release で実配線**（同 interface で差し替え）

## 9. 法務・コンプライアンス書類

> 公開 PJ + **有償デジタル役務の販売**(AI 追加回数/PDF)+ 投げ銭 + 外部 AI 送信。§9.1 プライバシーポリシー必須、§9.3 利用規約必須、**§9.4 特定商取引法表記必須**(有償役務販売のため、投げ銭のみの bousai より該当が明確)。

### 9.1 必須書類チェックリスト
| 書類 | 必要性 | 状態 | 配置パス / URL | 備考 |
|---|---|---|---|---|
| プライバシーポリシー | ✅ | 未作成 | `/legal/privacy` | Clerk 経由メール等 + **外部 AI 送信**を扱う公開 PJ で必須。第三者提供(AI プロバイダ)を明示 |
| 利用規約 | ✅ | 未作成 | `/legal/terms` | 公開サービス。AI 機能のデフォルト/データ扱い(O20)、免責(AI 回答は概説)を明記 |
| 特定商取引法に基づく表記 | ✅ | 未作成 | `/legal/specified-commercial-transactions` | **有償役務(AI 追加回数/PDF)販売のため必須**。販売者情報・価格・支払/提供時期・返品条件 |
| Cookie ポリシー | ❌ | — | — | トラッキング Cookie 不使用のため不要 |

### 9.2 対応地域法規
| 法規 | 対象ユーザー有無 | 対応方針 |
|---|---|---|
| 個人情報保護法 (日本) | ✅ | 取得目的明示 / 第三者提供(AI プロバイダ)同意 / 開示請求窓口 / 保管期間 |
| GDPR (EU) | ❌(国内向け) | 当面対象外、海外ユーザー増時に再評価 |

### 9.3 書類作成方針
- 作成手段: テンプレ採用(Termly 等)+ 自前ドラフト。配置: `_shared/legal/` に原稿、公開時 `/legal/*`
- 公開導線: フッタリンク + 会員登録/課金時の同意 + AI 利用の明示。**有料機能の決済前に特商法表記・価格・「無期限の買い切り」「返金原則不可」を明示**
- 改訂時: 第三者提供先(AI プロバイダ)追加 / 取得項目変更で再公開・再同意

### 9.4 特定商取引法(日本国内・有償役務販売)
- **対象**: AI 追加回数(¥100/10 回、無期限の買い切り)、好奇心ノート PDF 書き出し(¥100)。いずれも有償のデジタル役務/商品 → 特商法「通信販売」に該当
- **投げ銭**: ¥100 の投げ銭は対価なき任意支援(機能アンロックなし)で原則特商法非該当だが、運営者情報 + 「支援は任意・追加機能なし・返金原則不可」を明示
- **明示項目(有料機能公開前に整備)**: 販売事業者 / 代表者 / 所在地(個人事業主はバーチャルオフィス or 請求時遅滞なく開示で省略可) / 連絡先 / 販売価格(¥100) / 支払方法(Stripe) / 提供時期(即時) / 返品・キャンセル(デジタル役務の性質上、提供後の返金は原則不可である旨)
- 決済導線の表現で該当性が変わり得るため、公開前に最終確認(§8 論点-003)

## 10. Git リポジトリ・運用

### 10.1 リポジトリ情報
| 項目 | 値 |
|---|---|
| リポジトリ URL | (未作成、GitHub に naze-bako を private で作成予定) |
| 可視性 | private |
| ホスティング | GitHub |
| デフォルトブランチ | main |

### 10.2 ブランチ戦略
- Trunk-based + Protected main(推奨デフォルト)
- protected_branches: `[main]`、auto_branch_prefix: `flow/`

### 10.3 コミット規約
- Conventional Commits。flow コマンドは `docs(flow:<command>): ...`

### 10.5 CI / CD
- `.github/workflows/`: lint/typecheck/test(PR)、Vercel preview deploy、Dependabot

### 10.6 flow コマンド自動コミット方針
```yaml
auto_commit: true
branch_strategy: trunk-based
commit_message_lang: ja
protected_branches: [main]
auto_branch_prefix: "flow/"
```

### 10.7 セキュリティ
- `.env*.local`(特に **AI/Stripe キー**)を `.gitignore`、pre-commit で gitleaks(O25)

## 11. 更新履歴
| 日付 | 変更概要 | 実行者 |
|---|---|---|
| 2026-05-27 | 初版作成(wants.md I20260526-020 由来)。MVP=単一ユーザー、外部 AI 利用、収益=一律 ¥100 の 3 ストリーム(AI 買い切り無期限/PDF/投げ銭) | /flow:concept |
| 2026-05-29 | 課金 UX 整理(revise_001 payment-ux): **投げ銭(donation)を削除**し収益を 2 ストリーム(AI 買い切り/PDF)へ集約 + 残り調査回数の常時表示を追加。§1.1/§1.2/§4/§5 を reconcile。§9 法務論点内の投げ銭言及(特商法非該当の例示)は superseded(donation 廃止により ai_credit/PDF のみが特商法対象) | /flow:revise |
| 2026-05-29 | UX 改善: investigate に **AI 短いまとめドラフトの prefill**(自分の言葉化は維持) + 「自分でメモ」→「AIを使わずにまとめる」(入力 UI 追加・空文字バグ修正)。**「もやもや」状態を廃止**しステータスを 2 状態(未調査/解決済み)へ縮小(「また考える」→「一覧に戻る」純粋戻る、question_status enum から mulling 削除 migration 0002)。§1.1/§1.2/§5 + db ステータス記述を reconcile | /flow:revise + fix(実機指摘) |
