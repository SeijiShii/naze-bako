# _shared/auth 単体テスト計画

> **入力**: `./001_auth_SPEC.md`, `./002_auth_PLAN.md`
> **最終更新**: 2026-05-27

---

## 1. テストケース一覧

### 1.1 正常系
| ID | 対象 | 入力 | 期待 |
|---|---|---|---|
| U-N1 | user-resolver | 既存 clerk subject | 対応 users.id を返す |
| U-N2 | user-resolver | 未存在 subject | users 行を遅延作成して id 返却 |
| U-N3 | getAuthContext | 匿名セッション | isAnonymous=true, isVerified=false |
| U-N4 | getAuthContext | 検証済セッション | isVerified=true |
| U-N5 | linkAnonymousToAccount | 匿名+子データあり | is_verified=true 昇格、子データ保持(論点-AUTH-001 案 A) |

### 1.2 異常系（SEC-001 中心）
| ID | 対象 | 条件 | 期待 |
|---|---|---|---|
| U-E1 | requireUser | セッションなし/無効 | 401 throw |
| U-E2 | requireUser | ボディに別人の user_id | 解決 userId を優先(ボディ無視) |
| U-E3 | AuthProvider(mock) | Clerk 例外 | 503 相当にマップ(PII なしログ) |
| U-E4 | linkAnonymousToAccount | tx 途中失敗 | ロールバック(部分昇格なし) |
| U-E5 | link 冪等 | 同連携 2 回 | 2 回目 no-op |

### 1.3 境界値
| ID | 対象 | 境界 | 期待 |
|---|---|---|---|
| U-B1 | 連携先が既存データ保有 | マージ要否 | MVP は非対応 or 単純合算(論点-AUTH-001 に従う) |
| U-B2 | 匿名で子データ 0 件 | 昇格 | 問題なく昇格 |

## 2. Mock 方針
| 対象 | 方針 | 理由 |
|---|---|---|
| Clerk | **AuthProvider interface を mock 注入**(O35) | 実 Clerk なしでロジック検証 |
| DB(users repo) | 実 Postgres or repo mock | 遅延作成/昇格は実 DB 推奨(tx) |
| linkAccount tx | 実 DB で tx ロールバック検証 | 整合性 |

## 3. カバレッジ目標
| 種別 | 目標 |
|---|---|
| 行 | 80% |
| 分岐 | 70% |
| SEC-001(userId 出所) | 100% |

## 4. 既存ユーティリティ依存
- db users repo / withTx / messages catalog(エラー文言)。

## 5. テスト実行環境
- Vitest。AuthProvider mock + 実 Postgres(連携 tx)。UI(SignInPanel)は jsdom + Clerk mock。

## 6. 更新履歴
| 日付 | 変更概要 | 実行者 |
|---|---|---|
| 2026-05-27 | 初版作成 | /flow:feature |
