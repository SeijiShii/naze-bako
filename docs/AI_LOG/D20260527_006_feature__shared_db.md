# D20260527_006 — /flow:feature _shared/db（連続設計モード 対象1）

**状態**: 完了
**コマンド**: /flow:feature（引数なし=連続設計モード、優先度1 で _shared/db を auto-pick）
**実行日**: 2026-05-27
**対象**: _shared/db（cross-cutting, P1, 基盤）
**decision 範囲**: D20260527-035〜040

## 主要決定サマリ
- 連続設計の最優先対象 = _shared/db（依存なし、全機能の基盤）
- タグ: cross-cutting / auth-required(SEC-001 所有者強制) / stateful(question 状態)
- データモデルは concept §5.1 を確定スキーマ化（8 テーブル + enum + index + UNIQUE 冪等）
- SEC-001 を **ownedRepo（所有者強制リポジトリ層）+ eslint ガード** として中核設計
- E2E はスキップ（cross-cutting、統合は feature 側 E2E）
- 生成: 001_db_SPEC / 002_db_PLAN / 003_db_UNIT_TEST

## decision ログ（append-only）

- id: D20260527-035
  question: 連続設計モードの次対象選定
  chosen: _shared/db
  chosen_type: auto-recommended
  context: concept §1.3.4 優先度 P1 + 依存なし。全機能から参照される基盤のため最初に設計。

- id: D20260527-036
  question: _shared/db の機能性質タグ
  chosen: [cross-cutting, auth-required(所有者強制), stateful(question.status)]
  chosen_type: auto-recommended
  context: README/concept §3.1 SEC-001 + §5.1 から自動推定。UI なし＝cross-cutting、所有者強制が中核。

- id: D20260527-037
  question: SPEC 中核（提供インターフェース/データモデル/エラー/NFR）
  chosen: |
    ownedRepo を SEC-001 集約実装として定義。8 テーブルを確定スキーマ化（users/questions/
    investigations/ai_usage/credits/pdf_purchases/donations/feedback）。stripe_payment_id UNIQUE で
    webhook 冪等、credits.remaining check 制約、所有者強制は全 user テーブルで user_id NOT NULL + WHERE 強制。
  chosen_type: auto-recommended
  context: concept §5.1 が全エンティティ確定済のため Class A で導出。未確定2点（ID 方式/匿名行作成）は §8 論点-DB-001/002 へ。
  depends_on: [D20260527-031, D20260527-036]

- id: D20260527-038
  question: PLAN（ファイル構成 + Phase 分割）
  chosen: schema/client/owned-repo/repositories/eslint ガード。Phase1 スキーマ→Phase2 所有者強制→Phase3 原子的操作→Phase4 lint ガード+tx
  chosen_type: auto-recommended
  context: §1.4 の src/db・src/services 分散実装に整合。SEC-001 漏れ防止に eslint ガードを必須 Phase 化。
  depends_on: D20260527-037

- id: D20260527-039
  question: UNIT_TEST（Mock 方針 + カバレッジ）
  chosen: 実 Postgres(ローカル/Neon dev branch)を基本。所有者強制 100%、並行 consumeFree / check 制約 / UNIQUE 冪等を実 DB で検証。行80/分岐70。
  chosen_type: auto-recommended
  context: 所有者強制・原子性・UNIQUE は pure mock で担保不能 → 実 DB テスト。
  depends_on: D20260527-038

- id: D20260527-040
  question: E2E_TEST の要否（cross-cutting）
  chosen: スキップ（統合は各 feature の E2E でカバー、PLAN DoD に明記）
  chosen_type: auto-recommended
  context: DB 層はユーザー操作なし。統合検証は questions/investigate 等の E2E が担う。
  depends_on: D20260527-037

## 生成・更新ファイル
- docs/_shared/db/001_db_SPEC.md / 002_db_PLAN.md / 003_db_UNIT_TEST.md（新規）
- docs/_shared/db/INDEX.md / docs/INDEX.md / docs/AI_LOG/INDEX.md（更新）

## 学習・改善
- なし。cross-cutting + auth-required が重なる基盤では SEC 集約実装（ownedRepo + lint ガード）を SPEC/PLAN 両方に明記すると後続 feature が踏襲しやすい点を確認。
