# feedback 単体テスト計画

> **入力**: `./001_feedback_SPEC.md`, `./002_feedback_PLAN.md`
> **最終更新**: 2026-05-27

---

## 1. テストケース一覧

### 1.1 正常系
| ID | 対象 | 入力 | 期待 |
|---|---|---|---|
| U-N1 | POST(reaction 👍) | 匿名 | feedback 行(type=reaction, user_id=null) |
| U-N2 | POST(bug) | text + context | scrub 済 payload 保存 + 通知 |
| U-N3 | notify | bug | PII なし要約を通知(reaction は通知しない) |

### 1.2 異常系
| ID | 対象 | 条件 | 期待 |
|---|---|---|---|
| U-E1 | bug text に PII | — | scrub 後保存・通知(SEC-003) |
| U-E2 | レート超過 | 連打 | 429 |
| U-E3 | honeypot | bot | 受理せず(無害に破棄) |
| U-E4 | type 不正 | — | 400 |

### 1.3 境界値
| ID | 対象 | 境界 | 期待 |
|---|---|---|---|
| U-B1 | text | 0/1000/1001 | 1000 OK / 1001 NG |
| U-B2 | context | 余分なフィールド | PII 除外(route/version/UA のみ) |

## 2. Mock 方針
| 対象 | 方針 | 理由 |
|---|---|---|
| DB | 実 Postgres or repo mock | 保存検証 |
| scrubPII | _shared/ai 実装を使用(再 mock しない) | 一貫性 |
| 通知 | notify mock | 送信内容(PII なし)検証 |
| rate-limit | mock store | 429 経路 |

## 3. カバレッジ目標
| 種別 | 目標 |
|---|---|
| 行 | 80% |
| 分岐 | 70% |
| PII scrub(payload+通知) | 100% |

## 4. 既存ユーティリティ依存
- db feedback repo / ai scrubPII / rate-limit / ui。

## 5. テスト実行環境
- Vitest + Testing Library。通知は mock。視覚は /flow:design Step 4。

## 6. 更新履歴
| 日付 | 変更概要 | 実行者 |
|---|---|---|
| 2026-05-27 | 初版作成 | /flow:feature |
