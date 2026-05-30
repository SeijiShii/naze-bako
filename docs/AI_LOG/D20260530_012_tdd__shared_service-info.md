# D20260530_012 — /flow:tdd _shared/service-info (revise O48 retrofit 実装)

**状態**: 完了
**コマンド**: /flow:tdd _shared/service-info (revise モード、/flow:auto §3.0c シューティング)
**実行日**: 2026-05-30 19:11
**decision 範囲**: D20260530-038〜
**依存**: D20260530_011 (revise 設計) / AUDIT_20260530_1853 §3.1

## サマリ
- revise_001_o48-hub-contract の設計を TDD で実装。3 Phase (collect / route / entrypoint) すべてメイン直接 (軽〜中)。
- service-info unit 5→12、full unit **170→177 passed**。typecheck 0 / build clean。
- required_signals (`HUB_SERVICE_INFO_SECRET` + `/api/hub/service-info`) grep 両ヒット = O48 契約 drift 解消。

## Decisions

- id: D20260530-038
  question: Phase 軽重判定
  chosen: 全 3 Phase メイン直接 (各 ≤3 ファイル、契約明確)。collect/route/entrypoint
  chosen_type: auto-recommended
  context: 既存ファイル retrofit、設計判断は revise で解決済

- id: D20260530-039
  question: 配線方式の PLAN からの差分
  chosen: routeApi 分岐でなく共有関数 route.ts を両 entrypoint が呼ぶ方式。handler.ts は修正でなく削除 (db 捕捉 stale 回避)
  chosen_type: auto-recommended
  context: routeApi はヘッダ非保持 + service-info は user ctx 非依存。共有関数の方が drift-safe かつ簡潔 (101 §差分に記録)

- id: D20260530-040
  question: 全テスト結果
  chosen: full unit 177 passed (170→177)、typecheck 0 / build clean
  chosen_type: auto-recommended
  context: service-info 12 + 既存維持。回帰なし

## 生成・更新ファイル
- src/services/service-info/{collect.ts,route.ts(新),service-info.test.ts}、handler.ts(削除)
- api/[...path].ts / src/dev-api/server.ts / vite.config.ts / .env.example
- docs/_shared/service-info/revise_001_*/{101_REVISE_IMPL_REPORT,102_REVISE_UNIT_TEST_REPORT,INDEX}.md
- docs/AI_LOG/D20260530_012_tdd__shared_service-info.md (本ファイル)

## 学習・改善
- 「実装あり」を required_signals AND マッチ + ルート配線で判定する audit #4 の妥当性を実証 (handler 実装済でも未配線=機能せず)。
- 次: redeploy 前に release-pre 再々監査 (O48 解消確認) → /flow:secure (新 endpoint surface) → fresh → P4.7 redeploy。
