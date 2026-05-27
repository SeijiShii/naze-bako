# D20260527_022 — /flow:tdd _shared/auth（連続実装 対象3）

**状態**: 完了
**コマンド**: /flow:tdd（連続実装モード、P2 _shared/auth を auto-pick）
**実行日**: 2026-05-27
**対象**: _shared/auth（cross-cutting, P2、db 依存✓）
**decision 範囲**: D20260527-123〜127

## 主要決定サマリ
- 段階的認証 O22: AuthProvider interface(O35)+ user-resolver(subject→users.id 遅延作成/昇格)+ requireUser/getAuthContext(SEC-001 userId 出所一元化)+ linkAnonymousToAccount(案A 昇格、子データ保持、冪等)
- テスト: AuthProvider mock + pglite。9 tests GREEN（resolve/context/handoff）
- **Phase 4(実 Clerk アダプタ + SignInPanel/AccountLink/useAuth UI)は実キー必須 → /flow:release に委譲**(PLAN どおり)
- データ引き継ぎ journey の E2E は questions 004 が owner
- 生成: 101/102 + src/services/auth/*

## Decisions

- id: D20260527-123
  command: /flow:tdd
  phase: Step 0.3
  question: 連続実装 次対象
  chosen: _shared/auth（P2、db 依存解決済）
  chosen_type: auto-recommended

- id: D20260527-124
  command: /flow:tdd
  phase: Phase1
  question: AuthProvider 抽象 + resolver
  chosen: AuthProvider interface(verify)+ resolveUser(遅延作成 + 昇格同期)。実 Clerk は release。
  chosen_type: auto-recommended
  context: O35 injectable。mock で no-key テスト、subject→users.id を pglite で検証。
  depends_on: [D20260527-116]

- id: D20260527-125
  command: /flow:tdd
  phase: Phase2
  question: requireUser/getAuthContext(SEC-001)
  chosen: token のみ入力で userId を解決（ボディ user_id 不信頼）。匿名許容、無効は 401。
  chosen_type: auto-recommended
  depends_on: D20260527-124

- id: D20260527-126
  command: /flow:tdd
  phase: Phase3
  question: データ引き継ぎ
  chosen: linkAnonymousToAccount 案A(匿名行を昇格、clerk_user_id 差し替え+is_verified、子データ user_id 不変で保持)、冪等
  chosen_type: auto-recommended
  context: 論点-AUTH-001 案A。所有者強制が壊れない。
  depends_on: D20260527-125

- id: D20260527-127
  command: /flow:tdd
  phase: Phase4/release 委譲
  question: 実 Clerk アダプタ + sign-in UI
  chosen: /flow:release に委譲（@clerk/* + 実キー必須、PLAN の最終 Phase）。本 target は logic complete。
  chosen_type: auto-recommended
  depends_on: D20260527-124

## 生成・更新ファイル
- src/services/auth/{auth-provider,user-resolver,require-user,link-account}.ts + auth.test.ts
- docs/_shared/auth/101_auth_IMPL_REPORT.md + 102_auth_UNIT_TEST_REPORT.md
- docs/_shared/auth/INDEX.md / docs/INDEX.md / docs/AI_LOG/INDEX.md

## 学習・改善
- なし。services 層は db 直接アクセス可(eslint ガードは features/* 限定)、UI/実 Clerk は release という injectable 分担を実証。
