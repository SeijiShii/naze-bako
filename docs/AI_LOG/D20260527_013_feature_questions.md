# D20260527_013 — /flow:feature questions（連続設計 対象8）

**状態**: 完了
**コマンド**: /flow:feature（連続設計モード、P3 questions を auto-pick）
**実行日**: 2026-05-27
**対象**: questions（feature, P3, 基盤=他機能から参照）
**decision 範囲**: D20260527-076〜081

## 主要決定サマリ
- 問い CRUD + 状態遷移(未調査/解決済み/もやもや)+ タグ + 楽観的 UI
- SEC-001(ownedRepo 他人404)+ SEC-002(Zod 検証 + 出力 sanitize)を全 API に適用
- **データ引き継ぎ journey の E2E owner**(ゲスト投稿→連携→保持)
- 最初の UI feature のため Phase 3.5 で app/api bootstrap(O35/O36/O37)を実施
- 視覚 L1/L2 + 煽りバッジなし検証。Level 3 は /flow:design レビューで代替
- 論点-Q-001(タグ入力)/-002(既定ソート)登録
- 生成: 001/002/003/004（feature のため E2E あり）

## decision ログ（append-only）

- id: D20260527-076
  question: 連続設計 次対象
  chosen: questions
  chosen_type: auto-recommended
  context: P3 基盤(investigate/reflection/export が参照)。コア機能。

- id: D20260527-077
  question: questions タグ
  chosen: [feature, auth-required, stateful]
  chosen_type: auto-recommended

- id: D20260527-078
  question: SPEC(UC/API/検証/状態)
  chosen: UC1 貯める(楽観 UI)/UC3 スッキリ + 一覧/編集/削除。ownedRepo + Zod + sanitize。
  chosen_type: auto-recommended
  context: concept §1.1/§5/§3.1。タグ入力/既定ソートは論点へ。
  depends_on: [D20260527-037, D20260527-048, D20260527-031]

- id: D20260527-079
  question: PLAN(Phase + bootstrap)
  chosen: API+Zod+所有者 → 一覧+楽観 UI → 詳細+遷移。Phase 3.5 で初回 app/api bootstrap。
  chosen_type: auto-recommended
  context: 最初の UI feature のため雛形・CI・dev.sh を bootstrap。以降の feature は再利用。
  depends_on: D20260527-078

- id: D20260527-080
  question: UNIT_TEST
  chosen: 実 DB(所有者強制)+ Testing Library(楽観 UI)。SEC-001/002 100%。
  chosen_type: auto-recommended
  depends_on: D20260527-079

- id: D20260527-081
  question: E2E_TEST(feature=必須)
  chosen: CRUD+状態遷移+**データ引き継ぎ owner**+視覚 L1/L2。AI/Stripe スタブ。Level3 は design レビュー代替。
  chosen_type: auto-recommended
  context: auth のデータ引き継ぎ journey を本 feature が owner 検証(最初にデータを作る)。
  depends_on: D20260527-078

## 生成・更新ファイル
- docs/questions/001_SPEC / 002_PLAN / 003_UNIT_TEST / 004_E2E_TEST（新規）
- docs/questions/INDEX.md / docs/INDEX.md / docs/AI_LOG/INDEX.md（更新）

## 学習・改善
- なし。最初の UI feature が app/api bootstrap を負う(O35-O37)責務を PLAN Phase 3.5 に明示。
