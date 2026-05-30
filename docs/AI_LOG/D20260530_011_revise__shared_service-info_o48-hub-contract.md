# D20260530_011 — /flow:revise _shared/service-info (O48 現契約 retrofit)

**状態**: 完了 (設計)
**コマンド**: /flow:revise _shared/service-info (/flow:auto §3.0c drift シューティング、AUDIT-perspective-001 High)
**実行日**: 2026-05-30
**decision 範囲**: D20260530-034〜
**依存**: feature_service-info (001_SPEC) / AUDIT_20260530_1853 §3.1 / perspectives O48 [D20528-001/002]

## サマリ
- O48 service-info を現契約へ retrofit する設計 4 文書を生成。
- 旧 (`/api/service-info` 未配線 + `SERVICE_INFO_TOKEN` per-service + 旧 schema) → 新 (`/api/hub/service-info` + `HUB_SERVICE_INFO_SECRET` 共通秘密 + `metrics[]` 自己申告 (MAU 含む) + 共有ルータ配線)。
- 既存コンシューマ不在 (旧 path 未配線=404) のため clean cutover、後方互換破壊なし、DB マイグレーション不要。

## Decisions

- id: D20260530-034
  question: 改修要望の確定
  chosen: AUDIT-perspective-001 (O48 未配線+契約drift High) を retrofit。path/秘密/schema/MAU/配線を現契約へ
  chosen_type: auto-recommended
  context: release-pre full 監査の drift シューティング (Class A)

- id: D20260530-035
  question: 配線方式 (service-info はユーザー ctx 非依存)
  chosen: routeApi 冒頭 (ctx 使用前) で /api/hub/service-info 分岐。RouteDeps に hubServiceInfoSecret(expected)+hubProvidedSecret(req header) を追加。entrypoint (api/[...path].ts + dev-api/server.ts) で Authorization Bearer を抽出し注入。共有ルータ経由で dev/prod drift 防止
  chosen_type: auto-recommended
  context: guest 同様にユーザー認証経路の外。route-api.ts が dev/prod 共有 SoT

- id: D20260530-036
  question: MAU の定義 (自己申告)
  chosen: 直近30日に questions 作成 or investigation 実行した distinct userId 数。questions/investigations の (userId,createdAt desc) index 利用、PII 非含
  chosen_type: auto-recommended
  context: [D20528-002] HUB は service-info 申告 MAU を採用。アクティブ = 主要アクションの実行者

- id: D20260530-037
  question: 後方互換・マイグレーション
  chosen: 非互換だが旧 path 未配線=既存コンシューマ無し → clean cutover (破壊なし)。DB 変更無 = MIGRATION 文書不要。env は SERVICE_INFO_TOKEN→HUB_SERVICE_INFO_SECRET (release で本番設定)
  chosen_type: auto-recommended
  context: drift retrofit、ユーザー無影響

## 生成・更新ファイル
- docs/_shared/service-info/revise_001_20260530_o48-hub-contract/{README,INDEX,001_REVISE_SPEC,002_REVISE_PLAN,003_REVISE_UNIT_TEST,004_REVISE_E2E_TEST}.md
- docs/AI_LOG/D20260530_011_revise__shared_service-info_o48-hub-contract.md (本ファイル)

## 学習・改善
- audit #4 の「実装あり判定」はファイル存在でなく **required_signals AND マッチ + ルート配線**で行うべき教訓を本 retrofit が実証 (handler 実装済でも未配線=機能せず)。
- 次: `/flow:tdd _shared/service-info` で Phase1(collect)→Phase2(route)→Phase3(entrypoint) 実装。
