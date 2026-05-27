# _shared/ai 単体テスト計画

> **入力**: `./001_ai_SPEC.md`, `./002_ai_PLAN.md`
> **最終更新**: 2026-05-27

---

## 1. テストケース一覧

### 1.1 正常系
| ID | 対象 | 入力 | 期待 |
|---|---|---|---|
| U-N1 | scrubPII | メール/電話含む文 | 伏字化 + hitCount>0 |
| U-N2 | cost.recordCost | tokens + 単価 | cost_estimate 正確、investigations 行に保存 |
| U-N3 | investigate(mock) | 問い | scrub→complete(mock)→注記付与(disclaimer_shown=true)→usage |
| U-N4 | disclaimer | 回答 | 「概説です/出典は確認を」+検索語サジェスト併載 |
| U-N5 | provider opts | — | `store:false` が必ず付与される |

### 1.2 異常系
| ID | 対象 | 条件 | 期待 |
|---|---|---|---|
| U-E1 | investigate | provider タイムアウト | 再試行1回→フォールバック(「自分でメモ」誘導) |
| U-E2 | rate-limit | 超過 | 429→フォールバック |
| U-E3 | cost | 単価 env 未設定 | cost=0 + warn(本文ログなし) |
| U-E4 | investigate | 空/不正出力 | 再試行→フォールバック |
| U-E5 | **PII ログ非保持** | 任意 | エラー/コストログに prompt 本文が現れない(SEC-003) |

### 1.3 境界値
| ID | 対象 | 境界 | 期待 |
|---|---|---|---|
| U-B1 | プロンプト長 | 出力/入力トークン上限 | 上限で truncate or 拒否(コスト暴走なし) |
| U-B2 | scrubPII | PII なし文 | 無変更, hitCount=0 |
| U-B3 | 並行調査 | 同時 N | レート制限が効く |

## 2. Mock 方針
| 対象 | 方針 | 理由 |
|---|---|---|
| AI プロバイダ | **AiProvider interface を mock**(usage 固定) | 実 API コスト/レート回避(concept §4.5.6) |
| 単価 | テスト用 .env 固定値 | cost 計算の決定性 |
| レート制限 | in-memory or mock store | 決定的に超過再現 |
| DB(investigations) | 実 Postgres or repo mock | cost/usage 保存検証 |

## 3. カバレッジ目標
| 種別 | 目標 |
|---|---|
| 行 | 80% |
| 分岐 | 70% |
| SEC-003(scrub + ログ非保持) | 100% |

## 4. 既存ユーティリティ依存
- db investigations repo / messages catalog / .env 単価。

## 5. テスト実行環境
- Vitest。AiProvider mock。実 API は呼ばない(CI コスト/レート対策)。実キー正常系は /flow:release Phase 2。

## 6. 更新履歴
| 日付 | 変更概要 | 実行者 |
|---|---|---|
| 2026-05-27 | 初版作成 | /flow:feature |
