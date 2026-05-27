# 実装レポート: _shared/db

## 実装日時
2026-05-27 10:00 (JST)

## モード
feature (cross-cutting, 連続実装モード 対象1)

## 関連ドキュメント
- 001_db_SPEC.md / 002_db_PLAN.md / 003_db_UNIT_TEST.md
- [AI_LOG](../AI_LOG/D20260527_020_tdd__shared_db.md)
- spec-review R1(bootstrap 前倒し)/ R2(ownedAggregate)反映済

## 注意事項
ファイルパス・行番号は実装日時時点。以後の変更でずれ得る。

## 変更一覧

### Phase 0: プロジェクトツール雛形（spec-review R1 前倒し）
- `package.json` / `tsconfig.json` / `vitest.config.ts` / `drizzle.config.ts` / `eslint.config.js`(eslint9+typescript-eslint flat) / `.env.example`(SECRET は VITE_ 不可を明記)
- `scripts/dev.sh`(O36 launcher、DB マイグレ + smoke)/ `.github/workflows/ci.yml`(typecheck/lint/test/audit、O37)/ `.github/dependabot.yml`
- 依存: drizzle-orm + @neondatabase/serverless / dev: @electric-sql/pglite, vitest, drizzle-kit, typescript, eslint, typescript-eslint, coverage-v8

### Phase 1: スキーマ + 接続
- `src/db/schema.ts`: 8 テーブル(users/questions/investigations/ai_usage/credits/pdf_purchases/donations/feedback)+ enum + index + UNIQUE(stripe_payment_id 冪等)+ check(credits.remaining>=0)+ 複合 PK(ai_usage)。`InferSelect/Insert` 型 export
- `src/db/client.ts`: ドライバ非依存 `DB` 型(PgDatabase 基底)。本番=Neon HTTP(`createNeonDb`、DATABASE_URL server side)、dev/test=pglite
- `src/db/migrations/0000_*.sql`: drizzle-kit generate 産物

### Phase 2: 所有者強制リポジトリ（SEC-001 核）
- `src/db/owned-repo.ts`: `ownedRepo`(findMany/findOne/insert/update/remove、全メソッド user_id を必ず AND)+ `ownedAggregate`(count/groupCount/timeBucket、R2/P17 代替値)+ `withTx`
- `src/db/repositories/questions.ts`: questionsRepo/questionsAggregate

### Phase 3: 原子的消費・冪等付与
- `src/db/repositories/ai-usage.ts`: `consumeFree`(INSERT...ON CONFLICT DO UPDATE...setWhere で上限内のみ増加、超過は null)+ `used`
- `src/db/repositories/credits.ts`: `grant`(stripe_payment_id 冪等、二重 webhook 吸収)+ `consume`(最古行を条件付き UPDATE で原子減算、残ゼロ null)+ `remainingTotal`
- `src/db/repositories/index.ts`: バレル(investigations/pdf は ownedRepo、donations/feedback は nullable のため対象外と明記)

### Phase 4: SEC-001 eslint ガード
- `eslint.config.js`: `src/features/**` から `@/db/schema` `@/db/client` `**/db/owned-repo` の直接 import を `no-restricted-imports` で禁止 → ownedRepo 経由を強制。違反ファイルで lint error 発火を確認

## 実装計画からの差分
| 項目 | 内容 |
|---|---|
| 計画にない追加 | なし（spec-review R1/R2 は設計に反映済を実装） |
| 省略 | investigations/pdf の専用 repo は ownedRepo 薄ラッパに集約(index.ts)。donations/feedback repo は consuming domain(billing/feedback)実装時に。Neon 本番接続の実キー検証は /flow:release |
| 想定外と対処 | 厳格 TS(noUncheckedIndexedAccess)で drizzle 動的テーブル型が緩く、境界で限定的 any(eslint-disable 明示)+ 公開 API は型維持。Neon HTTP は interactive tx 非対応のため withTx は pglite/Pool 前提(release で Pool 配線) |

## PR Description
### タイトル
_shared/db: 確定スキーマ + 所有者強制リポジトリ(SEC-001) + 原子的消費
### 概要
全機能の基盤となる DB 層。Neon/pglite 両対応、SEC-001 所有者強制を ownedRepo + eslint ガードで二重担保、課金整合(冪等付与・超過売りなし)を実 Postgres で検証。
### 変更内容
- 8 テーブル確定スキーマ + マイグレーション
- ownedRepo/ownedAggregate(所有者強制 CRUD + 集計)
- consumeFree/credits.grant・consume(原子的・冪等)
- SEC-001 eslint ガード
### テスト
- 14 件 GREEN(SEC-001 所有者強制 8 + 原子消費/冪等 6)。typecheck ✓ / lint ✓ / ガード発火 ✓
