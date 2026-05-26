# プロダクトドキュメントマップ (naze-bako / なんで?の貯金箱)

**最終更新**: 2026-05-27
**最新コマンド**: /flow:estimate (D20260527_002_estimate_whole)
**統計**: 機能フォルダ 5 / 横断フォルダ 7 / 改修件数 0 / バグ修正件数 0 / クレーム判定件数 0 / Open 論点 5 件

> **このファイルは AI 用エントリポイント**。
> 目的別に「どこから読めばいいか」「次に何を Read すべきか」を示す。詳細は各 INDEX / 各ファイルを参照。

<!-- auto-generated-start -->

## 0. AI 用クイックアクセス（目的別）

| 目的 | 最初に Read | 次に Read | 注記 |
|---|---|---|---|
| プロダクト全体を理解する | `./concept.md` (§1, §1.3, §4.2) | `./INDEX.md` | 5 分で全体像 |
| 次に何をすべきか判断する | `./SCENARIO.md` (§5 現在地カーソル) | `./AI_LOG/INDEX.md` 進行中セッション | `/flow:auto` 起動で三点照合 |
| 特定機能を理解する | `./<feature>/README.md` | `./<feature>/INDEX.md` → `001_*_SPEC.md` | feature 一覧は §2 |
| コア有料ループを理解する | `./investigate/README.md` | `./_shared/billing/README.md` + `./_shared/ai/README.md` | AI 調査 + 課金 + 無料枠 |
| 改修案件に着手する | `./<feature>/INDEX.md` | `revise_*/001_REVISE_SPEC.md` | `/flow:revise` で生成 |
| バグ修正に着手する | `./<feature>/INDEX.md` | `fix_*/000_調査レポート.md` | `/flow:fix` で生成 |
| 設計判断の経緯を辿る | `./AI_LOG/INDEX.md` | 該当セッションファイル | decision_id 索引で grep |
| 未決論点を見る | `./concept.md §8` | `./AI_LOG/INDEX.md` Open 論点 | 同期されている |
| 工数感を知る | `./estimates/` | 機能別 estimate | `/flow:estimate` で生成 |
| 準備状況を見る | `./PREREQUISITES.md` | — | API キー/アカウント/法務 |
| 法務書類対応状況を見る | `./concept.md §9` | `./_shared/legal/README.md` | 有償役務販売=特商法必須 |

## 1. プロダクト全体

- **概念設計 (SoT)**: [./concept.md](./concept.md)
  - 一行で言うと: ふと浮かんだ「なんでだろう?」を 1 タップ貯めて後で調べる好奇心ノート
  - 現フェーズ: 企画 (concept 初版、MVP 設計前)
  - 最終更新: 2026-05-27
- **プロジェクト INDEX (フラット一覧)**: [./INDEX.md](./INDEX.md)
- **見積もり**: [./estimates/](./estimates/) — 初回 rough: [initial_20260527_naze-bako.md](./estimates/initial_20260527_naze-bako.md) (Std ~118 files / ~5,000 lines / ~18h / ~1.3M tokens)

## 2. 機能フォルダ（業務ドメイン）

| 優先度 | 基盤 | フォルダ | 状態 | INDEX |
|---|---|---|---|---|
| 3 | ✅ | questions | 設計前 | [INDEX](./questions/INDEX.md) |
| 3 | ❌ | feedback | 設計前 | [INDEX](./feedback/INDEX.md) |
| 4 | ❌ | investigate | 設計前 | [INDEX](./investigate/INDEX.md) |
| 4 | ❌ | reflection | 設計前 | [INDEX](./reflection/INDEX.md) |
| 4 | ❌ | export | 設計前 | [INDEX](./export/INDEX.md) |

## 3. 横断フォルダ（_shared/*）

| 優先度 | フォルダ | 状態 | INDEX |
|---|---|---|---|
| 1 | _shared/db | 設計前 | [INDEX](./_shared/db/INDEX.md) |
| 1 | _shared/ui | 設計前 | [INDEX](./_shared/ui/INDEX.md) |
| 2 | _shared/auth | 設計前 | [INDEX](./_shared/auth/INDEX.md) |
| 2 | _shared/ai | 設計前 | [INDEX](./_shared/ai/INDEX.md) |
| 2 | _shared/billing | 設計前 | [INDEX](./_shared/billing/INDEX.md) |
| 2 | _shared/legal | 設計前 | [INDEX](./_shared/legal/INDEX.md) |
| 2 | _shared/service-info | 設計前 | [INDEX](./_shared/service-info/INDEX.md) |

## 4. 設計判断の経緯

