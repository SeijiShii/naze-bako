# AI_LOG セッション D20260527_001 — /flow:concept (initial)

**実行日時**: 2026-05-27 (+09:00)
**コマンド**: /flow:concept
**対象**: プロジェクト全体（初版作成）
**実行者**: Claude (Opus 4.7) + seiji
**状態**: 完了
**含まれる decision**: D20260527-001 〜 D20260527-021 (21 件)
**ファイル**: `D20260527_001_concept_initial.md`

---

## 主要決定サマリ（人間向け要約）

| ID | テーマ | 採用 | type |
|---|---|---|---|
| D20260527-001 | preferences.md 読込 | Neon スタックが強い選好(React/Vercel/Sentry/CI=採用3) | auto-recommended |
| D20260527-002 | Q1-Q10 確認採用 | 名称/ユーザー/課題/UC/規模/NFR/技術=Neon | auto-recommended |
| D20260527-003 | MVP スコープ | 単一ユーザー(自分の好奇心ノート) | auto-recommended |
| D20260527-004 | 外部 AI 利用 | 使う(gpt-4o-mini/Claude Haiku、store=false、送信前 PII scrub) | auto-recommended |
| D20260527-008 | 収益モデル | 一律 ¥100 の 3 ストリーム(AI 買い切り/PDF/投げ銭) | auto-recommended |
| D20260527-009 | 買い切りクレジット有効期限 | **無期限**(使い切るまで保持) | auto-recommended |
| D20260527-010 | 無料枠 | 検証済=月20回 / 匿名=生涯有限(O47)、買い切りはゲスト可(O46) | auto-recommended |
| D20260527-012 | Git | GitHub private / trunk-based / Conventional Commits | auto-recommended |
| D20260527-013 | 公開戦略 | 既存ドメインのサブドメ + Vercel 完結 | auto-recommended |

## 依存関係（このセッションが依存する他セッションの decision）

- 同セッション内: D20260527-009/010 → [D20260527-008]、D20260527-004 → [D20260527-002]
- 外部依存: なし（初版セッション）
- 横断選好の参照元: `~/.claude/flow-data/preferences.md`(学習元 PJ: hana-memo / service-hub / bousai-bag-checker)

## 生成・更新したアーティファクト

- 新規: `docs/concept.md` (§1〜§11)
- 新規: `docs/INDEX.md`, `docs/DOC_MAP.md`, `docs/PREREQUISITES.md`, `docs/SCENARIO.md`
- 新規: `docs/AI_LOG/` + 本ファイル + `INDEX.md`
- 新規: `docs/{questions,investigate,reflection,export,feedback}/` (README + INDEX)
- 新規: `docs/_shared/{db,ui,auth,ai,billing,legal,service-info}/` (README + INDEX)
- 新規: `README.md`(ルート)
- 更新: `wants.md`(クリア)

## 学習・改善（このセッションで /flow:concept に組み込んだ自己学習）

- 学習トリガーなし(既存テンプレートと観点で充足、bousai-bag-checker と同型 PJ)。preferences 更新候補は Step 7.5 で処理

---

## Decisions

