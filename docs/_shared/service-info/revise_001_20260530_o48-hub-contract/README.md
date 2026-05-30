# 改修: O48 service-info を現契約 (HUB 共通シークレット + /api/hub/service-info + MAU) へ retrofit

- **issue / slug**: 001 / o48-hub-contract
- **実施日**: 2026-05-30
- **対象機能**: ../README.md (_shared/service-info)
- **基準 SPEC**: ../001_service-info_SPEC.md
- **改修要望**: release-pre full 監査 (AUDIT_20260530_1853, AUDIT-perspective-001 High) が検出した O48 contract drift + 未配線の解消。
  (1) `handler.ts`/`collect.ts` は実装済だが **route-api.ts に未配線 = エンドポイント到達不能 (404)**。
  (2) 旧契約 `SERVICE_INFO_TOKEN` (per-service 秘密) + 旧 path `/api/service-info` のまま。
  現契約 (perspectives O48, 2026-05-28 [D20528-002]): **`GET /api/hub/service-info` + 共通シークレット `HUB_SERVICE_INFO_SECRET` + `metrics[]` 自己申告 (MAU 含む)**。
- **状態**: 設計中

## このフォルダに置くドキュメント
- `001_REVISE_SPEC.md` — 変更仕様 (旧契約 vs 現契約)
- `002_REVISE_PLAN.md` — 変更計画 (collect/handler/route-api/entrypoint/env/test)
- `003_REVISE_UNIT_TEST.md` — 単体テスト計画
- `004_REVISE_E2E_TEST.md` — E2E / 結合テスト計画

## 関連
- 監査: ../../AUDIT_20260530_1853.md §3.1 AUDIT-perspective-001
- O48 SoT: ~/.claude/flow-data/perspectives.md O48_servicehub_serviceinfo_endpoint
- 次: `/flow:spec-review _shared/service-info` → `/flow:tdd _shared/service-info`
