# D20260527_023 — /flow:tdd _shared/ai（連続実装 対象4）

**状態**: 完了
**コマンド**: /flow:tdd（連続実装モード、P2 _shared/ai を auto-pick）
**実行日**: 2026-05-27
**対象**: _shared/ai（cross-cutting, P2）
**decision 範囲**: D20260527-128〜131

## 主要決定サマリ
- AiProvider interface(O35, store=false 必須 + maxOutputTokens)、investigate パイプライン(scrub→complete→注記→コスト概算)
- SEC-003: scrubPII(メール/電話/番号/郵便)送信前必須、cost は token×.env 単価で prompt 本文非保持
- 注記強制付与(概説/出典)+ 検索語サジェスト(論点-AI-001)、フォールバック(失敗→「自分でメモ」)
- SEC-004: 横断 rate-limit(in-memory、release で Upstash)
- 永続化(investigations)+ 枠消費は investigate feature の責務。実 provider は release
- 50 tests GREEN(累計)。実 OpenAI/Claude は release Phase2

## Decisions

- id: D20260527-128
  command: /flow:tdd
  phase: Step 0.3
  question: 連続実装 次対象
  chosen: _shared/ai（P2、db 依存✓）
  chosen_type: auto-recommended

- id: D20260527-129
  command: /flow:tdd
  phase: Phase1
  question: pii-scrub + cost
  chosen: scrubPII(正規表現 案A)+ estimateCost(token×.env 単価、prompt 本文非保持)
  chosen_type: auto-recommended
  context: SEC-003 送信前必須 + ログ非保持。論点-AI-002 案A。

- id: D20260527-130
  command: /flow:tdd
  phase: Phase2
  question: AiProvider interface + investigate
  chosen: interface(store=false 必須)+ investigate パイプライン(mock テスト)+ 注記強制 + 検索語サジェスト
  chosen_type: auto-recommended
  depends_on: D20260527-129

- id: D20260527-131
  command: /flow:tdd
  phase: Phase3
  question: rate-limit + フォールバック
  chosen: 横断 in-memory rate-limiter(SEC-004、release で Upstash)+ 失敗時フォールバック(自分でメモ)
  chosen_type: auto-recommended
  depends_on: D20260527-130

## 生成・更新ファイル
- src/lib/{pii-scrub,rate-limit}.ts + src/services/ai/{ai-provider,cost,investigate,disclaimer}.ts + ai.test.ts
- docs/_shared/ai/101_ai_IMPL_REPORT.md + 102_ai_UNIT_TEST_REPORT.md + INDEX / docs/INDEX / AI_LOG INDEX

## 学習・改善
- なし。ai 基盤は「唯一の送信口で scrub + store=false + コスト概算」を集約、永続化は feature、実 provider は release という分担を実証。
