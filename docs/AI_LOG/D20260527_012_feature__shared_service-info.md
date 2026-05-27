# D20260527_012 — /flow:feature _shared/service-info（連続設計 対象7）

**状態**: 完了
**コマンド**: /flow:feature（連続設計モード、P2 _shared/service-info を auto-pick）
**実行日**: 2026-05-27
**対象**: _shared/service-info（cross-cutting, P2）
**decision 範囲**: D20260527-070〜075

## 主要決定サマリ
- `GET /api/service-info`(O48)を HUB が pull。MVP 最小 ServiceInfo(status/users/questions/investigations/errors)
- PII 非含有(集計のみ、SEC-003)+ トークン認証 + キャッシュ + レート制限(SEC-004)
- 契約 SoT=service-hub(論点-SVC-001、未確定なら最小で先行)
- 生成: 001/002/003（E2E スキップ、契約テストで担保）
- **P2 全 5 対象完了**(auth/ai/billing/legal/service-info)

## decision ログ（append-only）

- id: D20260527-070
  question: 連続設計 次対象
  chosen: _shared/service-info
  chosen_type: auto-recommended
  context: P2 最後。db 依存解決済。

- id: D20260527-071
  question: service-info タグ
  chosen: [cross-cutting, analytics]
  chosen_type: auto-recommended

- id: D20260527-072
  question: SPEC(エンドポイント/指標/契約)
  chosen: 最小 ServiceInfo + pull + PII 非含有 + トークン + キャッシュ/レート制限。
  chosen_type: auto-recommended
  context: concept §6 O48。契約は service-hub 追従=論点-SVC-001。
  depends_on: [D20260527-037]

- id: D20260527-073
  question: PLAN
  chosen: collect 集計 → エンドポイント+認証+キャッシュ+レート の 2 Phase。
  chosen_type: auto-recommended
  depends_on: D20260527-072

- id: D20260527-074
  question: UNIT_TEST
  chosen: 集計正確性 + PII 非含有 100% + 401/レート/キャッシュ境界。
  chosen_type: auto-recommended
  depends_on: D20260527-073

- id: D20260527-075
  question: E2E 要否(cross-cutting)
  chosen: スキップ。契約整合は型+契約テスト(HUB スキーマ確定後拡充)。
  chosen_type: auto-recommended
  depends_on: D20260527-072

## 生成・更新ファイル
- docs/_shared/service-info/001_service-info_SPEC.md / 002_..._PLAN.md / 003_..._UNIT_TEST.md（新規）
- docs/_shared/service-info/INDEX.md / docs/INDEX.md / docs/AI_LOG/INDEX.md（更新）

## 学習・改善
- なし。外部契約(service-hub)に追従するエンドポイントは「最小で先行 + 型明示 + 契約テスト」で drift を管理する方針を確認。
