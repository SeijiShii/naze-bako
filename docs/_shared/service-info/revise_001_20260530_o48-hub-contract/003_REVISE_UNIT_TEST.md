# _shared/service-info 単体テスト計画 (O48 現契約 retrofit)

> **入力**: `./001_REVISE_SPEC.md`, `./002_REVISE_PLAN.md`, 既存 `src/services/service-info/service-info.test.ts`, `src/server/route-api.test.ts`
> **最終更新**: 2026-05-30

---

## 1. 追加テストケース

### 1.1 正常系 (collect)
| ID | 対象 | 入力 | 期待出力 |
|---|---|---|---|
| U-A1 | collectServiceInfo schema | seed 済 pglite | `schemaVersion===1`, `service==="nazebako"`, `metrics` が配列、`generatedAt` ISO |
| U-A2 | MAU metric | 直近30日に質問/調査した user 2 名 + 31日前のみの user 1 名 | `metrics` に `{key:"mau",value:2}` (31日前の user は除外) |
| U-A3 | MAU distinct | 同一 user が質問 + 調査 両方 | mau は distinct で 1 カウント |
| U-A4 | 既存集計の metrics 化 | users/questions/investigations seed | `users_total`/`users_verified`/`questions_total`/`investigations_24h`/`errors_24h`/`uptime_sec` が metrics[] に存在 |

### 1.2 正常系 (route 結合)
| ID | 対象 | 入力 | 期待 |
|---|---|---|---|
| U-R1 | `GET /api/hub/service-info` 正秘密 | hubProvidedSecret===hubServiceInfoSecret | status 200 + body.schemaVersion===1 + mau metric |

### 1.3 異常系
| ID | 対象 | 失敗条件 | 期待 |
|---|---|---|---|
| U-E1 | 秘密不一致 | hubProvidedSecret≠expected | 401 |
| U-E2 | 秘密欠落 | hubProvidedSecret undefined | 401 |
| U-E3 | expected 未設定 | hubServiceInfoSecret undefined | 401 (fail-safe) |
| U-E4 | collect 失敗 | db 集計が throw | status==="degraded" (200、HUB が判定) |

### 1.4 境界値
| ID | 対象 | 境界 | 期待 |
|---|---|---|---|
| U-B1 | MAU 30日境界 | createdAt = now-30d ちょうど | 含む (>= 境界) |
| U-B2 | 空 DB | seed 無し | 全 metric value 0、mau 0、200 |

## 2. 修正テストケース
| ID | 対象 | 修正前 | 修正後 | 理由 |
|---|---|---|---|---|
| M-1 | service-info.test.ts handler 認証 | `expectedToken: SERVICE_INFO_TOKEN` 前提 | `HUB_SERVICE_INFO_SECRET` 前提 (param 名同じ、意味更新) | 秘密源変更 |
| M-2 | service-info.test.ts schema 検証 | 旧 `{users,questions,...}` を assert | 新 `{schemaVersion,metrics[]}` を assert | スキーマ変更 |

## 3. 削除テストケース
| ID | 対象 | 削除理由 |
|---|---|---|
| (なし、修正で対応) | - | 旧 schema assert は M-2 で置換 |

## 4. リグレッション強化
- 既存 route-api.test.ts の他エンドポイント (questions/quota/link 等) が service-info 分岐追加で壊れないこと (未対応 path=null 維持、ctx 必須経路は不変)。
- full unit suite 170 green が維持 (+ 新規ケース増分)。

## 5. Mock 方針差分
| 対象 | 前回 | 今回 | 理由 |
|---|---|---|---|
| DB | pglite seed | 同左 + 30日前データ seed (MAU 境界) | MAU 検証に時間軸が必要 |

## 6. カバレッジ目標
| 種別 | 目標 | 根拠 |
|---|---|---|
| collect.ts | 行 90% | 集計ロジック中核 |
| route 分岐 | 200/401/degraded 全分岐 | 認証は SEC 面 |

## 7. 更新履歴
| 日付 | 変更概要 | 実行者 |
|---|---|---|
| 2026-05-30 | 初版 | /flow:revise |
