# _shared/auth 変更計画書（アカウント連携・連携解除＝全削除・プラポリ是正）

> **入力**: `./001_REVISE_SPEC.md`, `../../concept.md` §1.3.2/§5.1/§6, Step 2 で読んだ実装（auth services / legal content / App / route-api / messages）
> **最終更新**: 2026-05-30

---

## 1. 既存ファイル変更一覧

| ファイル | 変更内容（概要） | リスク | 関連 SPEC § |
|---|---|---|---|
| `src/features/legal/content.ts` | **既に是正済（commit 15ce6e8）**。現 content.ts は「お問い合わせ窓口での個別対応は行っておりません」=セルフサービス明記。本 revise では **変更なし（verify-only）** | 低（既存 green 維持確認のみ） | §2.2, §8.3 |
<!-- spec-review R1: content.ts は本 revise 開始前に是正済。SPEC が削除対象とする「窓口でも…対応します」文は現コードに不在。新規編集なし、legal.test も既に新文言を assert 済のため verify-only。 -->
| `src/lib/messages.ts` | 連携/サインアウト/連携解除のユーザー向け文言を追加（`data`/新 `account` namespace）。既存 `data.delete*` / `errors.reauth` は維持 | 低（i18n: 全て catalog 経由、ハードコード混入禁止） | §7.1 |
| `src/App.tsx` | アカウント連携導線・サインアウト・連携解除（＝全削除）のハンドラ配線。連携解除は **unlink 専用ハンドラ**（service deleteAllUserData / DELETE /api/me 再利用 + 2段階確認 + localStorage.removeItem(STORAGE_KEY) + reload）。書き出し画面の `deleteAllData`（confirm1回）とは別経路。サインアウトは非破壊（Clerk signOut + reload、DB 保持） | 中（unlink と deleteAllData の経路を共有しない。signout は deleteAllUserData を呼ばない） | §7.1 |
<!-- spec-review R2: 連携解除は App.deleteAllData(UI・confirm1回内蔵)を流用しない。service deleteAllUserData(DELETE /api/me)を再利用し、2段階確認は unlink 専用ハンドラ/UI が持つ。delete-account.test が両者の分離をロックイン済。 -->
<!-- spec-review R3: clearGuestToken は不在。ローカル破棄は localStorage.removeItem(STORAGE_KEY='naze-bako-guest-token')（App.tsx 既存パターン）。任意で guest-token.ts に clearGuestToken() を新設し App.deleteAllData/unlink で共有してもよい(重複排除)。 -->
| `src/server/route-api.ts` | `POST /api/auth/link` を**新規追加**。requireUser(guest token)→ctx.userId=anon userId、Clerk subject は検証済セッションから取得し `linkAnonymousToAccount(db, ctx.userId, clerkSubject)` を起動。link 前に accountClerkId の既存 users 行有無を確認し既存あれば no-op(案A, R5)。`DELETE /api/me` は既存のまま流用 | 中→高（SEC-001 ctx.userId スコープ厳守・ボディ不信頼 + R5 unique 衝突ガード） | §7.2/§7.4 |
<!-- spec-review R6: anon userId は requireUser(現 guest Bearer token)→ctx.userId で解決。ボディ user_id は不信頼。 -->
<!-- spec-review R5: clerk_user_id unique+notNull。link 前に accountClerkId 既存行を確認し、既存なら既存行へ resolve して no-op(端末 B 未連携 guest 行は破棄/放置)、無ければ昇格。unique 違反(500)を回避。 -->
| `src/services/auth/resolve-session.ts` | 連携後/サインアウト後のセッション解決が既存 guest⇄Clerk 振り分けで成立するか確認（基本変更なし、必要なら微修正） | 低 | §7.2 |
| `src/features/legal/legal.test.tsx` | プラポリ文言アサートを新文面に更新（窓口対応文が無いこと + セルフサービス文言の存在） | 低 | §2.2 |

## 2. 新規ファイル一覧

| ファイル | 責務 | 依存 | LOC 見積 |
|---|---|---|---|
| `src/components/auth/AccountLink.tsx` | 未連携ゲストへ「他の端末にも引き継ぐ＝アカウント連携」導線 UI（_shared/ui トークン、Clerk SignIn/SignUp 起動） | useAuth, messages | 40-70 |
| `src/components/auth/AccountMenu.tsx`（または既存メニューへ統合） | 連携済ユーザーの「サインアウト」「連携を解除してすべて削除（2 段階確認）」導線 | useAuth, messages, api-client | 50-90 |
| `src/services/auth/unlink-account.ts` | 連携解除フローのオーケストレーション（service deleteAllUserData → release で Clerk リンク破棄/サインアウト）。**ローカル破棄(localStorage)は service の責務外＝呼び出し元 UI が実施**（service は Node 実行で DOM 不可）。実 Clerk 破棄部は release で注入 | delete-account(service), clerk-auth-provider(interface) | 30-60 |
<!-- spec-review R2/R3: 再利用先は service deleteAllUserData(UI deleteAllData ではない)。ローカル破棄は UI 委譲(P11 層分離)。 -->
| `src/services/auth/unlink-account.test.ts` | 連携解除＝全削除の単体テスト（既存 deleteAllUserData 呼び出し + 非破壊サインアウトとの分離） | mock AuthProvider | 40-70 |

