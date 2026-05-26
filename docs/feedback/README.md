# フィードバック (feedback)

好き嫌い(👍/👎) + バグ報告ウィジェット (UC7, O40)。送信前 PII scrub(O28)。即時通知 + 将来 feedback-hub 連携。

## このフォルダに置くドキュメント

- `001_feedback_SPEC.md` — 仕様書（`/flow:feature` で生成）
- `002_feedback_PLAN.md` — 実装計画書（`/flow:feature` で生成）
- `003_feedback_UNIT_TEST.md` — 単体テスト計画（`/flow:feature` で生成）
- `004_feedback_E2E_TEST.md` — E2E テスト計画（`/flow:feature` で生成）
- `101_feedback_IMPL_REPORT.md` — 実装レポート（`/flow:tdd` で生成）
- `estimate_YYYYMMDD.md` — 機能単位見積もり（`/flow:estimate` で生成）

## 関連

- 概念設計: `../concept.md` §1.3.1（依存: _shared/db, _shared/auth）
- 全体見積: `../estimates/`
- 実装コード対応: `src/features/feedback/`（§1.4 参照）
