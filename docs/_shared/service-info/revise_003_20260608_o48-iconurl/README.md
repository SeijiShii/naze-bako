# 改修: O48 v2 favicon-projection — producer に iconUrl を露出

- **issue / slug**: 003 / o48-iconurl
- **実施日**: 2026-06-08
- **対象機能**: ../README.md
- **基準 SPEC**: ../001__shared_service-info_SPEC.md
- **改修要望**: AUDIT-perspective-001 (High 契約 drift)。O48 v2 (favicon-projection、2026-05-28 改訂 CF-20260528-019) の `required_signals` に `iconUrl` が追加されたが、producer-side `ServiceInfo` 契約に未露出。O56 favicon (`public/favicon.svg`) 配置済 = 露出必須。service-hub が naze-bako のアイコンを pull できるよう、producer が絶対 URL の `iconUrl` を露出する。
- **状態**: 設計中

## このフォルダに置くドキュメント
- `001_REVISE_SPEC.md` — 変更仕様書（変更前 vs 変更後）
- `002_REVISE_PLAN.md` — 変更計画書
- `003_REVISE_UNIT_TEST.md` — 単体テスト計画
- `004_REVISE_E2E_TEST.md` — E2E テスト計画
- `101_REVISE_IMPL_REPORT.md` — 実装レポート（/flow:tdd）

## 関連
- 過去の改修: ../revise_001_20260530_o48-hub-contract/（O48 初回配線）, ../revise_002_20260607_servicehub-revenue-metric/
- 監査: ../../AUDIT_20260608_1412.md#audit-perspective-001
