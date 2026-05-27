# export 単体テスト計画

> **入力**: `./001_export_SPEC.md`, `./002_export_PLAN.md`
> **最終更新**: 2026-05-27

---

## 1. テストケース一覧

### 1.1 正常系
| ID | 対象 | 入力 | 期待 |
|---|---|---|---|
| U-N1 | data-export(json) | 自分の問い | JSON に自分のデータ |
| U-N2 | data-export(csv) | — | CSV(ヘッダ + 行) |
| U-N3 | pdf checkout | range | billing checkoutUrl |
| U-N4 | pdf-purchase-handler | webhook(paid) | 生成 → generated + export_url |
| U-N5 | GET pdf/:id | 所有者 | status/export_url |

### 1.2 異常系（SEC 中心）
| ID | 対象 | 条件 | 期待 |
|---|---|---|---|
| U-E1 | **CSV インジェクション** | `=cmd()` 始まりの title | エスケープ(先頭に `'`)(SEC-002) |
| U-E2 | data-export | 他人データ | 含まれない(SEC-001) |
| U-E3 | GET pdf/:id | 他人の購入 | 404 |
| U-E4 | PDF 生成失敗 | レンダラ例外 | 503 + **購入消費しない**(再生成可) |
| U-E5 | 未購入で生成 | — | 402 |

### 1.3 境界値
| ID | 対象 | 境界 | 期待 |
|---|---|---|---|
| U-B1 | データ 0 件 | — | 空 PDF/CSV(エラーでない) |
| U-B2 | CSV 特殊文字 | `+ - @` 始まり/改行/カンマ | 正しくエスケープ/quoting |
| U-B3 | 二重 webhook | 同 payment | 1 回だけ生成(冪等) |

## 2. Mock 方針
| 対象 | 方針 | 理由 |
|---|---|---|
| billing/Stripe | mock(checkout/webhook) | 実課金回避 |
| PDF レンダラ | mock(成功/失敗) | 生成失敗→非消費の検証 |
| DB | 実 Postgres or repo mock | 所有者/冪等 |
| ストレージ | mock(署名 URL) | 取得経路 |

## 3. カバレッジ目標
| 種別 | 目標 |
|---|---|
| 行 | 80% |
| 分岐 | 70% |
| CSV エスケープ(SEC-002)+ 所有者(SEC-001) | 100% |

## 4. 既存ユーティリティ依存
- db questions/pdf_purchases / billing / auth / ui。

## 5. テスト実行環境
- Vitest。Stripe/PDF レンダラは mock。CSV エスケープは純関数テスト。実課金/実生成は /flow:release。

## 6. 更新履歴
| 日付 | 変更概要 | 実行者 |
|---|---|---|
| 2026-05-27 | 初版作成 | /flow:feature |
