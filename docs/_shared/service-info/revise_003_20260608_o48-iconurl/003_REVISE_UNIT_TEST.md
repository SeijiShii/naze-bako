# _shared/service-info 単体テスト計画（O48 v2 iconUrl 露出）

> **入力**: `./001_REVISE_SPEC.md`, `./002_REVISE_PLAN.md`, 既存 collect.test.ts / route.test.ts
> **最終更新**: 2026-06-08

---

## 1. 追加テストケース

### 1.1 正常系
| ID | 対象 | 入力 | 期待出力 |
|---|---|---|---|
| U-ICON-1 | collectServiceInfo | `{ baseUrl: "https://naze-bako.givers.work" }` | `iconUrl === "https://naze-bako.givers.work/favicon.svg"` |
| U-ICON-2 | collectServiceInfo | `{ baseUrl: "http://localhost/" }`（末尾スラッシュ） | `iconUrl === "http://localhost/favicon.svg"`（重複スラッシュなし） |
| U-ICON-3 | handleHubServiceInfo | 認証 OK + `baseUrl` 指定 | 200 body に `iconUrl` が baseUrl 由来で含まれる |

### 1.2 異常系 / 境界
| ID | 対象 | 条件 | 期待振る舞い |
|---|---|---|---|
| U-ICON-4 | collectServiceInfo | `baseUrl` 未指定 | `iconUrl === undefined`（後方互換、既存 body と同一） |
| U-ICON-5 | collectServiceInfo | 集計失敗（degraded） + baseUrl 指定 | `status==="degraded"` でも `iconUrl` が露出（favicon は集計非依存） |

## 2. 修正テストケース
| ID | 対象 | 修正前 | 修正後 | 理由 |
|---|---|---|---|---|
| （既存 collect/route テストの body 構造アサーション） | iconUrl 未考慮 | iconUrl が任意で増える前提に許容（strict 等価比較を部分一致に） | 追加フィールドで既存厳密比較が壊れないことを確認 |

## 3. 削除テストケース
（なし）

## 4. リグレッション強化
- 既存メトリクス（mau / revenue_total_yen / revenue_count 等）と generatedAt / schemaVersion / service / status の不変を維持確認。
- 認証 401 / キャッシュ挙動の不変を維持確認。

## 6. カバレッジ目標
| 種別 | 目標 | 根拠 |
|---|---|---|
| 行 | 80% | 既存継承 |
| 分岐 | 70% | ok/degraded × baseUrl 有無の 4 分岐をカバー |

## 7. 更新履歴
| 日付 | 変更概要 | 実行者 |
|---|---|---|
| 2026-06-08 | 初版作成 | /flow:revise |
