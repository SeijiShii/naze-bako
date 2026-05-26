# _shared/db 単体テスト計画

> **入力**: `./001_db_SPEC.md`, `./002_db_PLAN.md`
> **最終更新**: 2026-05-27

---

## 1. テストケース一覧

### 1.1 正常系
| ID | 対象 | 入力 | 期待出力 |
|---|---|---|---|
| U-N1 | `questions.insert` | userId, {title} | status=unexplored, tags=[], created_at セット |
| U-N2 | `questions.findMany` | userId, {status:resolved} | 自分の resolved のみ、created_at desc |
| U-N3 | `questions.update` | userId, id, {status:resolved, resolution_note} | resolved_at が設定される(不変条件) |
| U-N4 | `aiUsage.consumeFree` | userId, '2026-05'(残あり) | free_used++ / remaining 返却 |
| U-N5 | `credits.consume` | userId(remaining=3) | remaining=2 |
| U-N6 | `feedback.insert` | userId=null, {type:bug, payload} | 匿名で記録される |
| U-N7 | `withTx` | credit 消費 + investigation 記録 | 両方コミット |

### 1.2 異常系（SEC-001 所有者強制が中心）
| ID | 対象 | 失敗条件 | 期待振る舞い |
|---|---|---|---|
| U-E1 | `questions.findOne` | 他人の id | null(404 相当) |
| U-E2 | `questions.update` | 他人の id | 0 affected(変更されない) |
| U-E3 | `questions.softDelete`/delete | 他人の id | 0 affected |
| U-E4 | `investigations.findMany` | 他人 userId 混在データ | 自分の分のみ返る |
| U-E5 | `aiUsage.consumeFree` | 上限到達 | 失敗(free_used 増えない) |
| U-E6 | `credits.consume` | remaining=0 | 409 相当(減算されない、check 制約) |
| U-E7 | `credits.insert` | 同一 stripe_payment_id 2 回 | 2 回目は冪等 no-op(UNIQUE) |
| U-E8 | `withTx` | 途中で例外 | 全ロールバック(部分書き込みなし) |
| U-E9 | (型) `questions.insert` | userId 省略 | **コンパイルエラー**(型で防ぐ) |

### 1.3 境界値
| ID | 対象 | 境界 | 期待 |
|---|---|---|---|
| U-B1 | title | 0 字 / 201 字 | 制約/Zod で拒否 |
| U-B2 | tags | 11 件 / 31 字タグ | 拒否 |
| U-B3 | findMany ページング | cursor 末尾 | 空配列(エラーでない) |
| U-B4 | 並行 consumeFree | 同時 2 リクエスト(残 1) | 片方成功・片方失敗(超過売りなし) |
| U-B5 | title | Unicode/絵文字/改行 | そのまま保存(XSS は表示層 sanitize、SEC-002) |

## 2. Mock 方針
| 対象 | 方針 | 理由 |
|---|---|---|
| DB | **実 Postgres(ローカル Docker or Neon dev branch)を優先**。所有者強制・check 制約・UNIQUE・並行性は実 DB でないと検証不能 | SEC-001/原子性の正確な検証 |
| (代替) pglite/in-memory pg | 実 DB が重い CI ステップで補助的に | 高速フィードバック |
| 時刻 | `created_at` 等は固定クロック注入 or 取得後に存在チェックのみ | 再現性 |
| uuid | seed/固定生成器を注入可能に | アサート安定 |

> 並行性(U-B4)・check 制約(U-E6)・UNIQUE 冪等(U-E7)は **実 Postgres 必須**。pure mock では SEC-001/原子性を担保できないため、本フォルダは実 DB テストを基本とする。

## 3. カバレッジ目標
| 種別 | 目標 | 根拠 |
|---|---|---|
| 行 | 80% | concept 継承 |
| 分岐 | 70% | concept 継承 |
| SEC-001 所有者強制 | **100%**(全 ownedRepo メソッドに他人アクセステスト) | Critical 級の漏れ防止 |

## 4. 既存ユーティリティ依存
- drizzle-orm の query builder / `eq`,`and`。テスト用 seed ヘルパ(2 ユーザー分のデータ投入)。

## 5. テスト実行環境
- フレームワーク: Vitest(concept §4.3 のスタックに整合)
- DB: ローカル Postgres(Docker)or Neon dev branch。CI は Neon dev branch + テスト前 migrate。
- 並列: テーブル truncate の競合を避けるため owned-repo テストはスキーマ分離 or 直列。

## 6. 更新履歴
| 日付 | 変更概要 | 実行者 |
|---|---|---|
| 2026-05-27 | 初版作成 | /flow:feature |
