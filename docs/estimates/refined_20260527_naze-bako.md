---
generated_at: 2026-05-27 09:00
generator: /flow:estimate
context: whole
source_input: ./docs/concept.md + 全 12 対象の 002_*_PLAN.md（実ファイル一覧 + LOC 見積）
interpreted_as:
  feature: null
  phase: refined
  source: autodetect
phase: refined
confidence_band:
  ai_impl: "±80%"   # refined（設計詳細化で initial の ±100% から縮小）。実装メトリクス未蓄積のため metrics 由来の縮小は未適用
  human_bottleneck: "±50%"
  ai_tokens: "±50%"
calibration:
  pj_internal_stats: none   # 実装未着手（STATS.md なし）
  global_metrics: empty     # global-metrics.jsonl 0 行 → デフォルト係数 100%
  note: 実装メトリクスが貯まり次第（最初の /flow:tdd 完了後）に band が縮小する。本 refined は全 PLAN の実ファイル一覧集計が根拠
nfr_profile:
  scale: low          # 単一価値・無料枠厳守・低〜中頻度（concept §3）
  throughput: low
  latency: standard   # 問い CRUD < 300ms p95
  availability: 99    # 個人ツール水準、SLA なし
  source: explicit
  combined_multiplier: 0.5x   # 0.7 × 0.8 × 1.0 × 0.9（initial と同一）
summary:
  min:
    total_files: 80
    total_lines: 4800
    human_hours: 8
    ai_tokens_total_k: 900
  standard:
    total_files: 171
    total_lines: 10900
    human_hours: 14
    ai_tokens_total_k: 1800
  full:
    total_files: 320
    total_lines: 21000
    human_hours: 26
    ai_tokens_total_k: 3400
---

# 見積もり（refined）: なんで?の貯金箱

> **2 回目の見積もり**（SCENARIO §3.0 標準）。全 12 対象の設計 4 文書が完成したため、各 `002_*_PLAN.md` の**実ファイル一覧 + LOC 見積**を集計して初回 rough を再校正。初回は concept のフォルダ数からのフェルミ推定だったが、本 refined は設計済みの具体ファイルが根拠。

## サマリ表

| スコープ | ファイル数 | コード行数 (logic+test) | 人間時間 | AI 推論トークン (設計+実装) |
|---|---|---|---|---|
| Minimum | 80 | 4,800 | 8h | 設計 ~200K（消化済）/ 実装 ~700K = ~900K (±50%) |
| Standard | 171 | 10,900 | 14h | 設計 ~200K / 実装 ~1,600K = ~1,800K (±50%) |
| Full | 320 | 21,000 | 26h | 設計 ~200K / 実装 ~3,200K = ~3,400K (±50%) |

> **confidence band**: AI-impl ±80%（refined、設計詳細化で縮小。実装メトリクス未蓄積）/ Human-bottleneck ±50% / トークン ±50%
> **NFR**: scale=low / throughput=low / latency=standard / availability=99（explicit、合成 0.5x）
> **金額換算は利用側に委ねる**（コード行数 × コーディングレート、トークン × その時期のモデル単価）

## 1. 初回 rough との差分（再校正の要点）

| 指標 | initial (rough) | refined | 差分 | 理由 |
|---|---|---|---|---|
| Std ファイル数 | 118 | 171 | +45% | 設計で判明：横断のリポジトリ層・interface 分離(O35)・各 feature の Zod/sanitize・テストファイル |
| Std 行数 | 5,000 | 10,900 | +118% | SEC-001〜004 の実装ボリューム（ownedRepo + eslint ガード / webhook 冪等 + consume tx / PII scrub / レート制限）+ 楽観 UI + 課金整合 |
| Std 人間時間 | 18h | 14h | −22% | spec-review/設計判断が auto-pick で省力化。残りは release（実キー+実機+デプロイ）/ wording / 法務販売者情報 |
| Std トークン | 1.3M | 1.8M | +38% | 実装ボリューム増 + E2E + spec-review 反映 |

> **学び**: 初回 rough は「フォルダ数 × 典型値 × 0.5x(scale=low)」で**実装の安全要件コストを過小評価**していた。特に SEC 要件（所有者強制・webhook 冪等・PII scrub・レート制限）と課金整合（消費 tx）が行数を押し上げた。

## 2. 対象別ブレークダウン（Standard、logic+test 行 / files=src+test+e2e）

### 横断基盤（7 対象、E2E は feature 側に委譲）
| 対象 | classification | files | lines | 主因 |
|---|---|---|---|---|
| _shared/db | ai_impl | 14 | 1,125 | 8 テーブル schema + ownedRepo(SEC-001) + repositories×7 + eslint ガード |
| _shared/ui | ai_impl | 28 | 1,270 | トークン + 12 コンポーネント + 自作 SVG×3 + AppShell |
| _shared/auth | ai_impl | 12 | 790 | AuthProvider interface + resolver + guard + link(tx) + UI |
| _shared/ai | ai_impl | 14 | 935 | provider×2 + pii-scrub + investigate パイプライン + cost + rate-limit |
| _shared/billing | ai_impl | 17 | 965 | checkout + webhook 冪等 + quota consume(tx) + provider + handlers |
| _shared/legal | ai_impl | 13 | 405 | 3 法務ページ + 原稿 + ConsentGate + 公開ゲート（+content） |
| _shared/service-info | ai_impl | 5 | 265 | collect 集計 + endpoint + 型 |

