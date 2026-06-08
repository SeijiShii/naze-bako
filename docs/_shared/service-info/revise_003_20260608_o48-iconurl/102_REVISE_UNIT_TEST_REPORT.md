# 単体テストレポート: _shared/service-info revise_003 (O48 v2 iconUrl)

## 実施日時
2026-06-08 14:21 (JST)

## テスト実行環境
- Node / TypeScript (tsc --noEmit clean)
- vitest 2.1.5 + pglite (no-key)

## テスト結果（追加分）
| # | テストケース | ファイル | 結果 |
|---|---|---|---|
| 1 | baseUrl 指定で iconUrl=<baseUrl>/favicon.svg | service-info.test.ts | ✅ |
| 2 | baseUrl 末尾スラッシュ重複なし | service-info.test.ts | ✅ |
| 3 | baseUrl 未指定→iconUrl=undefined（後方互換） | service-info.test.ts | ✅ |
| 4 | degraded でも baseUrl 指定で iconUrl 露出 | service-info.test.ts | ✅ |
| 5 | handleHubServiceInfo が baseUrl→collect 委譲し body.iconUrl 返す | service-info.test.ts | ✅ |

## 追加テストケース
上記 5 件（iconUrl 露出 describe）。

## サマリー
| 項目 | 値 |
|---|---|
| 追加テスト数 | 5 件 |
| service-info スイート | 21 件 全 PASS |
| 全スイート | 194 件 全 PASS |
| 成功率 | 100% |
| リグレッション | なし（既存 16 service-info テスト維持） |
