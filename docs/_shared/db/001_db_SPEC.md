# _shared/db 仕様書（DB スキーマ・横断基盤）

> **役割**: Neon(Postgres) + Drizzle のスキーマ・マイグレーション・**所有者強制クエリラッパ**(Neon は RLS 非対応)を全機能へ提供する横断基盤。
> **タグ**: `cross-cutting`, `auth-required`(所有者強制 SEC-001), `stateful`(question/purchase の状態)
> **最終更新**: 2026-05-27
> **入力アーティファクト**: `../../concept.md`(§3.1 SEC / §5 データ設計 / §4.3 リソース), `./README.md`

---

## 1. 提供インターフェース（cross-cutting のため UC でなくインターフェース）

DB 層が他機能へ提供する中核は **(a) Drizzle スキーマ/型** と **(b) 所有者強制リポジトリ層** の 2 つ。

### 1.1 所有者強制リポジトリ層（SEC-001 の集約実装）

> concept §3.1 [SEC-001]: Neon は RLS 非対応のため、**全 user スコープのクエリで `user_id` を強制する単一の集約レイヤ**を設け、各 API が生クエリで所有者条件を書き忘れる経路を作らない。

| 提供インターフェース | シグネチャ(例示) | 期待動作 |
|---|---|---|
| `ownedRepo(table)` | `(table) => { findMany(userId, where?), findOne(userId, id), insert(userId, values), update(userId, id, patch), softDelete(userId, id) }` | 全メソッドが `eq(table.userId, userId)` を**必ず**AND 結合。userId 省略は型エラー。他人の行は 0 件 / null を返す(404 相当)、更新・削除は 0 行 affected |
| `ownedAggregate(table)` | `(table) => { count(userId, where?), groupCount(userId, byColumn, where?), timeBucket(userId, dateCol, unit, where?) }` | <!-- spec-review R2: reflection の所有者強制集計のため追加(P17 集計契約) -->集計クエリも `eq(table.userId, userId)` を**必ず**強制。reflection の件数/テーマ集計/時系列で使用。0 件は空配列/0 を返す(null でなく代替値、P17) |
| `db`(生 Drizzle) | `drizzle(neonClient, { schema })` | 所有者概念のないテーブル(なし)・マイグレーション・集計専用。**機能コードからの直接 user テーブルアクセスは lint で禁止**(ownedRepo 経由を強制) |
| `withTx(fn)` | `(fn: (tx) => Promise<T>) => Promise<T>` | トランザクション境界(課金の credit 消費 + investigation 記録など整合が要る箇所) |

### 1.2 スキーマ/型のエクスポート
- 各テーブルの Drizzle テーブル定義 + `InferSelectModel` / `InferInsertModel` 型を `src/db/schema.ts` から export。機能はこの型を参照(独自の重複型を作らない)。

## 2. 入出力

### 2.1 提供 API（リポジトリ関数、抜粋）
| 関数 | 入力 | 出力 | 備考 |
|---|---|---|---|
| `questions.findMany` | `userId, { status?, tag?, limit, cursor }` | `Question[]` | 自分の問いのみ。ページング(cursor=created_at+id) |
| `questions.insert` | `userId, { title, body?, tags? }` | `Question`(status=unexplored) | 楽観的 UI 用に即返却 |
| `investigations.insert` | `userId, { questionId, prompt, provider, response, tokens... }` | `Investigation` | コスト積算行を伴う |
| `aiUsage.consumeFree` | `userId, periodKey` | `{ remaining }` | 原子的に free_used++(上限超過は失敗) |
| `credits.consume` | `userId` | `{ remaining }` | remaining>0 を原子的に減算 |
| `feedback.insert` | `userId?, { type, payload(scrub済), context }` | `Feedback` | 匿名可(userId nullable) |

### 2.2 副作用
- DB 書き込み: 全テーブル。マイグレーションは drizzle-kit が生成・適用。
- 外部呼び出し: なし(DB 層は AI/Stripe を呼ばない。呼び出しは _shared/ai, _shared/billing)。
- イベント発火: なし。

## 3. データモデル（concept §5.1 を確定スキーマ化）

> 全テーブル PK は `id`(text/uuid)。タイムスタンプは `timestamptz`。user スコープ列は `user_id` を NOT NULL(匿名許容テーブルを除く)。

### 3.1 新規エンティティ

