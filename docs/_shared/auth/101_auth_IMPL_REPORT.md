# 実装レポート: _shared/auth

## 実装日時
2026-05-27 11:10 (JST)

## モード
feature (cross-cutting, 連続実装モード 対象3)

## 関連ドキュメント
- 001_auth_SPEC.md / 002_auth_PLAN.md / 003_auth_UNIT_TEST.md
- [AI_LOG](../AI_LOG/D20260527_022_tdd__shared_auth.md)

## 変更一覧

### Phase 1: AuthProvider interface + user-resolver
- `src/services/auth/auth-provider.ts`: `AuthProvider`(verify)+ `VerifiedSession` + `AuthContext`(O35 injectable)
- `src/services/auth/user-resolver.ts`: `resolveUser`(clerk subject → users.id 遅延作成、匿名→検証済の昇格同期)

### Phase 2: requireUser / getAuthContext（SEC-001 userId 出所）
- `src/services/auth/require-user.ts`: `getAuthContext`(匿名許容)+ `requireUser`(無効=401 UnauthorizedError)。**token のみ入力 = ボディ user_id が混入しない**(SEC-001)

### Phase 3: データ引き継ぎ（O22）
- `src/services/auth/link-account.ts`: `linkAnonymousToAccount`(論点-AUTH-001 案A: 匿名 users 行を昇格 = clerk_user_id 差し替え + is_verified、子データ user_id 不変で保持、冪等)

### Phase 4（/flow:release に委譲）
- 実 ClerkAuthProvider アダプタ + SignInPanel/AccountLink/useAuth UI は **@clerk/* + 実キー必須**のため release Phase 2 で配線・目視（PLAN の最終 Phase 方針）

## 実装計画からの差分
| 項目 | 内容 |
|---|---|
| 追加 | resolveUser に検証状態昇格の同期を追加（匿名→検証済を resolve 時に反映） |
| 省略(委譲) | Phase 4 実 Clerk + UI は release（実キー必須）。data-handoff E2E は questions 004 |
| 想定外 | services 層は db 直接アクセス可（eslint SEC-001 ガードは features/* 限定）。userId 出所を token のみに固定して SEC-001 を構造的に担保 |

## PR Description
### タイトル
_shared/auth: 段階的認証(O22) + userId 出所(SEC-001) + データ引き継ぎ
### 概要
Clerk を AuthProvider interface に隠蔽し、subject→users.id 解決・匿名/検証済の段階認証・匿名→アカウント昇格(子データ保持)を実装。実 Clerk + sign-in UI は release。
### 変更内容
- AuthProvider interface + resolver + requireUser/getAuthContext + linkAnonymousToAccount
### テスト
- 9 件 GREEN(resolve 3 + context/requireUser 4 + handoff 2)。typecheck ✓ / lint ✓
