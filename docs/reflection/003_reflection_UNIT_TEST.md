# reflection 単体テスト計画

> **入力**: `./001_reflection_SPEC.md`, `./002_reflection_PLAN.md`
> **最終更新**: 2026-05-27

---

## 1. テストケース一覧

### 1.1 正常系
| ID | 対象 | 入力 | 期待 |
|---|---|---|---|
| U-N1 | aggregate | month | totals/resolveRate 正しい |
| U-N2 | aggregate | themes | タグ別頻度(降順) |
| U-N3 | aggregate | timeline | 月別件数 |
| U-N4 | GET /reflection | year | 年次サマリ |

### 1.2 異常系（SEC-001 中心）
| ID | 対象 | 条件 | 期待 |
|---|---|---|---|
| U-E1 | aggregate | 他人データ混在 seed | **自分の分のみ集計**(他人を含まない) |
| U-E2 | データ 0 件 | — | 空サマリ(エラーでない) |
| U-E3 | period 不正 | — | 400 |

### 1.3 境界値
| ID | 対象 | 境界 | 期待 |
|---|---|---|---|
| U-B1 | 月跨ぎ | 月末/月初 | 正しい period に集計 |
| U-B2 | タグなし問い | — | themes に影響しない |
| U-B3 | 全件未調査 | — | resolveRate=0(咎めない表示) |

## 2. Mock 方針
| 対象 | 方針 | 理由 |
|---|---|---|
| DB | 実 Postgres(2 ユーザー seed) | 所有者集計の正確性 |
| auth | requireUser mock | userId 固定 |
| 時刻 | 固定クロック | period 境界の決定性 |

## 3. カバレッジ目標
| 種別 | 目標 |
|---|---|
| 行 | 80% |
| 分岐 | 70% |
| SEC-001(自分のみ集計) | 100% |

## 4. 既存ユーティリティ依存
- db questions 集計 / auth / ui チャート。

## 5. テスト実行環境
- Vitest + 実 Postgres(集計)。UI は Testing Library。視覚は /flow:design Step 4。

## 6. 更新履歴
| 日付 | 変更概要 | 実行者 |
|---|---|---|
| 2026-05-27 | 初版作成 | /flow:feature |
