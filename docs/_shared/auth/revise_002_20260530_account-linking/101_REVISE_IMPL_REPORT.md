# 実装レポート: _shared/auth（アカウント連携・連携解除＝全削除・プラポリ是正）

## 実装日時
2026-05-30 09:18 (JST)

## モード
revise（revise_002 account-linking）

## 関連ドキュメント
- [001_REVISE_SPEC.md] - 変更仕様
- [002_REVISE_PLAN.md] - 変更計画（Phase 分割）
- [003_REVISE_UNIT_TEST.md] - 単体テスト計画
- [004_REVISE_E2E_TEST.md] - E2E 計画（/flow:e2e 担当）
- [905__shared_auth_SPEC_REVIEW.md] - 設計レビュー（R1-R8）
- [AI_LOG セッション](../../AI_LOG/D20260530_003_tdd__shared_auth_account-linking.md)

## 注意事項
本レポートのファイルパスと行番号は実装日時時点のもの。

## 変更一覧

### Phase 1: プラポリ是正（verify-only — 既実装, R1）
- 新規実装なし。`content.ts`（commit 15ce6e8 で是正済）+ `legal.test.tsx`（新文言 assert 済）が現状 green であることを確認（10 tests pass）。

### Phase 2: 連携解除（＝全削除）フロー
- **新規** `src/services/auth/unlink-account.ts`: `unlinkAccount(db, userId, { releaseClerkUser? })`。
  - SEC-001: `!userId` は `UnauthorizedError`（U2）。`deleteAllUserData(db, userId)` を再利用して全削除（R2、U1/U3/U4）。
  - DB エラーは伝播し `releaseClerkUser` に進まない（中途半端な状態回避、U3）。Clerk 本体破棄（論点-AUTH-004 案B）は release で `releaseClerkUser` 注入。
  - ローカルトークン破棄は service の責務外（Node で DOM 不可、R3）。
- **新規** `src/lib/messages.ts` に `account` namespace（連携/サインアウト/連携解除の UI 文言、2 段階確認 + 「取り消せません」明示）。i18n: 全て catalog 経由。

### Phase 3: 非破壊サインアウト + 連携導線 UI + link ルート
- **変更** `src/services/auth/link-account.ts`: R5/案A unique 衝突ガードを追加。`accountClerkId` が既に別 users 行で使用済なら、昇格（UPDATE で unique 違反→500）を回避し既存行へ resolve して no-op（端末 B の未連携 guest 行は放置、L6）。
- **変更** `src/server/route-api.ts`: `POST /api/auth/link` を新規追加。匿名 userId は `ctx.userId` のみ（ボディ user_id 不信頼、R6/L3）。連携先 Clerk subject は注入 `linkVerify`（検証済セッション由来）。無効セッションは 401（L4）。
- **変更** `api/[...path].ts`: `linkVerify` を配線（`resolveSession` で account_token を検証、`isVerified` のみ連携先として許可）。実 Clerk 検証は release。
- **新規** `src/components/auth/account-actions.ts`: クライアント側オーケストレーション。`unlinkAndDeleteAll`（DELETE /api/me → signOut → clearLocal → reload、破壊）/ `signOutOnly`（signOut → clearLocal → reload、非破壊・deleteAllRemote を呼ばない）。DOM/Clerk/HTTP は注入（O35、DOM 非依存テスト）。
- **新規** `src/components/auth/AccountLink.tsx`（未連携ゲスト向け連携導線）/ `AccountMenu.tsx`（連携済: サインアウト + 2 段階確認の連携解除、別導線で取り違え防止 R2）。design-system トークン + messages catalog。
- **変更** `src/App.tsx`: `account?: AccountProps` 配線シームを追加。書き出しビューで `isSignedIn` により AccountMenu / AccountLink を出し分け。未注入（keyless/dev）はゲストのみ（spec §6）。

### Phase 4: 実 Clerk アダプタ配線（/flow:release 委譲・スコープ外）
- main.tsx（ClerkProvider 配下）から App に `account` props を注入する実 Clerk 配線（SignIn/SignOut/Unlink 実キー連携・JWT verified クレーム・連携後 link API 起動・Clerk ユーザー破棄）+ 実機マルチデバイス目視は /flow:release。

## 実装計画からの差分

| 項目 | 内容 |
|------|------|
| 計画にない追加変更 | クライアント側 `account-actions.ts`（S1/S2 + 破壊/非破壊分離を DOM 非依存にテストするため新設）。App に `AccountProps` 配線シーム（main.tsx 実 Clerk 注入点を明示）。 |
| 計画から省略した変更 | なし（Phase 1-3 完了。Phase 4 は計画通り release 委譲）。 |
| 想定外の問題と対処 | spec-review R3 は「clearGuestToken 不在」としたが実際は `@/lib/api-client` に存在 → UI/orchestration はそれを `clearLocal` として注入し解決。R8「main.tsx に ClerkProvider 無し」は commit c10f93e で導入済（条件付き）→ App は props シームで no-key 安全に配線。 |

## PR Description

### タイトル
_shared/auth: アカウント連携 + 連携解除＝全削除 + 非破壊サインアウト（revise_002 Phase1-3）

### 概要
ゲスト（匿名）データをアカウント連携でマルチデバイス引き継ぎ可能にし（O22）、離脱導線を「サインアウト（非破壊）」と「連携解除＝全削除（破壊・消去権）」に分離。プラポリのセルフサービス是正は既実装の維持確認。実 Clerk 配線は release。

### 変更内容
- 連携解除＝全削除 service（`unlinkAccount`、`deleteAllUserData` 再利用）
- 連携の R5 unique 衝突ガード（案A 既存優先）+ `POST /api/auth/link`（SEC-001: ctx.userId、ボディ不信頼）
- クライアント orchestration（破壊/非破壊分離）+ AccountLink/AccountMenu UI（2 段階確認）+ App 配線シーム

### テスト
- 新規 18 + 既存維持。全 170 tests green / typecheck / lint / build / i18n 準拠。
