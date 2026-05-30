# 単体テストレポート: _shared/auth（アカウント連携・連携解除＝全削除）

## 実施日時
2026-05-30 09:18 (JST)

## 関連ドキュメント
- [003_REVISE_UNIT_TEST.md] - 単体テスト項目（計画）

## テスト実行環境
- ランタイム: Node.js（vitest 2.1.9）
- DB: PGlite（`@/test/pglite` makeTestDb、in-memory）
- UI: @testing-library/react + jsdom

## テスト結果

| # | テストケース | テストファイル | 結果 | 備考 |
|---|------------|-------------|------|------|
| U1 | unlinkAccount: deleteAllUserData で自分の全データ削除・他人不変 | services/auth/unlink-account.test.ts | ✅ | D2 間接再保証 |
| U2 | unlinkAccount: userId 無しは UnauthorizedError、削除されない | unlink-account.test.ts | ✅ | SEC-001 |
| U3 | unlinkAccount: DB 失敗で伝播、releaseClerkUser に進まない | unlink-account.test.ts | ✅ | 中途半端回避 |
| U4 | unlinkAccount: 0 件で再実行も冪等 | unlink-account.test.ts | ✅ | |
| (release) | releaseClerkUser 注入時は DB 削除後に呼ばれる | unlink-account.test.ts | ✅ | 論点-AUTH-004 |
| L1 | linkAnonymousToAccount: 匿名行を昇格 + mergedUserId | services/auth/link-account.test.ts | ✅ | 案A |
| L2 | 連携後、同一 subject resolve で同一 users.id（引き継ぎ） | link-account.test.ts | ✅ | R4 |
| L5 | 同一アカウント再連携は alreadyLinked no-op（冪等） | link-account.test.ts | ✅ | |
| L6 | 既存使用済 accountClerkId へ link → unique 違反せず既存行 resolve | link-account.test.ts | ✅ | R5/案A |
| L3 | POST /api/auth/link: ctx.userId 使用・ボディ user_id 無視 | server/route-api.test.ts | ✅ | R6/SEC-001 |
| L4 | POST /api/auth/link: 無効セッションは 401 | route-api.test.ts | ✅ | |
| U1c | unlinkAndDeleteAll: DELETE→signOut→clearLocal→reload 順 | components/auth/account-actions.test.ts | ✅ | R2 |
| U3c | 全削除失敗で以降に進まない | account-actions.test.ts | ✅ | |
| S1 | signOutOnly: deleteAllRemote を呼ばない（非破壊） | account-actions.test.ts | ✅ | 取り違え防止 |
| S2 | signOutOnly: signOut 失敗でローカル維持 | account-actions.test.ts | ✅ | |
| UI-1 | AccountMenu: サインアウトは 1 タップ・確認なし | components/auth/AccountMenu.test.tsx | ✅ | |
| UI-2 | AccountMenu: 連携解除は 2 段階確認でないと onUnlink 呼ばない | AccountMenu.test.tsx | ✅ | 誤操作防止 |
| UI-3 | AccountMenu: 「取り消せません」警告を表示 | AccountMenu.test.tsx | ✅ | |
| P1/LG1 | プラポリ新文言の維持確認（既存 green） | features/legal/legal.test.tsx | ✅ | R1 verify-only |

## 追加テストケース
- クライアント orchestration（U1c/U3c）+ AccountMenu UI 2 段階確認（UI-1〜3）を計画外で追加（破壊/非破壊分離 + 誤操作防止を DOM 非依存 + UI 双方でロック）。

## サマリー

| 項目 | 値 |
|------|-----|
| 計画テスト数 | L1-L6/U1-U4/S1-S2/P1 = 13 |
| 追加テスト数 | 5（releaseClerkUser, U1c, U3c, UI-1〜3 のうち計画外分） |
| 新規合計 | 18 |
| 全スイート | 170 件 |
| 成功 | 170 件 |
| 失敗 | 0 件 |
| 成功率 | 100% |
| カバレッジ | 行 80% / 分岐 70% 目標（破壊/非破壊分岐をカバー） |
