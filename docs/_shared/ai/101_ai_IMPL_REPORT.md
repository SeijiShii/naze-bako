# 実装レポート: _shared/ai

## 実装日時
2026-05-27 11:35 (JST) / モード: feature (cross-cutting, 連続実装 対象4)

## 関連ドキュメント
001_ai_SPEC / 002_ai_PLAN / 003_ai_UNIT_TEST / [AI_LOG](../AI_LOG/D20260527_023_tdd__shared_ai.md)

## 変更一覧
### Phase 1: pii-scrub + cost
- `src/lib/pii-scrub.ts`: scrubPII(メール/電話/長番号/郵便を伏字、SEC-003 送信前必須、論点-AI-002 案A)
- `src/services/ai/cost.ts`: ratesFromEnv(.env 単価)+ estimateCost(token×単価、prompt 本文非保持)
### Phase 2: AiProvider interface + investigate
- `src/services/ai/ai-provider.ts`: interface(complete + store=false 必須 + maxOutputTokens)
- `src/services/ai/investigate.ts`: パイプライン(整形→scrub→complete(store=false)→注記→コスト概算)。永続化は investigate feature
- `src/services/ai/disclaimer.ts`: 概説/出典注記の強制付与 + 検索語サジェスト(論点-AI-001)
### Phase 3: rate-limit + フォールバック
- `src/lib/rate-limit.ts`: 横断 in-memory rate-limiter(SEC-004、release で Upstash 差し替え)
- investigate のフォールバック(provider 失敗/空出力 → 「自分でメモ」誘導、機能停止しない)

## 実装計画からの差分
| 項目 | 内容 |
|---|---|
| 設計判断 | investigate は usage/cost を返すのみ、investigations 永続化 + 枠消費は investigate feature(questionId 保有側)に分離(decouple) |
| 省略(委譲) | 実 OpenAI/Claude provider inject は release Phase2(実キー)。rate-limit の Upstash アダプタも release |
| 想定外 | なし |

## PR Description
### タイトル
_shared/ai: AI 調査基盤(PII scrub + store=false + コスト + レート + フォールバック)
### 概要
外部 AI を AiProvider interface に隠蔽。送信前 PII scrub・store=false 強制・概説注記・コスト概算・レート制限・フォールバックを唯一の送信口に集約。
### テスト
- 9 件 GREEN(scrub 2 + cost 3 + pipeline 3 + rate 1)。typecheck ✓ / lint ✓。実 provider は release
