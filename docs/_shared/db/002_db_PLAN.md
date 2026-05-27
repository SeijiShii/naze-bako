# _shared/db 実装計画書

> **入力**: `./001_db_SPEC.md`, `../../concept.md` §1.4 / §4.3
> **最終更新**: 2026-05-27

---

## 1. 実装対象ファイル一覧（src/db/ + src/services/）

| ファイル | 責務 | 依存 | LOC 見積 |
|---|---|---|---|
| `src/db/schema.ts` | 全テーブル Drizzle 定義 + enum + index + `InferSelectModel`/`InferInsertModel` 型 export | drizzle-orm | ~220 |
| `src/db/client.ts` | Neon serverless driver 接続 + `drizzle()` インスタンス + `withTx` | drizzle-orm/neon-http, @neondatabase/serverless | ~40 |
| `src/db/owned-repo.ts` | **所有者強制リポジトリ**(`ownedRepo(table)` ファクトリ、user_id 強制) | schema, client | ~120 |
| `src/db/repositories/*.ts` | テーブル別ラッパ(questions/investigations/aiUsage/credits/pdfPurchases/donations/feedback) | owned-repo | ~30×7 |
| `drizzle.config.ts` | drizzle-kit 設定(migrations 出力先 / DATABASE_URL) | drizzle-kit | ~15 |
| `src/db/migrations/*.sql` | drizzle-kit generate 産物(初回スキーマ) | — | 生成物 |
| `.eslintrc`(rule 追記) | 機能コードからの `db`/`schema` 直接 user テーブルアクセス禁止(ownedRepo 強制) | eslint | ~20 |

> §1.4 では横断は `src/db` `src/services` に分散実装される想定に整合。

## 2. 実装 Phase 分割（/flow:tdd / /flow:tdd-phase 連携）

<!-- spec-review R1: プロジェクトツール雛形を db(最初の実装対象)に前倒し。UI app shell は questions に残す -->
### Phase 0: プロジェクトツール雛形（最初の実装対象として 1 回、O36/O37 の最小核）
- 対象: `package.json` / `tsconfig.json` / `vite.config.ts`(最小) / `vercel.json` / `drizzle.config.ts` / `.env.example`(DATABASE_URL 等) / `.github/workflows/ci.yml`(lint/typecheck/unit) / `scripts/dev.sh`(Neon dev branch + migrate) / `eslint`/`prettier` 設定
- ゴール: `npm install` + `npm run db:migrate` が通る土台（db が最初に実装されるため、ここで最小ツール基盤を起こす）
- 注: **UI app shell（ルーティング / AppShell / Vercel Functions の auth 配線）は questions の Phase 3.5** で別途（最初の UI feature の責務）。本 Phase 0 は「コードが動く土台」のみ。

### Phase 1 (RED→GREEN→IMPROVE): スキーマ定義 + 接続
- 対象: `schema.ts`(全テーブル) + `client.ts`
- テスト対象: スキーマの型推論 / enum 値 / migration 生成が通る / ローカル(or Neon dev branch)へ apply できる
- ゴール: `db:migrate` で全テーブルが作成される

### Phase 2: 所有者強制リポジトリ（SEC-001 の核）
- 対象: `owned-repo.ts` + `repositories/questions.ts`
- テスト対象: **他人の userId では 0 件 / 0 affected**、自分のは取得可、userId 未指定は型エラー(コンパイル時)
- ゴール: ownedRepo の全 CRUD が user スコープを強制(SEC-001 受け入れテスト)

### Phase 3: 残リポジトリ + 原子的操作
- 対象: investigations/aiUsage(consumeFree UPSERT)/credits(consume の原子的減算)/pdfPurchases/donations/feedback
- テスト対象: `consumeFree` 上限超過失敗 / `credits.consume` の残不足 409 / stripe_payment_id 一意による冪等 no-op
- ゴール: 枠・クレジット消費が並行下でも整合(check 制約 + 条件付き UPDATE)

### Phase 4: lint ガード + tx
- 対象: eslint rule(直接アクセス禁止) + `withTx`
- テスト対象: 違反 import で lint エラー / tx 内ロールバック
- ゴール: 所有者強制を回避する経路が CI で弾かれる

> cross-cutting のため app/api bootstrap(Phase 3.5)・E2E は本フォルダでは不要。統合は各 feature の E2E でカバー。

## 3. 依存関係順序
```mermaid
graph TD
  S[schema.ts] --> C[client.ts]
  C --> OR[owned-repo.ts]
  OR --> R[repositories/*]
  R --> L[eslint guard]
```

## 4. 既存ファイルへの影響
| ファイル | 変更内容 | リスク |
|---|---|---|
| (なし、新規基盤) | — | 低 |

## 5. 横断フォルダへの追加・変更
| 横断フォルダ | 追加・変更内容 |
|---|---|
| _shared/auth | users 行の作成/解決を auth が呼ぶ前提(本 PLAN は users スキーマのみ提供) |

## 6. リスク・注意点
- **所有者強制の漏れ(SEC-001)**: ownedRepo を作っても機能コードが `db` を直接使えば無意味 → **eslint ガードを必須**(Phase 4)。レビュー観点にも明記。
- **Neon コネクション**: Vercel Functions は短命。HTTP driver(`neon-http`)を基本、tx 必要箇所のみ WebSocket driver。
- **migration の不可逆**: 破壊的マイグレーションの実 DB apply は Class B(本 PLAN は SQL 生成まで、apply は実行時に確認)。

## 7. 完了の定義（DoD）
- [ ] 全 Phase 完了 / カバレッジ 行80% 分岐70%
- [ ] SEC-001 受け入れ: 他人データ 0 件 / 0 affected のテストが green
- [ ] eslint ガードで直接アクセスが検出される
- [ ] `db:migrate` でローカル/Neon dev branch にスキーマ適用成功
- [ ] cross-cutting のため E2E はスキップ(統合は feature 側 E2E でカバー)
- [ ] /flow:spec-review 通過

## 8. 更新履歴
| 日付 | 変更概要 | 実行者 |
|---|---|---|
| 2026-05-27 | 初版作成 | /flow:feature |