> 注: `useAuth`/`AccountLink` のスタブは feature SPEC §1 に定義済。本改修で実体を配線。実 Clerk 連携（@clerk/* + 実キー + JWT テンプレート）は /flow:release。

## 3. 削除ファイル一覧
| ファイル | 削除理由 | 代替 |
|---|---|---|
| （なし） | — | — |

## 4. マイグレーション要否
- DB スキーマ変更: ❌（users.clerk_user_id 既存、連携＝昇格・連携解除＝行削除）
- 既存データ変換: ❌
- 設定ファイル変更: ❌（Clerk 実キー/JWT テンプレートは release の env 設定）
- ストレージパス変更: ❌
- → **005_REVISE_MIGRATION.md 不要**

## 5. 実装 Phase 分割（`/flow:tdd-phase` 連携）

### Phase 1: プラポリ是正（**verify-only — 既実装**）
- 対象: `content.ts` PRIVACY.body + `legal.test.tsx`
- ゴール: **新規実装なし**。commit 15ce6e8 で是正済 + legal.test も新文言を assert 済。現状 green の維持確認のみ。
<!-- spec-review R1: Phase1 は既に done。実装着手不要、回帰確認に留める。 -->

### Phase 2: 連携解除（＝全削除）フロー
- 対象: `unlink-account.ts`(+test), `App.tsx` 配線, `messages.ts`
- ゴール: 連携解除＝既存 `deleteAllUserData`/`DELETE /api/me` を再利用し全削除 → ローカル破棄 → 新規ゲスト再開。2 段階確認。サインアウトと分離。

### Phase 3: 非破壊サインアウト + 連携導線 UI + link ルート（スキャフォルド）
- 対象: `AccountMenu.tsx`, `AccountLink.tsx`, `App.tsx`, `messages.ts`, `route-api.ts`（POST /api/auth/link）
- ゴール: サインアウト（DB 保持・再読込）、連携導線（Clerk SignIn/SignUp 起動口）、link ルートを mock AuthProvider 上で配線・テスト。link ルートに R5 の unique 衝突ガード(案A)と R6 の anon userId 解決(requireUser)を実装。
<!-- spec-review R8: main.tsx に ClerkProvider/router 無し。Phase3 は mock AuthProvider のみで配線、実 Clerk UI は Phase4/release。 -->
<!-- spec-review R5/R6: link ルートで unique 衝突ガード + requireUser 経由 anon userId 解決を必ず実装。 -->

### Phase 4: 実 Clerk アダプタ配線（/flow:release 委譲・実キー必須）
- 対象: `clerk-auth-provider.ts` 実配線、JWT テンプレート（verified クレーム）、SignIn/AccountLink/SignOut/Unlink の実キー連携、連携解除時の Clerk ユーザー破棄（論点-AUTH-004）
- ゴール: 実キーでマルチデバイス引き継ぎ・連携解除を実機目視。

## 6. 依存関係順序
```mermaid
graph TD
  P1[Phase1 プラポリ是正] --> P2[Phase2 連携解除=全削除]
  P2 --> P3[Phase3 サインアウト+連携導線+linkルート]
  P3 --> P4[Phase4 実Clerk配線/release]
```

## 7. ロールアウト計画
| ステップ | 内容 | 期日 | 検証方法 |
|---|---|---|---|
| 1 | Phase1-3 実装（実キー非依存）+ unit/E2E(mock) green | /flow:tdd | テスト + ローカル |
| 2 | Phase4 実 Clerk 配線 + 実機目視（マルチデバイス引き継ぎ・連携解除） | /flow:release | 実キー + スマホ実機 |

## 8. リスク・注意点
- 連携解除（破壊）とサインアウト（非破壊）の導線・コードを明確に分離（誤って全削除しない）。2 段階確認必須。
- i18n: 追加文言は必ず messages catalog 経由（接尾辞・区切りのハードコード禁止、グローバル指針）。
<!-- spec-review R7: messages.ts は ja 単一ロケール(en 無し)。新規 account/signout/unlink + 2段階確認ダイアログ文 + 「取り消せません」明示は ja catalog(例 ja.account.*) に追加。en 追加は本 revise スコープ外。 -->
- SEC-001: link/unlink/delete は `ctx.userId`（link は解決済み匿名 userId）スコープ厳守。ボディ user_id 不信頼。
- 論点-AUTH-003（両端末別データ合流）/ 論点-AUTH-004（Clerk ユーザー本体削除）は tdd/release 前に確定。

## 9. 完了の定義 (DoD)
- [ ] Phase 1-3 完了（実キー非依存部分）
- [ ] 単体テスト: 連携解除＝全削除 / 非破壊サインアウト / プラポリ新文言 green、既存 delete D1-D4 維持
- [ ] E2E（mock）: 連携→別端末参照（資格情報差し替えシミュレート）/ サインアウト非破壊 / 連携解除全削除
- [ ] プラポリから窓口対応記述が消えセルフサービス明記
- [ ] `/flow:spec-review` 通過
- [ ] Phase 4 は /flow:release で実機確認（マルチデバイス引き継ぎ・連携解除）

## 10. 更新履歴
| 日付 | 変更概要 | 実行者 |
|---|---|---|
| 2026-05-30 | 初版作成 | /flow:revise |
