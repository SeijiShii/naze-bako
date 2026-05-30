# 単体テストレポート: _shared/service-info (O48 現契約 retrofit)

## 実施日時
2026-05-30 19:11 (JST)

## 関連ドキュメント
- `./003_REVISE_UNIT_TEST.md` (計画)

## テスト実行環境
- ランタイム: Node.js + Vitest 2.1.9
- DB: pglite (in-process Postgres、no-key)

## テスト結果 (service-info.test.ts、12 件)

| # | テストケース | 結果 |
|---|---|---|
| 1 | collect: schemaVersion/service/metrics[] 形式 | ✅ |
| 2 | collect: 既存集計を metrics[] に詰める | ✅ |
| 3 | collect: MAU 30日内 active、59日前は 0 | ✅ |
| 4 | collect: 同一 user 質問+調査でも MAU distinct 1 | ✅ |
| 5 | collect: PII (clerk_user_id/問い文) 非含 | ✅ |
| 6 | collect: 集計失敗で status=degraded | ✅ |
| 7 | route: 対象 path/method 以外は null | ✅ |
| 8 | route: 正秘密で 200 + 現契約 body (mau metric) | ✅ |
| 9 | route: 秘密不一致は 401 | ✅ |
| 10 | route: Authorization 欠落は 401 | ✅ |
| 11 | route: expectedSecret 未設定は 401 (fail-safe) | ✅ |
| 12 | route: cacheMs 内同一応答 / 失効で再集計 | ✅ |

## 追加テストケース
| # | 対象 | テストケース | 追加理由 |
|---|---|---|---|
| 1 | MAU | 30日境界 / distinct 合算 | 現契約の MAU 自己申告 (新規) |
| 2 | route | 401 系 3 種 + cache + null | HUB 共通シークレット認証 (新規ルート) |

## サマリー
| 項目 | 値 |
|------|-----|
| 計画テスト数 | 12 |
| 追加テスト数 | (上記に含む) |
| service-info 合計 | 12 |
| full unit suite 合計 | 177 |
| 成功 | 177 |
| 失敗 | 0 |
| 成功率 | 100% |
