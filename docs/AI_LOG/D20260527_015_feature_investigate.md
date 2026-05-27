# D20260527_015 — /flow:feature investigate（連続設計 対象10）

**状態**: 完了
**コマンド**: /flow:feature（連続設計モード、P4 investigate を auto-pick）
**実行日**: 2026-05-27
**対象**: investigate（feature, P4, コア有料ループ）
**decision 範囲**: D20260527-088〜093

## 主要決定サマリ
- UC2: AI に聞く / 自分でメモ。ai+billing+questions を束ねる中核
- 消費整合: **AI 成功時のみ枠/クレジット消費**(失敗で減らさない、tx、論点-INV-002)
- O43 Paywall(「100 円で 10 回」を CTA 前)/ O45 AiProgress 段階文言
- 概説/出典注記 + 検索語サジェスト + 自分の言葉要約導線(論点-INV-001)
- フォールバック(AI 失敗→自分でメモ)、sanitize(SEC-002)、所有者強制(SEC-001)
- 生成: 001/002/003/004（AI/Stripe スタブ、実 AI/課金は /flow:release）

## decision ログ（append-only）

- id: D20260527-088
  question: 連続設計 次対象
  chosen: investigate
  chosen_type: auto-recommended
  context: P4 先頭、コア有料ループ。questions/ai/billing 依存解決済。

- id: D20260527-089
  question: investigate タグ
  chosen: [feature, auth-required, analytics(コスト)]
  chosen_type: auto-recommended

- id: D20260527-090
  question: SPEC(UC2/消費整合/注記/フォールバック)
  chosen: investigate/memo/summary API + consume(成功時)+ ai パイプライン + 注記 + 要約導線。
  chosen_type: auto-recommended
  context: concept §1.1 UC2/§6/§4.6.2 + ai/billing。出典粒度=論点-INV-001、消費 timing=論点-INV-002。
  depends_on: [D20260527-054, D20260527-060, D20260527-078]

- id: D20260527-091
  question: PLAN(Phase)
  chosen: API+消費整合 → 調査 UI+進捗+回答 → Paywall(O43)+fallback の 3 Phase。
  chosen_type: auto-recommended
  depends_on: D20260527-090

- id: D20260527-092
  question: UNIT_TEST
  chosen: AiProvider mock + 実 DB(consume tx)。消費整合(成功時のみ+超過なし)100%。
  chosen_type: auto-recommended
  depends_on: D20260527-091

- id: D20260527-093
  question: E2E_TEST
  chosen: 調査 happy/memo/paywall(O43)/fallback + 視覚 L1/L2(O43/O45)。AI/Stripe スタブ。
  chosen_type: auto-recommended
  depends_on: D20260527-090

## 生成・更新ファイル
- docs/investigate/001_SPEC / 002_PLAN / 003_UNIT_TEST / 004_E2E_TEST（新規）
- docs/investigate/INDEX.md / docs/INDEX.md / docs/AI_LOG/INDEX.md（更新）

## 学習・改善
- なし。有料 AI ループは「AI 成功時のみ消費(tx)」で課金公正を担保する設計が要点(論点-INV-002 で明示)。
