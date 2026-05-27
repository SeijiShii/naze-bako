# D20260527_009 — /flow:feature _shared/ai（連続設計 対象4）

**状態**: 完了
**コマンド**: /flow:feature（連続設計モード、P2 _shared/ai を auto-pick）
**実行日**: 2026-05-27
**対象**: _shared/ai（cross-cutting, P2, 基盤、db 依存=設計済）
**decision 範囲**: D20260527-052〜057

## 主要決定サマリ
- AiProvider interface に gpt-4o-mini/Claude Haiku を隠蔽(O35)、最終 Phase で inject
- SEC-003: 送信前 PII scrub + cost ログに prompt 本文を残さない
- store=false 強制 / 概説・出典注記の強制付与 / 検索語サジェスト併載(論点-AI-001)
- SEC-004: AI 呼び出し前レート制限 + 出力トークン上限(コスト爆発防止)
- コスト積算(§4.6.2): token×.env 単価、無料枠アラート
- フォールバック: ダウン/超過時は「自分でメモ」誘導(機能停止しない)
- E2E は investigate 004 で AI スタブ(cross-cutting スキップ)
- 生成: 001/002/003

## decision ログ（append-only）

- id: D20260527-052
  question: 連続設計 次対象
  chosen: _shared/ai
  chosen_type: auto-recommended
  context: P2、db 依存解決済。investigate のコア有料ループが依存。

- id: D20260527-053
  question: ai タグ
  chosen: [cross-cutting, analytics(コスト積算), auth-required(枠連携)]
  chosen_type: auto-recommended

- id: D20260527-054
  question: SPEC(IF/scrub/注記/コスト/レート/フォールバック)
  chosen: investigate パイプライン(整形→scrub→AI store=false→注記→コスト積算)+ AiProvider interface。
  chosen_type: auto-recommended
  context: concept §6/§4.6.2/§3.1 SEC-002/003/004。出典粒度=論点-AI-001、scrub 範囲=論点-AI-002。
  depends_on: [D20260527-037, D20260527-031]

- id: D20260527-055
  question: PLAN(Phase 分割)
  chosen: pii-scrub+cost → interface+investigate(mock) → レート制限+フォールバック → 実 provider inject の 4 Phase。
  chosen_type: auto-recommended
  depends_on: D20260527-054

- id: D20260527-056
  question: UNIT_TEST
  chosen: AiProvider mock(コスト/レート回避)。SEC-003 scrub+ログ非保持 100%。store=false 付与検証。
  chosen_type: auto-recommended
  depends_on: D20260527-055

- id: D20260527-057
  question: E2E 要否(cross-cutting)
  chosen: スキップ。investigate 004 で AI スタブ E2E(concept §4.5.6)。
  chosen_type: auto-recommended
  depends_on: D20260527-054

## 生成・更新ファイル
- docs/_shared/ai/001_ai_SPEC.md / 002_ai_PLAN.md / 003_ai_UNIT_TEST.md（新規）
- docs/_shared/ai/INDEX.md / docs/INDEX.md / docs/AI_LOG/INDEX.md（更新）

## 学習・改善
- なし。AI 基盤で SEC-003(scrub+ログ非保持)と SEC-004(送信前レート制限)を「唯一の送信口」に集約する設計が後続 investigate を安全にする点を確認。