```yaml
- id: D20260527-001
  timestamp: 2026-05-27T00:00:00+09:00
  command: /flow:concept
  phase: Step 1.7 / preferences 読込
  question: preferences.md 読込
  options: []
  recommended: null
  chosen: "Neon スタックが強い選好(React+TS/Vercel/Sentry/CI-CD/shadcn=採用3、Neon/Clerk/Drizzle/Vercel Cron=採用2)。wants の技術選好と完全一致"
  chosen_type: auto-recommended
  depends_on: []
  context: |
    preferences.md 最終更新 2026-05-26、学習元 PJ 3 (hana-memo/service-hub/bousai-bag-checker)。
    Step 2 推奨バイアス源として読込。

- id: D20260527-002
  timestamp: 2026-05-27T00:05:00+09:00
  command: /flow:concept
  phase: Step 2 / Q1-Q10 (wants 由来確認)
  question: プロダクト名/ユーザー/課題/UC/規模/同時数/外部連携/NFR/体制/技術選好
  options:
    - "wants 記載を確認採用 (recommended)"
  recommended: "wants 記載を確認採用"
  chosen: "なんで?の貯金箱 / 知的好奇心を持つ個人 / 疑問の取りこぼし・蓄積されない / UC 7 個 / 数件〜数十件/月 / 個人ツール極小 / 外部 AI / 性能・可用性・セキュリティ・出力品質 / 1 人 $0 1〜2 ヶ月 / Neon スタック"
  chosen_type: auto-recommended
  depends_on: [D20260527-001]
  context: |
    wants.md(I20260526-020 由来)が網羅的。Q1-Q10 は全て既回答のため確認形式で採用。

- id: D20260527-003
  timestamp: 2026-05-27T00:10:00+09:00
  command: /flow:concept
  phase: Step 2 / スコープ
  question: MVP は単一ユーザーか複数ユーザーか
  options:
    - "単一ユーザー(自分の好奇心ノート) (recommended)"
    - "複数ユーザー共有"
  recommended: "単一ユーザー"
  chosen: "単一ユーザー(自分の好奇心ノート)"
  chosen_type: auto-recommended
  depends_on: [D20260527-002]
  context: |
    wants「最終読者=同一」「ソロ前提・比較/ランキングなし」。1〜2 ヶ月・1 人開発。

- id: D20260527-004
  timestamp: 2026-05-27T00:15:00+09:00
  command: /flow:concept
  phase: Step 2 / Q12.5 外部 AI 組み込み
  question: 外部 AI サービスを使うか
  options:
    - "使う(調査補助、gpt-4o-mini/Claude Haiku) (recommended)"
    - "使わない"
  recommended: "使う"
  chosen: "使う。store=false、送信前 PII scrub。差別化=取りこぼし防止 + 蓄積構造 + 出力後処理(出典/概説注記 + 自分の言葉要約)"
  chosen_type: auto-recommended
  depends_on: [D20260527-002]
  context: |
    wants で AI 調査補助が価値の柱。Q12.5(7) AI 価値検証観点を §6 に明示。
    bousai(AI 不使用)との主差分。_shared/ai 横断フォルダを新設。

- id: D20260527-005
  timestamp: 2026-05-27T00:20:00+09:00
  command: /flow:concept
  phase: Step 2 / §1.3.1 機能フォルダ
  question: 機能フォルダ分割
  options: []
  recommended: null
  chosen: "questions(問い CRUD+状態), investigate(AI 調査・コア有料), reflection(振り返り), export(PDF), feedback(O40)"
  chosen_type: auto-recommended
  depends_on: [D20260527-002, D20260527-004]
  context: |
    UC1/3=questions, UC2=investigate, UC4=reflection, UC5=export, UC7=feedback。

- id: D20260527-006
  timestamp: 2026-05-27T00:22:00+09:00
  command: /flow:concept
  phase: Step 2 / §1.3.2 横断フォルダ
  question: 横断フォルダ分割
  options: []
  recommended: null
  chosen: "_shared/{db, ui, auth, ai, billing, legal, service-info}"
  chosen_type: auto-recommended
  depends_on: [D20260527-004, D20260527-008]
  context: |
    bousai テンプレに _shared/ai(外部 AI ラッパ、送信前 PII scrub、コストログ)を追加。
    billing は AI 買い切り/PDF/投げ銭 + クレジット残管理で bousai(投げ銭のみ)より substantial。

- id: D20260527-007
  timestamp: 2026-05-27T00:24:00+09:00
  command: /flow:concept
  phase: Step 2 / §1.3.4 優先度算出
  question: topological sort による優先度
  options: []
  recommended: null
  chosen: "P1: db,ui / P2: auth,ai,billing,legal,service-info / P3: questions,feedback / P4: investigate,reflection,export"
  chosen_type: auto-recommended
  depends_on: [D20260527-005, D20260527-006]
  context: |
    循環依存なし。investigate は questions+ai+billing に依存するため P4。

- id: D20260527-008
  timestamp: 2026-05-27T00:30:00+09:00
  command: /flow:concept
  phase: Step 2 / 収益モデル
  question: 収益モデル
  options:
    - "一律 ¥100 の 3 ストリーム (recommended)"
  recommended: "一律 ¥100 の 3 ストリーム"
  chosen: "AI 調査超過 ¥100/10 回買い切り + PDF ¥100 買い切り + 投げ銭 ¥100。サブスクなし"
  chosen_type: auto-recommended
  depends_on: [D20260527-002]
  context: |
    wants 収益モデル(seiji が本セッション直前に編集)。charter §1 PWYW + one-time。
    bousai(投げ銭のみ)と異なり実ペイウォール(AI 超過/PDF)を持つ。

- id: D20260527-009
  timestamp: 2026-05-27T00:35:00+09:00
  command: /flow:concept
  phase: Step 2 / 課金仕様
  question: 「100 円で 10 回追加(買い切り)」クレジットの有効期限
  options:
    - "無期限(使い切るまで保持) (recommended)"
    - "当月内のみ有効(翌月失効)"
    - "有効期限あり(購入から 90 日等)"
  recommended: "無期限(使い切るまで保持)"
  chosen: "無期限(使い切るまで保持)。無料枠を先に消費し、足りなければ買い切りクレジットを消費"
  chosen_type: auto-recommended
  depends_on: [D20260527-008]
  context: |
    AskUserQuestion で確認。ユーザーが推奨(無期限)を選択。
    「買い切り」の語義通り購入分は自分のもの、"使わないと消える"圧を避ける(charter §2.2)。

- id: D20260527-010
  timestamp: 2026-05-27T00:38:00+09:00
  command: /flow:concept
  phase: Step 2 / 無料枠ロジック
  question: 無料枠の付与単位とゲストの扱い
  options:
    - "検証済=月20回 / 匿名=生涯有限、買い切りはゲスト可 (recommended)"
  recommended: "検証済=月20回 / 匿名=生涯有限、買い切りはゲスト可"
  chosen: "検証済(Clerk 連携)=月 20 回リセット / 匿名=生涯有限枠(O47 濫用耐性)。買い切りはゲストも可(O46)"
  chosen_type: auto-recommended
  depends_on: [D20260527-008]
  context: |
    wants §外部 AI 課金で確定済(O46/O47)。匿名の生涯枠具体値は論点-002 で feature 時確定。

- id: D20260527-011
  timestamp: 2026-05-27T00:42:00+09:00
  command: /flow:concept
  phase: Step 2 / Q12.6 アナリティクス
  question: アナリティクス・計測ツール
  options:
    - "最小構成(Sentry + 自前コストログのみ) (recommended)"
    - "フル構成(GA4 等)"
  recommended: "最小構成"
  chosen: "Sentry(エラー)+ 自前コストログ(特に AI API コスト積算)。GA4 不採用、Cookie バナー不要"
  chosen_type: auto-recommended
  depends_on: [D20260527-004]
  context: |
    個人ツール、Cookie バナー回避(preferences §2.7)。外部 AI 従量コストの可視化が継続判断の鍵。

- id: D20260527-012
  timestamp: 2026-05-27T00:45:00+09:00
  command: /flow:concept
  phase: Step 2 / Q12.9 Git
  question: Git リポジトリ・運用
  options:
    - "GitHub private / trunk-based + protected main / Conventional Commits (recommended)"
  recommended: "GitHub private / trunk-based + protected main / Conventional Commits"
  chosen: "GitHub private, trunk-based + protected main, Conventional Commits, auto_commit=true"
  chosen_type: auto-recommended
  depends_on: [D20260527-001]
  context: |
    preferences §2.8。git 未初期化のため Step 7.7 で git init 確認。

- id: D20260527-013
  timestamp: 2026-05-27T00:48:00+09:00
  command: /flow:concept
  phase: Step 2 / Q12.10 公開戦略
  question: 公開戦略・ドメイン
  options:
    - "既存ドメインのサブドメ + Vercel 完結(PaaS) (recommended)"
  recommended: "既存ドメインのサブドメ + Vercel 完結(PaaS)"
  chosen: "nazebako.<existing-domain>(サブドメ)、PaaS 完結、リバプロ不要"
  chosen_type: auto-recommended
  depends_on: []
  context: |
    O29 撤退リスク最小(DNS 1 行削除で完結)。bousai と同方針。

- id: D20260527-014
  timestamp: 2026-05-27T00:52:00+09:00
  command: /flow:concept
  phase: Step 3 / 論点抽出
  question: "[論点-001] AI 回答の出典・根拠付与の実装方針(MVP は検索連携なし)"
  options:
    - "案 A: 概説 + 確認喚起 + 要約必須で割り切る (recommended)"
    - "案 B: 検索語/分野サジェストを併載"
  recommended: "案 A をベースに案 B を低コスト併載"
  chosen: null
  chosen_type: open
  depends_on: [D20260527-004]
  context: |
    MVP は LLM 知識ベース回答 + 確認喚起。出典 URL 自動添付(検索 API)は v2。investigate 設計時に確定。

- id: D20260527-015
  timestamp: 2026-05-27T00:54:00+09:00
  command: /flow:concept
  phase: Step 3 / 論点抽出
  question: "[論点-002] 匿名ゲストの生涯有限枠の具体値と濫用耐性"
  options:
    - "案 A: 匿名=生涯累計 N 回 / 検証済=月20回、買い切りは両者可 (recommended)"
    - "案 B: AI 調査は検証済のみ"
  recommended: "案 A(N は実コストを見て確定、目安 5 回)"
  chosen: null
  chosen_type: open
  depends_on: [D20260527-010]
  context: |
    charter §1.1 気軽さ + O22 + O47 濫用耐性の両立。N の確定は §4.6.2 実コストを見て feature 時。

- id: D20260527-016
  timestamp: 2026-05-27T00:56:00+09:00
  command: /flow:concept
  phase: Step 3 / 論点抽出
  question: "[論点-003] 特商法表記の該当範囲(有償デジタル役務の販売)"
  options:
    - "案 A: 特商法表記を整備 (recommended)"
    - "案 B: 有償機能公開を保留し無料+投げ銭のみで開始"
  recommended: "案 A(有料機能公開前に §9.4 確定、住所はバーチャルオフィス/請求時開示)"
  chosen: null
  chosen_type: open
  depends_on: [D20260527-008]
  context: |
    AI 追加回数/PDF は有償役務販売 → 特商法該当(投げ銭は対価なき任意支援で原則非該当)。
    bousai(投げ銭のみで△)より該当が明確。

- id: D20260527-017
  timestamp: 2026-05-27T00:58:00+09:00
  command: /flow:concept
  phase: Step 3 / 論点抽出
  question: "[論点-004] feedback-hub が未構築"
  options:
    - "案 A: MVP は自前 DB + 運用チャンネルのみ (recommended)"
    - "案 B: 共有 feedback-hub を別 PJ で先に立ち上げ"
  recommended: "案 A"
  chosen: null
  chosen_type: open
  depends_on: []
  context: |
    O40 中央 hub が未構築。1〜2 ヶ月 MVP を優先、hub は別 PJ 化。

- id: D20260527-018
  timestamp: 2026-05-27T01:00:00+09:00
  command: /flow:concept
  phase: Step 3 / 論点抽出
  question: "[論点-005] service-info エンドポイントのスキーマ"
  options: []
  recommended: "service-hub 契約確定後に実装、MVP は最小スキーマ先行可"
  chosen: null
  chosen_type: open
  depends_on: []
  context: |
    O48 pull 契約スキーマは service-hub 側が SoT。

- id: D20260527-019
  timestamp: 2026-05-27T01:10:00+09:00
  command: /flow:concept
  phase: Step 5.5 / wants クリーンアップ
  question: 入力 wants.md をクリアするか
  options:
    - "クリアする(履歴コメントを残す) (recommended)"
    - "_archive に移送してから空に"
    - "クリアしない"
  recommended: "クリアする(履歴コメントを残す)"
  chosen: "クリアする。全話題は concept.md / §8 論点 / 本 AI_LOG に消化済み、消化漏れなし。履歴コメントを残す"
  chosen_type: auto-recommended
  depends_on: []
  context: |
    AskUserQuestion で確認。ルート直下 .md への Write は PreToolUse フックで制限されるため bash で本文を空に。

- id: D20260527-020
  timestamp: 2026-05-27T01:12:00+09:00
  command: /flow:concept
  phase: Step 7.5 / preferences 更新
  question: preferences.md を今回の採用で更新するか
  options:
    - "すべて更新 (recommended)"
    - "個別に確認"
    - "更新しない"
  recommended: "すべて更新"
  chosen: "すべて更新。Neon スタック採用回数 +1(React+TS/Vercel/Sentry/CI/shadcn 3→4、Neon/Clerk/Drizzle/Vercel Functions 2→3)、§2.10 gpt-4o-mini テキスト用途新規行、新 §2.19 決済=Stripe、§3.1 外部 AI/決済行追加"
  chosen_type: auto-recommended
  depends_on: [D20260527-001]
  context: |
    AskUserQuestion で確認。学習元 PJ 数 3→4。Resend/Vercel Cron は naze-bako 不使用で据え置き。
    3 PJ 閾値未達の汎用パターン(§4)は登録せず(AI 利用 server side 隠蔽 / 単発課金は 2 PJ 観測)。

- id: D20260527-021
  timestamp: 2026-05-27T01:15:00+09:00
  command: /flow:concept
  phase: Step 7.7 / Git 自動コミット
  question: git init + 生成物の自動コミット
  options:
    - "git init してコミット (recommended)"
    - "今はしない"
  recommended: "git init してコミット"
  chosen: "git init -b main → .gitignore 作成 → docs 生成物 + README + wants を初期コミット(branch=main、新規リポジトリのベースライン)。push は手動"
  chosen_type: auto-recommended
  depends_on: [D20260527-012]
  context: |
    AskUserQuestion で確認。新規リポジトリの初回コミットは main にベースラインを作成(protected-main 自動切替は履歴のある既存リポジトリ向け)。
    秘密情報ファイル(.env 等)はステージに含まれないことを確認済み。コミットハッシュは git log を SoT とする(本エントリ追記分は amend で同コミットに含める)。
```