### 機能（5 対象、E2E あり）
| 対象 | classification | files | lines | 主因 |
|---|---|---|---|---|
| questions | ai_impl | 13 | 1,130 | CRUD API + 楽観 UI + 状態遷移 + E2E（データ引き継ぎ owner） |
| feedback | ai_impl | 8 | 550 | reaction/bug + scrub + 通知 + ウィジェット + E2E |
| investigate | ai_impl | 11 | 1,140 | 調査 API + 消費整合 tx + AiProgress + Paywall(O43) + E2E |
| reflection | ai_impl | 11 | 800 | 集計 + ダッシュボード + 自作チャート + E2E |
| export | ai_impl | 10 | 920 | PDF 生成 + CSV エスケープ + 購入連携 + E2E |

### 基盤 bootstrap（Phase 3.5、questions 初回で 1 回）
| 項目 | classification | files | lines | 主因 |
|---|---|---|---|---|
| app/api 雛形 + ルーティング + Vercel Functions + CI + dev.sh + .env.example | ai_impl | 15 | 600 | O35/O36/O37（最初の UI feature で 1 回） |

**Std 合計**: 171 files / 10,895 ≈ 10,900 lines

## 3. AI-impl / Human-bottleneck 分類

- **ai_impl**（コード全量）: 実装・テスト・E2E 自動化（Playwright headless = Class A）はすべて AI 実装。
- **human_bottleneck**（コード非相関、Std ~14h）:
  | 項目 | 時間目安 | 分類根拠 |
  |---|---|---|
  | /flow:release: 実キー FILL（Clerk/Stripe/AI/Neon） | 2h | 本人しか持てない値（Class C） |
  | /flow:release: スマホ実機スモーク（課金正常系含む、test モード） | 2h | 実機目視（B-4 まとめ確認） |
  | /flow:release: デプロイ（preview→本番、Class B 確認） | 1h | 不可逆操作の確認 |
  | /flow:wording: UI 文言の対話校正 | 2h | creative judgment（O42） |
  | 法務: 販売者情報・プラポリ確定（特商法 論点-003） | 2h | 本人入力 + 法務確認 |
  | /flow:design --review-only の確認 + 視覚調整承認 | 1h | 視覚 creative |
  | spec-review/設計判断の最終確認（auto-pick 済の見直し） | 1-2h | 任意の人間レビュー |
  | 予備（Neon/Vercel/Clerk/Stripe コンソール設定） | 2h | 外部コンソール操作 |

> E2E は自動化前提（人力 E2E は計上せず）。実機スモークのみ人間（release Phase 2）。

## 4. NFR 倍率の効き
| 軸 | 値 | 倍率 |
|---|---|---|
| scale | low | 0.7x |
| throughput | low | 0.8x |
| latency | standard | 1.0x |
| availability | 99 | 0.9x |
| **合成** | | **0.5x** |

> 個人ツール・無料枠厳守のため低倍率。商用化想定なし（concept §3/§4.4）。

## 5. 根拠サマリ
1. **SEC 要件が行数の主因**: ownedRepo + eslint ガード（SEC-001）/ webhook 冪等 UNIQUE + consume tx（課金整合）/ PII scrub + ログ非保持（SEC-003）/ レート制限（SEC-004）が各対象に分散実装され、初回比で +118% 行数。
2. **interface 分離(O35)でファイル数増**: AuthProvider/AiProvider/PaymentProvider の interface + 実装 + mock がファイル数を押し上げる（テスト容易性とのトレードオフ）。
3. **人間時間は減少**: 設計判断が auto-pick で省力化。人間ボトルネックは実キー/実機/デプロイ/文言/法務に集約（release + wording）。
4. **トークン: 設計フェーズは消化済**（~200K、secure+design+12 feature 設計）。残りは実装（tdd ~1.6M Std）が主。

## 6. 二重計上回避
- 横断 7 対象は **新規(is_new=true)** として 1 回ずつ計上。各 feature はそれらを**参照のみ**（再計上なし）。
- bootstrap（Phase 3.5）は questions の初回で 1 回計上、他 feature は雛形再利用（計上ゼロ）。
- scrubPII は _shared/ai で 1 回計上、feedback/investigate は再利用（計上ゼロ）。

## 7. 次のステップ
- `/flow:spec-review`（各 feature 設計レビュー、P3.7）→ `/flow:tdd`（Phase 3 連続実装）
- 最初の 1 feature 実装完了で実測 LOC/tokens/active_min が STATS.md に蓄積 → 以降は `/flow:status` で精度確認（再 estimate は不要、SCENARIO §3.0）
