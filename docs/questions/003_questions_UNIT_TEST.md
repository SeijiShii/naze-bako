# questions 単体テスト計画

> **入力**: `./001_questions_SPEC.md`, `./002_questions_PLAN.md`
> **最終更新**: 2026-05-27

---

## 1. テストケース一覧

### 1.1 正常系
| ID | 対象 | 入力 | 期待 |
|---|---|---|---|
| U-N1 | POST /questions | {title} | status=unexplored, 先頭に追加 |
| U-N2 | PATCH(resolved) | {status:resolved, resolution_note} | resolved_at セット(不変条件) |
| U-N3 | GET 一覧 | {status:mulling} | 自分の mulling のみ |
| U-N4 | 楽観的 mutation | 投稿 | 即時反映 → 確定 |
| U-N5 | タグ | 投稿+tags | 保存・表示 |

### 1.2 異常系
| ID | 対象 | 条件 | 期待 |
|---|---|---|---|
| U-E1 | 他人の問い PATCH/DELETE | 他人 id | 404(ownedRepo, SEC-001) |
| U-E2 | Zod 検証 | title 空/201字 | 400 + インライン |
| U-E3 | 楽観追加 | 保存失敗 | ロールバック + トースト |
| U-E4 | 出力 sanitize | 本文に script | エスケープ表示(SEC-002) |
| U-E5 | tags 11 件 | 超過 | 400 |

### 1.3 境界値
| ID | 対象 | 境界 | 期待 |
|---|---|---|---|
| U-B1 | title | 1/200/201 | 1,200 OK / 201 NG |
| U-B2 | 一覧 cursor | 末尾 | 空 + nextCursor=null |
| U-B3 | resolved→unexplored | 取消 | resolved_at クリア |
| U-B4 | Unicode/絵文字 title | — | 保存 OK(表示時 sanitize) |

## 2. Mock 方針
| 対象 | 方針 | 理由 |
|---|---|---|
| DB | 実 Postgres or ownedRepo mock | 所有者強制は実 DB 推奨 |
| auth | requireUser mock(userId 固定) | 401/所有者経路 |
| client cache | Testing Library + mock fetch | 楽観 UI ロールバック |

## 3. カバレッジ目標
| 種別 | 目標 |
|---|---|
| 行 | 80% |
| 分岐 | 70% |
| SEC-001(他人404) + SEC-002(検証/sanitize) | 100% |

## 4. 既存ユーティリティ依存
- db questions ownedRepo / auth requireUser / ui コンポーネント / messages catalog。

## 5. テスト実行環境
- Vitest + Testing Library + jsdom。所有者強制は実 Postgres。視覚は /flow:design Step 4。

## 6. 更新履歴
| 日付 | 変更概要 | 実行者 |
|---|---|---|
| 2026-05-27 | 初版作成 | /flow:feature |
