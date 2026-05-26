# service-hub 連携（横断設計）

service-hub 連携(O48)。service-info エンドポイント(アプリ層指標を HUB が pull)。契約 SoT=service-hub。

## このフォルダに置くドキュメント

- `001_service-info_SPEC.md` — 仕様書
- `002_service-info_PLAN.md` — 実装計画書
- `estimate_YYYYMMDD.md` — 横断単位見積もり

## 関連

- 概念設計: `../../concept.md` §1.3.2（依存: _shared/db）
- 実装コード対応: §1.4 の対応表参照（横断は集約 → 分散実装になることが多い）
- 参照する機能: (運用連携、HUB が pull)
