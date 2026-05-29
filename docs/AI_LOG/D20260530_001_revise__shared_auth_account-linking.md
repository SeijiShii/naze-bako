# D20260530_001 — /flow:revise _shared/auth account-linking（アカウント連携 + 連携解除＝全削除 + プラポリ是正）

**状態**: 完了（設計）
**コマンド**: /flow:revise（issue=002 account-linking）
**対象**: _shared/auth（+ _shared/legal プラポリ文面）
**実行日**: 2026-05-30
**実行者**: seiji + Claude

## 改修要望
(1) アカウント連携すると他デバイスにデータを引き継げる（マルチデバイス）。
(2) 連携解除するとデータを全削除する（消去権の行使）。
(3) プラポリの「アカウント連携された場合はお問い合わせ窓口でも開示・訂正・削除に対応します」を削除し、連携ユーザーも**自分でセルフサービス**で行う旨に是正。
なお全データ削除（消去権）機能は revise_001（self-service-delete）で実装済み。

## 含まれる decision 範囲
改修要望確定 / Read スコープ / 連携解除の意味（Class C, ユーザー回答）/ 後方互換 / リリース戦略 / テスト扱い / ロールバック / タグ判定 / マイグレーション要否 / Phase 間チェックポイント。

## 主要決定サマリ
| id | 判断 | type |
|---|---|---|
| D20260530-001 | 改修要望確定（連携実装 + 連携解除＝全削除 + プラポリ是正） | explicit-choice |
| D20260530-002 | Read スコープ = _shared/auth 実装 + _shared/legal content + App/route/messages（推奨範囲どおり） | auto-recommended |
| D20260530-003 | **連携解除の意味**: 非破壊「サインアウト」と破壊的「連携解除（＝全削除）」を**分ける**（共有端末でも安全に離脱可、消去権は既存 deleteAllUserData 再利用） | explicit-choice |
| D20260530-004 | 後方互換 = 互換維持（既存ゲストフロー不変、連携 UI/サインアウト/連携解除を追加） | auto-recommended |
| D20260530-005 | リリース戦略 = 実 Clerk UI 配線は実キー必須のため /flow:release 委譲（既存 IMPL Phase 4 方針を踏襲）、プラポリ是正は即時 | auto-recommended |
| D20260530-006 | テスト扱い = 既存 auth/delete テスト全維持 + 連携解除＝全削除フロー・サインアウト非破壊・マルチデバイス resolve の追加 | auto-recommended |
| D20260530-007 | ロールバック = コード revert（破壊操作はユーザー明示 + 2 段階確認、削除データは復旧不可＝消去権の本旨） | auto-recommended |
| D20260530-008 | マイグレーション不要（users.clerk_user_id 既存、スキーマ不変・行削除のみ） | auto-recommended |
| D20260530-009 | タグ = cross-cutting, auth-required, stateful（anonymous⇄verified）, 個人情報扱い | auto-recommended |

## 依存
- depends_on:
  - feature _shared/auth（D20260527_022 — linkAnonymousToAccount 案A 昇格 / resolveUser / SEC-001 / Clerk を AuthProvider interface に隠蔽）
  - revise _shared/auth self-service-delete（D20260529_007 — deleteAllUserData / DELETE /api/me / プラポリ初版是正）
  - 論点-AUTH-001（連携時データ引き継ぎ方式=案A）/ 論点-AUTH-002（匿名セッション永続性）
  - _shared/legal feature（D20260527_025 — PRIVACY content）
- concept §1.3.2 _shared/auth（O22 段階的認証）/ §5.1 users / §6 Clerk

## 生成・更新したアーティファクト
- docs/_shared/auth/revise_002_20260530_account-linking/{README, INDEX, 001_REVISE_SPEC, 002_REVISE_PLAN, 003_REVISE_UNIT_TEST, 004_REVISE_E2E_TEST}.md
- INDEX 更新: revise サブフォルダ INDEX / _shared/auth INDEX / docs/INDEX
- （マイグレーションなし＝005 未生成）

## 実装事実メモ（Read 結果、設計の根拠）
- `link-account.ts`: `linkAnonymousToAccount(db, anonUserId, accountClerkId) → {mergedUserId, alreadyLinked}`（案A 昇格・冪等）実装済。
- `clerk-auth-provider.ts`: 実 ClerkAuthProvider（verifyToken）あり、release で JWT テンプレート/実キー確定。
- `route-api.ts`: `DELETE /api/me`（line 99）実装済。`POST /api/auth/link` は**未実装**（本改修で追加）。
- `App.tsx`: `deleteAllData`（line 132）+ ExportPanel onDeleteAll（249）。サインイン/連携/サインアウト UI は**未実装**。
- `messages.ts`: `data.{deleteTitle/deleteBody/deleteCta/deleteConfirm}` + `errors.reauth` あり。連携/サインアウト/連携解除文言は**未実装**（追加）。

## 学習・改善
- 既存 revise（self-service-delete）が「ゲストは特定不可→セルフサービス、連携後は窓口」と書いた直後に、本 revise で「連携後も窓口に頼らずセルフサービス」へ再是正。窓口運用を持たない個人運営では**連携の有無に関わらずセルフサービス**で統一するのが一貫する（窓口は履行体制を持てないと約束倒れになる）。

## Decisions

