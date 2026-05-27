# _shared/service-info 単体テスト計画

> **入力**: `./001_service-info_SPEC.md`, `./002_service-info_PLAN.md`
> **最終更新**: 2026-05-27

---

## 1. テストケース一覧

### 1.1 正常系
| ID | 対象 | 入力 | 期待 |
|---|---|---|---|
| U-N1 | collect | seed データ | users.total/verified, questions.total, investigations.last24h が正しい |
| U-N2 | GET /api/service-info | 正当トークン | 200 + ServiceInfo JSON |
| U-N3 | status 判定 | エラー閾値未満 | status="ok" |

### 1.2 異常系
| ID | 対象 | 条件 | 期待 |
|---|---|---|---|
| U-E1 | GET | トークン不一致 | 401 |
| U-E2 | collect | 集計失敗 | status="degraded"(契約に従う) |
| U-E3 | **PII 非含有** | 任意 | レスポンスに email/問い本文等が含まれない |
| U-E4 | レート制限 | 高頻度 | 429 or キャッシュ応答 |

### 1.3 境界値
| ID | 対象 | 境界 | 期待 |
|---|---|---|---|
| U-B1 | キャッシュ | 60s 境界 | 範囲内は同一応答、超過で再集計 |
| U-B2 | データ 0 件 | 新規サービス | total=0 で正常応答 |

## 2. Mock 方針
| 対象 | 方針 | 理由 |
|---|---|---|
| DB | 実 Postgres or repo mock(集計) | 集計正確性 |
| トークン | env mock | 401 経路 |
| キャッシュ/時刻 | 固定クロック | 60s 境界の決定性 |

## 3. カバレッジ目標
| 種別 | 目標 |
|---|---|
| 行 | 80% |
| 分岐 | 70% |
| PII 非含有 | 100% |

## 4. 既存ユーティリティ依存
- db 集計 read / rate-limit / service-info 型。

## 5. テスト実行環境
- Vitest。契約整合は型 + 軽い契約テスト(service-hub スキーマ確定後に拡充)。

## 6. 更新履歴
| 日付 | 変更概要 | 実行者 |
|---|---|---|
| 2026-05-27 | 初版作成 | /flow:feature |
