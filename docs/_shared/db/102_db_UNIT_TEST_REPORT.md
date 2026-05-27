# 単体テストレポート: _shared/db

## 実施日時
2026-05-27 10:00 (JST)

## 関連ドキュメント
- 003_db_UNIT_TEST.md（計画）

## テスト実行環境
- Node: v22.11.0 / Vitest: 2.1.9
- DB: @electric-sql/pglite（in-process Postgres、WASM）= no-key・Class A で実 SQL 検証
- マイグレーション: drizzle-kit generate 産物を pglite に適用（src/test/pglite.ts）

## テスト結果

| # | テストケース | ファイル | 結果 |
|---|---|---|---|
| U-N1 | insert: status=unexplored/tags=[]/created_at | owned-repo.test.ts | ✓ |
| U-N2/E4 | findMany は自分の問いのみ | owned-repo.test.ts | ✓ |
| U-E1 | 他人の findOne → null | owned-repo.test.ts | ✓ |
| U-E2 | 他人の update → null(0 affected) | owned-repo.test.ts | ✓ |
| U-E3 | 他人の remove → 0 / 本人 1 | owned-repo.test.ts | ✓ |
| AGG-1 | count は自分のみ、0 件=0 | owned-repo.test.ts | ✓ |
| AGG-2 | groupCount(status) 自分のみ | owned-repo.test.ts | ✓ |
| TX-1 | withTx 例外でロールバック | owned-repo.test.ts | ✓ |
| CF-1 | consumeFree 上限まで/超過 null | consume.test.ts | ✓ |
| CF-2 | limit<=0 即 null | consume.test.ts | ✓ |
| CF-3 | period 別カウント | consume.test.ts | ✓ |
| CR-1 | credits.grant 冪等(2 回目 null) | consume.test.ts | ✓ |
| CR-2 | consume 原子減算/残ゼロ null | consume.test.ts | ✓ |
| CR-3 | 複数パック合算/古い順消費 | consume.test.ts | ✓ |

## 追加テストケース
追加テストケースなし（計画 003 の正常/異常/境界の主要ケースを実装。並行性は pglite 単一接続のため条件付き UPDATE/制約ロジックで担保、実 Neon 同時実行は /flow:release のスモークで補完）。

## サマリー
| 項目 | 値 |
|---|---|
| 計画テスト数 | 14 |
| 追加テスト数 | 0 |
| 合計 | 14 |
| 成功 | 14 |
| 失敗 | 0 |
| 成功率 | 100% |
| SEC-001 所有者強制 | 8/8（100%、Critical 級カバレッジ達成）|
