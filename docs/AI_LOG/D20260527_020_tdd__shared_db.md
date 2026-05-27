# D20260527_020 — /flow:tdd _shared/db（連続実装 対象1）

**状態**: 完了
**コマンド**: /flow:tdd（連続実装モード、P1 _shared/db を auto-pick）
**実行日**: 2026-05-27
**対象**: _shared/db（cross-cutting, P1）
**decision 範囲**: D20260527-113〜118

## 主要決定サマリ
- テスト環境: node v22.11.0 / Vitest / pglite(WASM Postgres、no-key)で実 SQL 検証
- Phase 0(雛形、spec-review R1 前倒し)→1(schema/client)→2(ownedRepo/ownedAggregate/tx)→3(consumeFree/credits 原子操作)→4(SEC-001 eslint ガード)
- 14 tests GREEN / typecheck ✓ / lint ✓ / ガード発火確認 ✓
- 生成: 101/102 + src/db/* + 雛形一式

## decision ログ（append-only）

- id: D20260527-113
  question: 連続実装 対象選定 + テスト環境
  chosen: _shared/db(P1 依存なし)。Vitest + pglite(no-key・Class A で SEC-001/制約/冪等を実 SQL 検証)
  chosen_type: auto-recommended
  context: 実 Postgres/Neon は実キー要 → pglite(WASM)で所有者強制・check・UNIQUE・tx を検証。実 Neon は /flow:release スモーク。

- id: D20260527-114
  question: Phase 0 bootstrap の範囲(spec-review R1)
  chosen: プロジェクトツール雛形(package.json/tsconfig/vitest/drizzle/eslint/CI/dev.sh)を db に前倒し。UI shell は questions。
  chosen_type: auto-recommended
  depends_on: D20260527-109

- id: D20260527-115
  question: client の DB 型(ドライバ非依存)
  chosen: PgDatabase 基底の DB 型。本番 Neon HTTP(lazy import)、dev/test pglite。withTx は pglite/Pool 前提(Neon HTTP は interactive tx 非対応)
  chosen_type: auto-recommended
  context: 厳格 TS で drizzle 動的テーブル型が緩く、境界で限定 any(eslint-disable 明示)+ 公開 API 型維持。

- id: D20260527-116
  question: SEC-001 所有者強制の実装(Phase 2)
  chosen: ownedRepo 全メソッド user_id AND 強制 + ownedAggregate(R2)。実 pglite で他人データ 0 件/0 affected を検証
  chosen_type: auto-recommended
  depends_on: [D20260527-116b は無し, D20260527-110]

- id: D20260527-117
  question: 原子的消費・冪等(Phase 3)
  chosen: consumeFree=ON CONFLICT DO UPDATE setWhere(上限内のみ)/ credits.grant=stripe UNIQUE 冪等 / consume=条件付き UPDATE(超過売りなし)
  chosen_type: auto-recommended
  context: billing/investigate の整合の核。pglite で上限/冪等/残ゼロを検証。

- id: D20260527-118
  question: SEC-001 eslint ガード(Phase 4)
  chosen: features/* から @/db/schema・client・owned-repo の直接 import を no-restricted-imports で禁止。違反で lint error 発火を確認
  chosen_type: auto-recommended
  depends_on: D20260527-116

## 生成・更新ファイル
- src/db/{schema,client,owned-repo}.ts + repositories/{questions,ai-usage,credits,index}.ts + migrations
- src/test/pglite.ts + owned-repo.test.ts + consume.test.ts
- package.json/tsconfig/vitest/drizzle/eslint/.env.example/scripts/dev.sh/.github/*
- docs/_shared/db/101_db_IMPL_REPORT.md + 102_db_UNIT_TEST_REPORT.md
- docs/_shared/db/INDEX.md / docs/INDEX.md / docs/AI_LOG/INDEX.md

## metrics
- target: _shared/db / phases: 5(0-4) / tests: 14 GREEN / files 生成: ~22 / 実装 LOC(概算): ~750(src) + テスト ~250
- 実装メトリクス初蓄積(STATS.md 連動は次回 estimate 校正で活用)

## 学習・改善
- なし。greenfield の最初の target が Phase 0 でツール雛形を起こす(spec-review R1)流れを実証。pglite が no-key で SEC-001/制約/冪等の実 SQL 検証に有効。
