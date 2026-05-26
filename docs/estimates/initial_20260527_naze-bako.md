---
generated_at: 2026-05-27 01:30
generator: /flow:estimate
context: whole
source_input: ../concept.md
interpreted_as:
  feature: null
  phase: rough
  source: autodetect
phase: rough
confidence_band:
  ai_impl: "±300%"
  human_bottleneck: "±50%"
  ai_tokens: "±50%"
nfr_profile:
  scale: low
  throughput: low
  latency: standard
  availability: none
  source: explicit   # concept §3 NFR より
  combined_multiplier: 0.5x   # 0.7(scale) × 0.8(throughput) × 1.0(latency) × 0.9(avail)
calibration:
  pj_internal: none           # docs/AI_LOG/STATS.md なし
  global_metrics: empty        # global-metrics.jsonl 0 行
  applied: default係数 100%    # 実績なし → デフォルト、band は rough デフォルト
summary:
  min:
    total_files: 48
    total_lines: 2200
    human_hours: 9
    ai_tokens_total_k: 600
  standard:
    total_files: 118
    total_lines: 5000
    human_hours: 18
    ai_tokens_total_k: 1300
  full:
    total_files: 236
    total_lines: 10500
    human_hours: 34
    ai_tokens_total_k: 2400
---

# 見積もり: なんで?の貯金箱 (全体・初回 rough)

> **phase=rough** (concept のみ、SPEC 未生成)。AI-impl コード量は **±300%** の広い band。Phase 2 で最初の 1 feature 完了後に `/flow:estimate` 2 回目で refined に再校正される (SCENARIO §3 標準)。
> **金額換算は利用側に委ねる** (コード量 × AI コーディングレート、トークン × モデル単価)。

## サマリ表

| スコープ | ファイル数 | コード行数 (logic+test) | 人間時間 | AI 推論トークン (設計+実装) |
|---|---|---|---|---|
| Minimum | ~48 | ~2,200 | ~9h | 設計 ~160K / 実装 ~440K = **~600K** (±50%) |
| Standard | ~118 | ~5,000 | ~18h | 設計 ~300K / 実装 ~1.0M = **~1.3M** (±50%) |
| Full | ~236 | ~10,500 | ~34h | 設計 ~470K / 実装 ~1.95M = **~2.4M** (±50%) |

> **confidence band**: AI-impl ±300% (rough) / Human-bottleneck ±50% / AI トークン ±50% (実装込み)
> **NFR プロファイル**: scale=low, throughput=low, latency=standard, availability=none (source=explicit, 合成倍率 **0.5x**) — 個人ツール・低〜中頻度・無料枠厳守を反映してコード量を圧縮
> **キャリブレーション**: PJ 内実績なし + global-metrics 空 → デフォルト係数 100%、band は rough デフォルト
> **参考単価 (2026-05 時点想定、要確認)**: Haiku 4.5 in $0.80 / out $4、Sonnet 4.6 in $3 / out $15、Opus 4.7 in $15 / out $75 (per 1M tokens)

## 1. 機能フォルダ別ブレークダウン (pre-NFR Standard 基準)

| フォルダ | 主タスク | task_type | classification | Std files | Std lines |
|---|---|---|---|---|---|
| questions | 問い CRUD 一覧 + 投稿/編集フォーム + ステータス(未調査/解決済み/もやもや) + タグ + 検索。他機能の参照元 | ui_code/api_code/db/unit/e2e_auto | ai_impl | 11 | 850 |
| investigate | AI 調査画面 + AI 統合 + 出典/概説注記表示 + 自分の言葉要約入力 + 無料枠/買い切りクレジット消費。**コア有料ループ** | ui_code/api_code/unit/e2e_auto | ai_impl | 13 | 1,000 |
| reflection | 月次/年次振り返りダッシュボード + テーマ集計 API | ui_code/api_code/unit | ai_impl | 7 | 480 |
| export | 好奇心ノート PDF 生成 + 購入導線(Stripe ¥100) | ui_code/api_code/unit/e2e_auto | ai_impl | 8 | 560 |
| feedback | 👍/👎 + バグ報告ウィジェット + PII scrub + rate limit | ui_code/api_code/unit | ai_impl | 7 | 420 |
| **小計** | | | | **46** | **3,310** |