- id: D20260530-001
  timestamp: 2026-05-30T07:55:00+09:00
  command: /flow:revise
  phase: Step 1.2 改修要望取得
  question: 改修要望の確定
  options: [連携実装+連携解除=全削除+プラポリ是正]
  recommended: 要望どおり
  chosen: アカウント連携（他デバイス引き継ぎ）+ 連携解除＝全データ削除 + プラポリ「窓口対応」文面の削除（セルフサービスへ是正）
  chosen_type: explicit-choice
  depends_on: [D20260527-022, D20260529-023, D20260529-025]
  context: |
    全削除（消去権）は実装済み。連携は service 層（linkAnonymousToAccount）まで実装済みで UI/サインアウト/連携解除が未実装。

- id: D20260530-002
  timestamp: 2026-05-30T07:55:30+09:00
  command: /flow:revise
  phase: Step 2.2 Read スコープ
  question: Read スコープの確定
  options: [推奨範囲, 絞る, 広げる]
  recommended: _shared/auth 実装一式 + _shared/legal content + App.tsx/route-api/messages + 既存 revise_001
  chosen: 推奨範囲
  chosen_type: auto-recommended
  depends_on: []
  context: |
    auth services（link-account/delete-account/resolve-session/clerk-auth-provider/user-resolver/require-user/guest-token）、legal content.ts、route-api.ts、App.tsx、messages.ts、既存 revise_001 SPEC。

- id: D20260530-003
  timestamp: 2026-05-30T07:56:00+09:00
  command: /flow:revise
  phase: Step 3.1 改修固有（動機/意味の確定）
  question: 「連携解除＝全削除」だが、連携ユーザーが「このデバイスを切り離したいだけ（データは残して再連携したい）」ケースの導線は？
  options: [サインアウトと連携解除を分ける, 連携解除=全削除のみ（サインアウトなし）, 連携解除=ゲストに戻す（同期解除しデータは端末ローカルへ）]
  recommended: サインアウトと連携解除を分ける
  chosen: サインアウトと連携解除を分ける（非破壊サインアウト + 破壊的連携解除＝全削除）
  chosen_type: explicit-choice
  depends_on: [D20260529-023]
  context: |
    Class C（破壊的操作の意味確定、人間判断必須）。共有/借用端末で安全に離脱できるよう非破壊サインアウトを別導線で用意。
    連携解除（＝消去権）は既存 deleteAllUserData を再利用 + Clerk リンク破棄。

- id: D20260530-004
  timestamp: 2026-05-30T07:56:30+09:00
  command: /flow:revise
  phase: Step 3.1 後方互換
  question: 後方互換性方針
  options: [互換維持, 段階的非互換, 一括非互換]
  recommended: 互換維持
  chosen: 互換維持（既存ゲストフロー・既存 API 不変。連携導線/サインアウト/連携解除を追加、プラポリ文面のみ修正）
  chosen_type: auto-recommended
  depends_on: []
  context: スキーマ不変、追加 + 文面修正のみ。

- id: D20260530-005
  timestamp: 2026-05-30T07:57:00+09:00
  command: /flow:revise
  phase: Step 3.1 リリース戦略
  question: リリース戦略
  options: [一括, 段階的, フィーチャーフラグ]
  recommended: 二層（プラポリ即時 + 実 Clerk UI は release 委譲）
  chosen: プラポリ是正 + ロジック/UI スキャフォルドは即時、実 Clerk アダプタ配線（SignIn/AccountLink/SignOut/Unlink の実キー連携）は /flow:release（実キー必須）で配線・目視
  chosen_type: auto-recommended
  depends_on: [D20260527-022]
  context: feature IMPL Phase 4（実 Clerk + UI は release）の方針を踏襲。

- id: D20260530-006
  timestamp: 2026-05-30T07:57:30+09:00
  command: /flow:revise
  phase: Step 3.1 既存テストの扱い
  question: 既存テストの扱い
  options: [全維持, 一部修正, 一部削除]
  recommended: 全維持 + 追加
  chosen: 既存 auth/delete テスト全維持 + 連携解除＝全削除・非破壊サインアウト・マルチデバイス resolve の追加。プラポリ文言テストは新文面に更新
  chosen_type: auto-recommended
  depends_on: [D20260529-023]
  context: deleteAllUserData の D1-D4 は不変。legal content テストは文面変更で更新。

- id: D20260530-007
  timestamp: 2026-05-30T07:58:00+09:00
  command: /flow:revise
  phase: Step 3.1 ロールバック
  question: ロールバック方針
  options: [コード revert, フラグ OFF, DB rollback]
  recommended: コード revert
  chosen: コード revert（DB rollback 不要＝スキーマ不変）。連携解除の削除は復旧不可だがユーザー明示 + 2 段階確認で誤操作防止
  chosen_type: auto-recommended
  depends_on: []
  context: 破壊操作の不可逆は消去権の本旨。

- id: D20260530-008
  timestamp: 2026-05-30T07:58:30+09:00
  command: /flow:revise
  phase: Step 4.1 マイグレーション要否
  question: マイグレーション要否
  options: [要, 不要]
  recommended: 不要
  chosen: 不要（users.clerk_user_id 既存、連携＝既存匿名行昇格、連携解除＝行削除。スキーマ変更なし）
  chosen_type: auto-recommended
  depends_on: [D20260527-022]
  context: 案A（匿名行昇格）はスキーマ不変。

- id: D20260530-009
  timestamp: 2026-05-30T07:59:00+09:00
  command: /flow:revise
  phase: Step 3.2 タグ判定
  question: 機能性質タグ
  options: [cross-cutting, auth-required, stateful, 個人情報扱い]
  recommended: 全該当
  chosen: cross-cutting / auth-required / stateful（anonymous⇄verified）/ 個人情報扱い
  chosen_type: auto-recommended
  depends_on: [D20260527-022]
  context: 既存 auth SPEC タグ + 個人情報（連携解除＝削除）を継承。
