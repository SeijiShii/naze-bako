# 外部 AI 基盤（横断設計）

外部 AI 呼び出し基盤。AI クライアントラッパ(OpenAI gpt-4o-mini / Claude Haiku)、store=false、**送信前 PII scrub(O26)**、出典/概説注記付与、コストログ積算(§4.6.2)。API キーは server side のみ。

## このフォルダに置くドキュメント

- `001_ai_SPEC.md` — 仕様書
- `002_ai_PLAN.md` — 実装計画書
- `estimate_YYYYMMDD.md` — 横断単位見積もり

## 関連

- 概念設計: `../../concept.md` §1.3.2（依存: _shared/db）
- 実装コード対応: §1.4 の対応表参照（横断は集約 → 分散実装になることが多い）
- 参照する機能: investigate