| エンティティ | フィールド | 型 | 制約 | 備考 |
|---|---|---|---|---|
| **users** | id | text(uuid) PK | | アプリ内ユーザー |
| | clerk_user_id | text | UNIQUE NOT NULL | Clerk(匿名含む)の subject |
| | is_verified | boolean | NOT NULL default false | 匿名=false / アカウント連携=true(無料枠ロジック) |
| | created_at | timestamptz | NOT NULL default now() | |
| **questions** | id | text(uuid) PK | | |
| | user_id | text FK→users.id | NOT NULL, index | 所有者 |
| | title | text | NOT NULL, 1–200 | 問い(タイトルだけでも可) |
| | body | text | NULL, ≤4000 | 任意の補足 |
| | status | enum(`unexplored`/`resolved`/`mulling`) | NOT NULL default unexplored | §6.2 状態遷移 |
| | tags | text[] | NOT NULL default '{}' | 自由タグ(≤10件・各≤30字) |
| | resolution_note | text | NULL, ≤1000 | 「分かったこと」一言 |
| | created_at | timestamptz | NOT NULL default now() | index(一覧 desc) |
| | resolved_at | timestamptz | NULL | resolved 遷移時に設定 |
| **investigations** | id | text(uuid) PK | | AI 調査記録 |
| | question_id | text FK→questions.id | NOT NULL, index | |
| | user_id | text FK→users.id | NOT NULL, index | 所有者(冗長保持で所有者強制を簡素化) |
| | prompt | text | NOT NULL | **PII scrub 済**(送信前、SEC-003) |
| | ai_provider | text | NOT NULL | `gpt-4o-mini`/`claude-haiku` |
| | ai_response | text | NOT NULL | |
| | disclaimer_shown | boolean | NOT NULL default true | 概説/出典注記の提示 |
| | user_summary | text | NULL | 自分の言葉での要約 |
| | input_tokens | integer | NOT NULL default 0 | コスト積算 |
| | output_tokens | integer | NOT NULL default 0 | |
| | cost_estimate | numeric(10,5) | NOT NULL default 0 | トークン×単価(.env) |
| | created_at | timestamptz | NOT NULL default now() | |
| **ai_usage** | user_id | text FK→users.id | NOT NULL | 複合 PK(user_id, period_type, period_key) |
| | period_type | enum(`monthly`/`lifetime`) | NOT NULL | 検証済=monthly / 匿名=lifetime |
| | period_key | text | NOT NULL | 例 `2026-05` or `lifetime` |
| | free_used | integer | NOT NULL default 0 | 消費した無料回数 |
| | updated_at | timestamptz | NOT NULL default now() | |
| **credits** | id | text(uuid) PK | | 買い切り(**無期限**) |
| | user_id | text FK→users.id | NOT NULL, index | |
| | kind | enum(`ai_investigation`) | NOT NULL | 将来拡張余地 |
| | total | integer | NOT NULL default 10 | 1 パック=10 |
| | remaining | integer | NOT NULL, ≥0 (check) | 失効日なし |
| | stripe_payment_id | text | UNIQUE NOT NULL | 冪等性(webhook 二重防止) |
| | created_at | timestamptz | NOT NULL default now() | |
| **pdf_purchases** | id | text(uuid) PK | | |
| | user_id | text FK→users.id | NOT NULL, index | |
| | stripe_payment_id | text | UNIQUE NOT NULL | 冪等性 |
| | status | enum(`paid`/`generated`) | NOT NULL default paid | |
| | export_url | text | NULL | 生成後の取得 URL(署名/期限付き) |
| | created_at | timestamptz | NOT NULL default now() | |
| **donations** | id | text(uuid) PK | | 投げ銭(機能アンロックなし) |
| | user_id | text FK→users.id | NULL | **ゲスト可(nullable)** |
| | stripe_payment_id | text | UNIQUE NOT NULL | 冪等性 |
| | amount | integer | NOT NULL default 100 | 円 |
| | created_at | timestamptz | NOT NULL default now() | |
| **feedback** | id | text(uuid) PK | | |
| | user_id | text FK→users.id | NULL | 匿名可 |
| | type | enum(`reaction`/`bug`) | NOT NULL | 👍/👎 or バグ報告 |
| | payload | jsonb | NOT NULL | **PII scrub 済**(SEC-003/O40) |
| | context | jsonb | NOT NULL | route/version/UA(PII 除外) |
| | created_at | timestamptz | NOT NULL default now() | |

### 3.2 インデックス / 一意制約（要点）
- `questions(user_id, created_at desc)` 複合(一覧)、`questions(user_id, status)`(絞り込み)
- `investigations(user_id, created_at desc)`、`investigations(question_id)`
- `ai_usage` PK = (user_id, period_type, period_key)（UPSERT 用）
- `credits/pdf_purchases/donations(stripe_payment_id)` UNIQUE = **webhook 冪等性の要**

## 4. バリデーション + エラーケース

### 4.1 バリデーション（DB 制約 + アプリ層 Zod は各 feature が担保、SEC-002）
| 対象 | ルール | エラー |
|---|---|---|
| title | NOT NULL / 1–200 字 | 400 入力エラー |
| tags | ≤10 件 / 各 ≤30 字 | 400 |
| credits.remaining | ≥0(check 制約) | 23514 → 409(残高不足) |
| stripe_payment_id | UNIQUE | 重複 webhook は no-op(冪等) |

