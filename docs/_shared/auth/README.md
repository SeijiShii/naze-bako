# 認証基盤（横断設計）

認証基盤(ゲスト/段階的認証)。Clerk Anonymous → アカウント連携、データ引き継ぎ(O22)。匿名 vs 検証済の区別(無料枠ロジックに使用)。

## このフォルダに置くドキュメント

- `001_auth_SPEC.md` — 仕様書
- `002_auth_PLAN.md` — 実装計画書
- `estimate_YYYYMMDD.md` — 横断単位見積もり

## 関連

- 概念設計: `../../concept.md` §1.3.2（依存: _shared/db）
- 実装コード対応: §1.4 の対応表参照（横断は集約 → 分散実装になることが多い）
- 参照する機能: questions, investigate, feedback