- **AI_LOG インデックス**: [./AI_LOG/INDEX.md](./AI_LOG/INDEX.md)
- **最新セッション**: D20260527_002_estimate_whole (完了、D20260527-022〜023) / D20260527_001_concept_initial (完了、001〜021)
- **Open 論点**: 5 件 (concept §8 と同期、論点-001〜005)
- **Superseded chain**: 0 件

## 5. 観点・選好データ（PJ 外部参照）

- **観点 SoT**: `~/.claude/flow-data/perspectives.md`
- **開発者選好**: `~/.claude/flow-data/preferences.md`
  - 学習元 PJ 数 (累計): 3 (hana-memo / service-hub / bousai-bag-checker)
  - 強い選好カテゴリ: React+TS / Vercel Hobby / Sentry / GitHub Actions / shadcn/ui (採用 3)

## 6. ファイル種別ガイド（番号体系）

| 種別 | 番号 / パターン | パス例 | 生成元 |
|---|---|---|---|
| 機能 SPEC | `001_*_SPEC.md` | `./investigate/001_investigate_SPEC.md` | `/flow:feature` |
| 機能 PLAN | `002_*_PLAN.md` | `./investigate/002_investigate_PLAN.md` | `/flow:feature` |
| 単体テスト計画 | `003_*_UNIT_TEST.md` | `./investigate/003_investigate_UNIT_TEST.md` | `/flow:feature` |
| E2E テスト計画 | `004_*_E2E_TEST.md` | `./investigate/004_investigate_E2E_TEST.md` | `/flow:feature` |
| 実装レポート | `101_*_IMPL_REPORT.md` | `./investigate/101_investigate_IMPL_REPORT.md` | `/flow:tdd` |
| 改修サブフォルダ | `revise_<id>_<date>_<slug>/` | `./questions/revise_.../001_REVISE_SPEC.md` | `/flow:revise` |
| バグ修正サブフォルダ | `fix_<id>_<date>_<slug>/` | `./questions/fix_.../000_調査レポート.md` | `/flow:fix` |
| クレーム判定サブフォルダ | `claim_<id>_<date>_<slug>/` | `./questions/claim_.../001_TRIAGE.md` | `/flow:claim` |
| AI_LOG セッション | `D<date>_<sess>_<cmd>_<target>.md` | `./AI_LOG/D20260527_001_concept_initial.md` | 各 flow コマンド |
| 見積もり | `全体_<date>_<slug>.md` / `<feature>_<date>.md` | `./estimates/` | `/flow:estimate` |

## 7. 依存・優先度グラフ（concept §1.3.4 から導出）

```
_shared/db (P1, 基盤 ✅)
_shared/ui (P1, 基盤 ✅)
_shared/auth (P2, 基盤 ✅) ← db
_shared/ai (P2, 基盤 ✅) ← db
_shared/billing (P2, 基盤 ✅) ← db
_shared/legal (P2) ← (なし)
_shared/service-info (P2) ← db
questions (P3, 基盤 ✅) ← db, auth, ui
feedback (P3) ← db, auth
investigate (P4) ← questions, ai, billing
reflection (P4) ← questions
export (P4) ← questions, billing
```
循環依存: なし。

## 8. コマンド使い分けガイド

| やりたいこと | コマンド | 入力 | 主要出力 |
|---|---|---|---|
| 概念設計の更新 | `/flow:concept` | wants / 引数 | `./concept.md` + 各 INDEX + AI_LOG |
| 新規機能を設計 | `/flow:feature <feature>` | concept.md + 機能 README | `001_SPEC` 〜 `004_E2E_TEST` |
| 既存機能を改修 | `/flow:revise <feature> <id>` | issue + SPEC + コード | `revise_*/...` |
| バグ修正 | `/flow:fix <feature> <id>` | バグレポート + コード | `fix_*/...` |
| クレーム判定 | `/flow:claim <claim>` | クレーム本文 | `claim_*/001_TRIAGE.md` |
| 工数見積もり | `/flow:estimate` | concept or feature | estimate ファイル |
| 設計レベル脆弱性 | `/flow:secure` | concept / feature 設計 | SECURITY_REVIEW |
| デザインシステム | `/flow:design` | concept | `docs/design/design-system.md` |

## 9. 履歴サマリ（改修 / バグ修正 / クレーム判定）

- **改修件数 (累計)**: 0 件
- **バグ修正件数 (累計)**: 0 件
- **クレーム判定件数 (累計)**: 0 件

<!-- auto-generated-end -->

<!-- user-edit-start -->
(ユーザーが手動で追記したい注記。自動更新範囲とは独立)
<!-- user-edit-end -->
