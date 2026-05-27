# 単体テストレポート: _shared/auth

## 実施日時
2026-05-27 11:10 (JST)

## 関連ドキュメント
- 003_auth_UNIT_TEST.md（計画）

## テスト実行環境
- Node v22.11.0 / Vitest 2.1.9 / pglite（DB）/ AuthProvider mock（実 Clerk なし）

## テスト結果

| # | テストケース | 結果 |
|---|---|---|
| U-N1 | resolveUser: 未存在 subject で作成 | ✓ |
| U-N2 | resolveUser: 既存 subject は同一行 | ✓ |
| | resolveUser: 匿名→検証済 昇格同期 | ✓ |
| U-N3 | getAuthContext: 匿名→isAnonymous=true | ✓ |
| U-N4 | getAuthContext: 検証済→isVerified=true | ✓ |
| U-E1 | requireUser: 無効セッション→401 | ✓ |
| U-E2 | userId は解決 subject 由来（ボディ不信頼, SEC-001） | ✓ |
| U-N5 | linkAnonymousToAccount: 昇格 + 子データ保持 | ✓ |
| U-E5 | 二重リンク冪等（alreadyLinked） | ✓ |

## 追加テストケース
追加テストケースなし（計画 003 の主要観点を実装。実 Clerk inject 後の契約一致・UI は release/questions E2E で補完）。

## サマリー
| 項目 | 値 |
|---|---|
| 計画テスト数 | 9 |
| 追加テスト数 | 0 |
| 合計 | 9 |
| 成功 | 9 |
| 失敗 | 0 |
| 成功率 | 100% |
| SEC-001 userId 出所 | 100%（token のみ入力で構造担保） |
