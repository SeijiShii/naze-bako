# D20260527_017 — /flow:feature export（連続設計 対象12・最後）

**状態**: 完了
**コマンド**: /flow:feature（連続設計モード、P4 export を auto-pick）
**実行日**: 2026-05-27
**対象**: export（feature, P4）
**decision 範囲**: D20260527-100〜105

## 主要決定サマリ
- UC5 好奇心ノート PDF(¥100 買い切り)+ データ可搬性 CSV/JSON(無料、撤退対応 §4.7.5)
- CSV インジェクション対策(SEC-002)、所有者のみ出力(SEC-001)、O43 価格透明性
- 生成失敗で購入を消費しない(再生成可、課金公正)
- 論点-EXP-001(PDF 生成手段)/-002(保管/署名 URL)登録
- 生成: 001/002/003/004（Stripe スタブ、実課金は /flow:release）
- **連続設計モード 全 12 対象完了** → Phase 2 機能設計 完了

## decision ログ（append-only）

- id: D20260527-100
  question: 連続設計 次対象
  chosen: export
  chosen_type: auto-recommended
  context: P4 最後。questions/billing 依存解決済。

- id: D20260527-101
  question: export タグ
  chosen: [feature, auth-required, stateful(pdf_purchase)]
  chosen_type: auto-recommended

- id: D20260527-102
  question: SPEC(PDF + データ可搬性 + O43)
  chosen: PDF ¥100 買い切り + CSV/JSON 無料 + CSV エスケープ + 生成失敗で非消費。
  chosen_type: auto-recommended
  context: concept §1.1 UC5/§4.7.5/§3.1 SEC-002。生成手段/保管は論点へ。
  depends_on: [D20260527-060, D20260527-078]

- id: D20260527-103
  question: PLAN
  chosen: データ可搬性 → PDF 生成+購入連携 → エクスポート画面(O43) の 3 Phase。
  chosen_type: auto-recommended
  depends_on: D20260527-102

- id: D20260527-104
  question: UNIT_TEST
  chosen: CSV エスケープ(SEC-002)+所有者(SEC-001)100%。生成失敗→非消費、二重 webhook 冪等。
  chosen_type: auto-recommended
  depends_on: D20260527-103

- id: D20260527-105
  question: E2E_TEST
  chosen: PDF 購入(スタブ)→生成→DL + データ書き出し + O43 + 生成失敗非消費。視覚 L1/L2。
  chosen_type: auto-recommended
  depends_on: D20260527-102

## 生成・更新ファイル
- docs/export/001_SPEC / 002_PLAN / 003_UNIT_TEST / 004_E2E_TEST（新規）
- docs/export/INDEX.md / docs/INDEX.md / docs/AI_LOG/INDEX.md（更新）

## 学習・改善
- なし。エクスポートは「CSV インジェクション(SEC-002)」と「生成失敗で課金を消費しない公正性」が要点。連続設計モードで全 12 対象を完了。