### 4.2 エラーケース
| ID | 条件 | 状態 | 表示 | ログ |
|---|---|---|---|---|
| E-01 | 他人の行を find/update | 0 件 / 0 affected → 404 相当 | 「見つかりませんでした」 | userId mismatch(値はマスク) |
| E-02 | 無料枠超過 consumeFree | 失敗(残 0) | 上位で買い切り導線 | info |
| E-03 | credit 残不足 consume | 409 | 「追加回数がありません」 | info |
| E-04 | 接続断/タイムアウト | 503 | 「うまくいきませんでした」 | error(PII なし、SEC-003) |
| E-05 | 一意制約違反(webhook 二重) | 冪等 no-op | (ユーザー無影響) | info |

## 5. 機能固有 NFR + 連携

### 5.1 NFR
| 項目 | 目標 | 根拠 |
|---|---|---|
| 問い CRUD | < 300ms p95(concept §3) | index 設計で担保 |
| 接続 | Neon serverless driver(HTTP/WebSocket)、コネクション枯渇回避 | Vercel Functions 短命実行 |
| 所有者強制 | **生クエリでの user スコープ漏れ 0**(SEC-001) | ownedRepo 経由 + lint ガード |

### 5.2 連携（被参照: 全機能）
| 連携先 | 種別 | 内容 |
|---|---|---|
| _shared/auth | 参照される | `userId` 解決(Clerk subject → users.id)を auth が提供、db は users を保持 |
| _shared/ai | 参照する側 | investigations / ai_usage への書き込み(cost 積算) |
| _shared/billing | 参照する側 | credits / pdf_purchases / donations(webhook 冪等) |
| questions/investigate/reflection/export/feedback | 参照する側 | ownedRepo 経由で各テーブル |

## 6. タグ別追加項目

### 6.1 認可（auth-required = SEC-001 の中核実装）
- **所有者チェック**: ownedRepo の全メソッドが `user_id` を必須引数 + WHERE 強制。`db` 生アクセスは `users`/`questions` 等 user テーブルに対し lint(禁止 import)で抑止。
- **userId の出所**: auth ミドルウェアが検証した Clerk subject から解決した `users.id` のみ(リクエストボディの user_id は信頼しない)。
- **冗長 user_id**: investigations 等の子テーブルにも `user_id` を保持し、JOIN なしで所有者強制を 1 条件で可能に。

### 6.2 状態遷移（stateful = question.status）
```mermaid
stateDiagram-v2
  [*] --> unexplored
  unexplored --> resolved: 「分かった」+ resolution_note (resolved_at 設定)
  unexplored --> mulling: 「もやもや」保留
  mulling --> resolved: 後で解決
  mulling --> unexplored: 再調査へ戻す
  resolved --> unexplored: 取り消し(resolved_at クリア)
```
- 不変条件: `status=resolved ⇔ resolved_at IS NOT NULL`。

## 7. スコープ外（含まないもの）
- RLS ポリシー(Neon 非対応 → アプリ層 ownedRepo で代替)。
- 複数ユーザー共有・共同編集(concept スコープ外)。
- 物理削除以外の論理削除フラグ(MVP は hard delete + 撤退時エクスポート。必要なら revise)。
- 画像/添付の BLOB 格納(テキストのみ)。

## 8. 未決事項（論点リスト）

### [論点-DB-001] ID 生成方式（uuid v4 vs ULID/cuid2）
- **影響範囲**: 全テーブル PK、一覧の cursor ページング
- **詰めるべき問い**: 時系列ソート性のある ID(ULID/cuid2)にするか、uuid v4 + created_at index で十分か
- **候補案**: 案 A: uuid v4 + (user_id, created_at) index(シンプル、十分) / 案 B: cuid2(短く URL 安全、時系列性)
- **推奨**: 案 A。理由: 一覧は (user_id, created_at desc) index で足り、cursor も created_at+id で安定。MVP は標準 uuid で十分
- **判断期限**: db 実装着手時(/flow:tdd)
- **担当**: seiji

### [論点-DB-002] 匿名ユーザーの保持期間と users 行の作成タイミング
- **影響範囲**: users, ai_usage(lifetime), 撤退時バックアップ(§4.7.5)
- **詰めるべき問い**: 匿名(Clerk Anonymous)で初回操作時に users 行を作るか、AI 調査など枠消費の瞬間に作るか。生涯枠(論点-002)の計測キーをどう紐付けるか
- **推奨**: 初回の書き込み操作(問い投稿 or 調査)で users 行を遅延作成。lifetime 枠は (user_id, lifetime) で計測。具体の枠値は concept §8 論点-002 に従う
- **判断期限**: _shared/auth 設計と同時
- **担当**: seiji

## 9. 更新履歴
| 日付 | 変更概要 | 実行者 |
|---|---|---|
| 2026-05-27 | 初版作成(concept §5.1 を確定スキーマ化 + SEC-001 所有者強制リポジトリ層を中核に明文化) | /flow:feature |
