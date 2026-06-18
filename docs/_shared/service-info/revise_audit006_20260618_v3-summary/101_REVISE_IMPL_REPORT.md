# 101 REVISE IMPL REPORT — service-info O48 v3 summary

## 実装 (TDD: RED → GREEN)
- **RED**: `service-info.test.ts` に v3 アサーション追加 (schemaVersion=3 / summary string ≤120字 / 固定文一致 / handler 経由で body.summary が流れる) → 2 fail。
- **GREEN**: `src/services/service-info/collect.ts`
  - `ServiceInfo.schemaVersion` 型を `1` → `3`、`summary?: string` を追加。
  - `SERVICE_SUMMARY` 定数 (concept §1 導出) を追加し ok/degraded 両 return で露出。
  - ファイル冒頭の契約コメントを v3 へ更新。
  - route.ts は無改変 (戻り値 verbatim 返却)。

## 検証
- `service-info.test.ts`: 18/18 green (route 経由の v3 + summary 露出含む)。
- 既存 route テストの `schemaVersion === 1` アサーションを v3 + summary 検証へ更新。
- フルスイート: **207 passed (30 files)** / `tsc --noEmit` OK / `vite build` OK。

## 変更ファイル
- src/services/service-info/collect.ts
- src/services/service-info/service-info.test.ts

## close 信号
ticket-status: implemented (HT-20260617-006)。未デプロイ改修ゆえ shipped は次回 `/flow:release` 再デプロイで。consumer 追従は O63 / service-hub PJ。