**根拠**: investigate が最大 (AI 統合 + 出典/概説注記 + 要約導線 + 無料枠/クレジット消費ロジックでコア有料ループ)。questions は他機能の参照元。export は PDF 生成が非自明。E2E は Playwright 自動化前提 (perspectives O33)、AI 呼び出しはスタブ。

## 2. 横断フォルダ別ブレークダウン (pre-NFR Standard 基準)

| フォルダ | 主タスク | is_new | Std files | Std lines |
|---|---|---|---|---|
| _shared/db | Drizzle スキーマ 8 テーブル (user/question/investigation/ai_usage/credit/pdf_purchase/donation/feedback) + マイグレーション + 接続 + withOwner ラッパ(SEC 認可) | true | 9 | 620 |
| _shared/ui | shadcn/ui + Tailwind + design-system トークン(O39) + 基本コンポーネント | true | 12 | 720 |
| _shared/auth | Clerk ゲスト→段階的認証 + middleware + 匿名/検証済区別(無料枠ロジック) + 所有者強制 | true | 8 | 520 |
| _shared/ai | 外部 AI ラッパ(OpenAI/Claude) + **送信前 PII scrub(O26)** + 出典/概説注記付与 + コストログ積算(§4.6.2) | true | 9 | 680 |
| _shared/billing | Stripe 単発 × 3 (AI 買い切り/PDF/投げ銭) + webhook 署名検証 + クレジット残管理(無期限) + 無料枠ロジック(月/生涯) | true | 11 | 780 |
| _shared/legal | privacy/terms/**特商法** 静的ページ + フッタ導線 + 免責(AI 概説) | true | 5 | 300 |
| _shared/service-info | /api/service-info 集計エンドポイント (契約 SoT=service-hub、論点-005) | true | 3 | 230 |
| **小計** | | | **57** | **3,850** |

**根拠**: db/ui/auth/ai/billing が基盤投資。**_shared/ai** は外部 AI ラッパ + 送信前 PII scrub + 出典注記 + デュアルプロバイダ + コストログでやや重め (bousai の notification 相当枠)。**_shared/billing** は 3 ストリーム(AI 買い切り無期限 + PDF + 投げ銭) + 無料枠(月/生涯)ロジックで bousai(投げ銭のみ)より重い。legal は内容物中心で行数の割にロジック少。

## 3. 基本部分 (新規 PJ、pre-NFR Standard 基準)

| # 項目 | 内容 | classification | Std files | Std lines |
|---|---|---|---|---|
| #1 PJ 初期化 | Vite+React+TS / Vercel / tsconfig / eslint・prettier | ai_impl | 9 | 360 |
| #5 テスト基盤 | vitest + Playwright 設定 (AI 呼び出しスタブ含む) | ai_impl | 4 | 200 |
| #3 エラー/ログ | Sentry 設定 + beforeSend PII マスク + 構造化ログ + コストログ(§4.6) | ai_impl | 5 | 300 |
| #7 CI/CD | GitHub Actions (lint/test) + Vercel preview + Dependabot | ai_impl | 4 | 180 |
| #9 監視 | Sentry ヘルスチェック + 無料枠/AI コスト超過アラート | ai_impl | 3 | 200 |
| PWA | manifest + service worker + OGP/構造化データ | ai_impl | 4 | 200 |
| 環境/秘密 | .env.example + gitleaks pre-commit (O25、AI/Stripe キー注意) | ai_impl | 3 | 80 |
| i18n | なし (国内向け JA 単一) | — | 0 | 0 |
| a11y | Std=WCAG A 基本 (UI コンポーネントに内包) | — | 0 | 0 |
| **小計** | | | **32** | **1,520** |

## 4. NFR 倍率の効き

| NFR 軸 | 値 | 倍率 | 影響 |
|---|---|---|---|
| scale | low | 0.7x | 問い 数件〜数十件/月・累計数百〜千件、データ小・テキスト中心 |
| throughput | low | 0.8x | 低〜中頻度利用、同時アクセス極小 |
| latency | standard | 1.0x | 問い投稿は楽観的 UI、CRUD <300ms p95、AI 数秒許容 |
| availability | none | 0.9x | 個人ツール SLA なし、無料枠準拠 |
| **合成** | | **0.5x** | コード量を約半分に圧縮 |

> pre-NFR Standard 合計 = 機能 46/3,310 + 横断 57/3,850 + 基本 32/1,520 = **135 files / 8,680 lines** → NFR 0.5x(lines 中心)+ files 緩め適用で **~118 files / ~5,000 lines**。

## 5. 人間ボトルネック (Human-bottleneck、±50%)

| 項目 | classification | Std hours | 自動化不可の理由 |
|---|---|---|---|
| AI 調査の実機・出力品質目視確認 (実キー、出典/概説注記/要約導線) | human_bottleneck | 3h | LLM 出力品質・ハルシネーション傾向の人間判断、自動化代替不可 |
| Stripe 実課金スモーク (AI 買い切り/PDF/投げ銭 × 3 商品、test→live) | human_bottleneck | 3h | 実課金フローの人間確認 (B-4)、Live 鍵注意、3 商品分 |
| スマホ/PWA 実機での UI 触感確認 | human_bottleneck | 3h | デバイス固有・触感は自動化代替不可 (Windows/WSL2 port-forward) |
| 視覚デザインレビュー (/flow:design) の最終目視 | human_bottleneck | 2h | 視覚微細差異・世界観適合の人間判断 |
| 法務コピー (privacy/terms/特商法) のレビュー | human_bottleneck | 3h | 有償役務販売の特商法文言の人間確認 |
| デプロイ確認 (Vercel preview→本番、DNS サブドメ) | human_bottleneck | 2h | 本番反映の最終確認 (Class B) |
| API キー取得/設定 (OpenAI/Anthropic/Clerk/Neon/Stripe/Sentry) | human_bottleneck | 2h | provider アカウント・実キーは人間のみ、AI 2 プロバイダ |
| **小計** | | **~18h** | |

## 6. AI 推論トークン量フェルミ推定 (Step 11.5)

**設計フェーズ (Std, 全設計サイクル)**:
- concept NEW 13K(済) + estimate × 2 ~12K + secure design ~26K + pre-impl 8K + deps 7K
- feature × 12 対象 (機能5 + 横断7) × ~10K = 120K
- spec-review × 12 × ~6K = 72K
- design 15K + audit (light × 1 13K + full × 1 33K)
- 合計 ≈ **~300K tokens** (±30%)

**実装フェーズ (Std)**: 経験則の per-session 実測 (tdd ~80-110K tokens/対象) を採用 (`code_lines × 1.5 × loop_factor` 式は input context を過小評価するため)。12 対象 × ~80K + E2E 自動化 ≈ **~1.0M tokens** (±50%)。

> Min は対象を絞る (機能の Min スコープ + 横断は基盤のみ) ため ~600K、Full は a11y AA + フル E2E + runbook で ~2.4M。

## 7. 根拠サマリ

1. **NFR が効いている**: 個人ツール・低〜中頻度・無料枠厳守 (concept §3) で合成 0.5x。同規模でも商用 SaaS なら倍以上。
2. **外部 AI 統合が naze-bako 特有の重み**: _shared/ai (送信前 PII scrub + 出典注記 + デュアルプロバイダ + コストログ) + investigate (コア有料ループ) で bousai(AI 不使用)より +1 機能分の作り込み。
3. **billing が 3 ストリームで重い**: AI 買い切り(無期限クレジット)+ PDF + 投げ銭 + 無料枠(月/生涯)ロジック。bousai(投げ銭のみ)より複雑。特商法(有償役務販売)も legal に反映。
4. **基盤投資が先行 (横断 57 files)**: db/ui/auth/ai/billing を P1-P2 で先に作るため、序盤は機能より横断のコード比率が高い。
5. **人間時間 ~18h の過半が実機/実課金/AI 品質/法務/デプロイ**: コード量と非相関のボトルネック。AI 出力品質目視と 3 商品実課金が naze-bako で +2h 程度。

## 8. 二重計上回避

全体見積もりのため二重計上なし。各横断は is_new=true (新規 PJ、既存設計なし)。Phase 2 の feature 個別見積もり時に、依存する横断 (例: investigate → ai, billing) を `is_new=false` で計上ゼロにする。
