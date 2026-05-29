# _shared/auth 変更計画書（アカウント連携・連携解除＝全削除・プラポリ是正）

> **入力**: `./001_REVISE_SPEC.md`, `../../concept.md` §1.3.2/§5.1/§6, Step 2 で読んだ実装（auth services / legal content / App / route-api / messages）
> **最終更新**: 2026-05-30

---

## 1. 既存ファイル変更一覧

| ファイル | 変更内容（概要） | リスク | 関連 SPEC § |
|---|---|---|---|
| `src/features/legal/content.ts` | `PRIVACY.body` の末尾「アカウントを連携された場合は、お問い合わせ窓口でも開示・訂正・削除に対応します。」を削除 → 「連携後も削除・確認はアプリ内セルフサービス（連携解除で全データ削除）」へ是正 | 低（文面のみ。legal.test の文言アサート更新要） | §2.2, §8.3 |
| `src/lib/messages.ts` | 連携/サインアウト/連携解除のユーザー向け文言を追加（`data`/新 `account` namespace）。既存 `data.delete*` / `errors.reauth` は維持 | 低（i18n: 全て catalog 経由、ハードコード混入禁止） | §7.1 |
| `src/App.tsx` | アカウント連携導線・サインアウト・連携解除（＝全削除）のハンドラ配線。連携解除後は既存 `deleteAllData`（guest token 破棄 + reload）を再利用、サインアウトは非破壊（Clerk signOut + reload、DB 保持） | 中（状態リセット経路を削除と共有、誤って破壊しないこと） | §7.1 |
| `src/server/route-api.ts` | `POST /api/auth/link` を**新規追加**（`linkAnonymousToAccount` を起動）。`DELETE /api/me` は既存のまま流用 | 中（SEC-001 ctx.userId/解決済み匿名 userId スコープ厳守、ボディ user_id 不信頼） | §7.2 |
| `src/services/auth/resolve-session.ts` | 連携後/サインアウト後のセッション解決が既存 guest⇄Clerk 振り分けで成立するか確認（基本変更なし、必要なら微修正） | 低 | §7.2 |
| `src/features/legal/legal.test.tsx` | プラポリ文言アサートを新文面に更新（窓口対応文が無いこと + セルフサービス文言の存在） | 低 | §2.2 |

## 2. 新規ファイル一覧

| ファイル | 責務 | 依存 | LOC 見積 |
|---|---|---|---|
| `src/components/auth/AccountLink.tsx` | 未連携ゲストへ「他の端末にも引き継ぐ＝アカウント連携」導線 UI（_shared/ui トークン、Clerk SignIn/SignUp 起動） | useAuth, messages | 40-70 |
| `src/components/auth/AccountMenu.tsx`（または既存メニューへ統合） | 連携済ユーザーの「サインアウト」「連携を解除してすべて削除（2 段階確認）」導線 | useAuth, messages, api-client | 50-90 |
| `src/services/auth/unlink-account.ts` | 連携解除フローのオーケストレーション（DELETE /api/me → Clerk リンク破棄/サインアウト → ローカル破棄）。実 Clerk 破棄部は release で注入 | delete-account, clerk-auth-provider(interface) | 30-60 |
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

### Phase 1: プラポリ是正（実キー非依存・即時）
- 対象: `content.ts` PRIVACY.body + `legal.test.tsx`
- ゴール: 連携後窓口対応の記述を削除し、連携の有無に依らずセルフサービス明記。文言テスト green。

### Phase 2: 連携解除（＝全削除）フロー
- 対象: `unlink-account.ts`(+test), `App.tsx` 配線, `messages.ts`
- ゴール: 連携解除＝既存 `deleteAllUserData`/`DELETE /api/me` を再利用し全削除 → ローカル破棄 → 新規ゲスト再開。2 段階確認。サインアウトと分離。

### Phase 3: 非破壊サインアウト + 連携導線 UI + link ルート（スキャフォルド）
- 対象: `AccountMenu.tsx`, `AccountLink.tsx`, `App.tsx`, `messages.ts`, `route-api.ts`（POST /api/auth/link）
- ゴール: サインアウト（DB 保持・再読込）、連携導線（Clerk SignIn/SignUp 起動口）、link ルートを mock AuthProvider 上で配線・テスト。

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
