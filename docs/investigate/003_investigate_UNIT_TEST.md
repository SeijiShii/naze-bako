# investigate 単体テスト計画

> **入力**: `./001_investigate_SPEC.md`, `./002_investigate_PLAN.md`
> **最終更新**: 2026-05-27

---

## 1. テストケース一覧

### 1.1 正常系
| ID | 対象 | 入力 | 期待 |
|---|---|---|---|
| U-N1 | investigate | 枠あり | consume(free)+ AI(mock)+ investigation 記録 + 注記 |
| U-N2 | investigate | 枠0/クレジットあり | consume(credit)で実行 |
| U-N3 | memo | user_summary | AI 不使用・枠消費なしで記録 |
| U-N4 | summary PATCH | user_summary | 自分の言葉を保存 |
| U-N5 | 注記 | AI 回答 | disclaimer_shown=true + 検索語サジェスト |

### 1.2 異常系（消費整合が中心）
| ID | 対象 | 条件 | 期待 |
|---|---|---|---|
| U-E1 | 他人の問い | — | 404(SEC-001) |
| U-E2 | 枠/クレジット 0 | — | 402(買い切り導線) |
| U-E3 | **AI 失敗** | provider 例外 | **枠を消費しない**(返却 or 非消費)+ フォールバック(論点-INV-002) |
| U-E4 | 出力 sanitize | script 混入回答 | エスケープ表示 |
| U-E5 | 並行 investigate | 残1を同時2 | 片方のみ成功消費(超過なし) |

### 1.3 境界値
| ID | 対象 | 境界 | 期待 |
|---|---|---|---|
| U-B1 | 最後の1回 | remaining=1 | 成功後0、以降402 |
| U-B2 | memo のみ | AI 未使用 | 枠不変 |

## 2. Mock 方針
| 対象 | 方針 | 理由 |
|---|---|---|
| AI | AiProvider mock(成功/失敗制御) | 消費整合・フォールバック検証 |
| billing | 実 DB(consume tx)or billing mock | 超過売りなし・成功時消費 |
| DB | 実 Postgres(investigations + consume tx) | 原子性 |
| auth | requireUser mock | 所有経路 |

## 3. カバレッジ目標
| 種別 | 目標 |
|---|---|
| 行 | 80% |
| 分岐 | 70% |
| 消費整合(成功時のみ消費 + 超過なし) | 100% |

## 4. 既存ユーティリティ依存
- ai investigate / billing consume・quota / db investigations / questions / ui AiProgress。

## 5. テスト実行環境
- Vitest + Testing Library。AI/Stripe は mock/スタブ。消費 tx は実 Postgres。実 AI/課金は /flow:release。

## 6. 更新履歴
| 日付 | 変更概要 | 実行者 |
|---|---|---|
| 2026-05-27 | 初版作成 | /flow:feature |
