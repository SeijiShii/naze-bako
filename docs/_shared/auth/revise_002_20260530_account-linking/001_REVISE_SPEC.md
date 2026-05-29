# _shared/auth 変更仕様書（アカウント連携・連携解除＝全削除・プラポリ是正）

> **改修種別**: 機能拡張（マルチデバイス連携の実装）+ 機能変更（連携解除の意味確定）+ 法務文面修正
> **issue / slug**: 002 / account-linking
> **基準 SPEC**: `../001_auth_SPEC.md` / `../../legal/001_legal_SPEC.md`
> **最終更新**: 2026-05-30
> **タグ**: cross-cutting, auth-required, stateful（anonymous⇄verified）, 個人情報扱い
> **由来**: ユーザー要望（マルチデバイス引き継ぎ + 消去権の一貫運用）

---

## 1. 変更概要

ゲスト（匿名）で始めたデータを**アカウント連携**で複数デバイスに引き継げるようにする（O22 段階的認証の UI/フロー完成）。
連携ユーザーの離脱導線を 2 つに分ける:
- **サインアウト（非破壊）**: この端末のセッションを切るだけ。データはアカウントに残り、再サインインで復元（マルチデバイスの基盤）。
- **連携解除（破壊的＝全データ削除）**: アカウントとひも付く全データを消去（消去権の行使、既存 `deleteAllUserData` を再利用）+ Clerk リンク破棄。

あわせてプライバシーポリシーの「連携された場合は窓口でも開示・訂正・削除に対応」を削除し、**連携の有無に関わらずアプリ内セルフサービス**で行う旨に是正（窓口履行体制を持たない個人運営の実態に整合、O12×O22）。

## 2. 変更前 vs 変更後

### 2.1 UC 変更
| UC ID | 変更前 | 変更後 | 理由 |
|---|---|---|---|
| 連携（O22） | サービス層 `linkAnonymousToAccount` のみ実装、UI/導線なし（release 委譲） | 「アカウントを連携」UI を提供。連携後は別端末で同一アカウントにサインイン→同一データを参照（マルチデバイス） | 要望(1) |
| 離脱（新規） | なし（ゲストのみ＝端末ローカル相当） | **サインアウト**（非破壊）と**連携解除＝全削除**（破壊的）を分けて提供 | 要望(2) + Class C 判断 |
| データ削除 | ゲストはセルフサービス、**連携後は窓口対応**（revise_001 文面） | 連携後も**セルフサービス**（連携解除＝全削除）。窓口対応の記載を削除 | 要望(3) |
<!-- spec-review R1: プラポリ是正は既に commit 15ce6e8 で実装済 + legal.test.tsx が新文言を assert 済。本 revise の「変更前=窓口でも対応します」文は現 content.ts に不在。本項のプラポリ是正は verify-only（新規実装なし、既存 green の維持確認）に再分類。 -->
<!-- spec-review R2: 「連携解除＝全削除」の再利用先は service deleteAllUserData / DELETE /api/me（App.tsx の UI ハンドラ deleteAllData は流用しない）。delete-account.test が「書き出し画面=confirm1回 / unlink=2段階確認・別導線・別ハンドラ」を明示ロックイン済のため、UI 経路を共有すると矛盾。2段階確認は unlink 専用 UI が持つ。 -->
<!-- spec-review R4: マルチデバイス claim 成立を確認。resolve-session(issuer 振り分け)→user-resolver.resolveUser(clerkUserId→users.id, get-or-create)、users.clerk_user_id は unique+notNull、link は clerk_user_id を差し替え昇格。同一 Clerk subject は既存 verified 行へ resolve され重複行は作られない。 -->


### 2.2 入出力変更
| 対象 | 変更前 | 変更後 | 互換性 |
|---|---|---|---|
| `<AccountLink/>` UI | 未配線 | 連携導線を表示（未連携ゲストに「他の端末にも引き継ぐ」案内） | 追加のみ |
| サインアウト UI/動作 | なし | Clerk `signOut()`（クライアント）→ ローカルトークン破棄 → 再読込（データは DB に保持） | 追加のみ |
| 連携解除 UI/動作 | なし | 2 段階確認 → `DELETE /api/me`（既存）で全データ削除 → Clerk リンク破棄/サインアウト → ローカル破棄 → 新規ゲストとして再開 | 追加のみ |
| `POST /api/auth/link` | **未実装**（route-api に無し） | 新規追加。連携時にサービス層 `linkAnonymousToAccount`（案A 昇格、冪等）を起動 | 追加のみ |
| プラポリ `PRIVACY.body` | 「…アカウントを連携された場合は、お問い合わせ窓口でも開示・訂正・削除に対応します。」 | 当該文を削除し「連携後も削除・確認はアプリ内セルフサービス（連携解除で全データ削除）」へ | 文面修正 |

### 2.3 データモデル変更
| エンティティ | 変更内容 | マイグレーション要否 |
|---|---|---|
| users | 変更なし（`clerk_user_id` 既存。連携＝匿名行昇格＝clerk_user_id 差し替え + is_verified、連携解除＝行削除） | 不要 |
| 子データ（questions/investigations/ai_usage/credits/pdf_purchases/feedback） | 変更なし（連携時 user_id 不変＝案A、連携解除時 user_id スコープ削除） | 不要 |

### 2.4 バリデーション・エラー変更
| 対象 | 変更前 | 変更後 |
|---|---|---|
| 連携先が既存データ保有（E-02 / 論点-AUTH-001） | 409/マージ方針（未配線） | MVP は「別端末で同一アカウントにサインイン＝同一 users.id 参照」を主経路とし、**両端末に別データがある合流は MVP 非対応**（既存優先、複雑マージは v2）。UI で注意喚起 + **BE ガード必須（R5）** |
<!-- spec-review R5: users.clerk_user_id は unique+notNull。端末 B の新規 guest 行を端末 A 使用済の accountClerkId へ link すると linkAnonymousToAccount の UPDATE clerk_user_id=accountClerkId が unique 違反→500。UX 注意喚起だけでは防げない。MVP は案A(既存優先)を BE 実装: link 前に accountClerkId の既存 users 行有無を確認し、既存あり→既存行へ resolve(端末 B の未連携 guest 行は破棄/放置, alreadyLinked 相当の no-op)、既存なし→従来昇格。tdd 着手前に確定(論点-AUTH-003 を BE ガード込みで格上げ)。 -->

| 連携解除（全削除） | — | SEC-001: `ctx.userId` スコープのみ削除。未認証は 401。2 段階確認必須 |

## 3. 影響範囲
| 対象 | 影響度 | 説明 |
|---|---|---|
| _shared/auth | 高 | 連携 UI 配線 / サインアウト / 連携解除（＝全削除）フロー / POST /api/auth/link |
| _shared/legal | 中 | プラポリ文面是正（content.ts、連携後の窓口対応記述を削除） |
| App / route-api | 中 | サインアウト・連携解除導線の配線、削除後の状態リセット、link ルート追加 |
| 既存ゲストフロー | 低 | 不変（連携しなければ従来どおり） |
| 実 Clerk アダプタ（clerk-auth-provider） | 高（release） | 実キー必須の配線・JWT テンプレート・目視は /flow:release |

## 4. 後方互換性
- **互換維持**: ✅。既存ゲストフロー・既存 API（`DELETE /api/me` 等）は不変。連携導線・サインアウト・連携解除・`POST /api/auth/link` を**追加**し、プラポリ文面を修正するのみ。
- 非互換変更: なし。

## 5. ロールバック方針
- **コード revert で戻せる**: ✅（スキーマ不変＝DB rollback 不要）。
- 連携解除（全削除）で消えたデータは**復旧不可**（＝消去権の本旨）。誤操作防止に **2 段階確認 + 「取り消せません」明示**。
- サインアウトは非破壊なので revert 容易。

## 6. リリース戦略
- **方式**: 二層リリース。
  1. **即時**: プラポリ文面是正 + ロジック/UI スキャフォルド + テスト（実 Clerk 非依存部分）。
  2. **/flow:release 委譲**: 実 Clerk アダプタ配線（SignIn/AccountLink/SignOut/Unlink の実キー連携・JWT テンプレートの verified クレーム・連携先 Clerk ユーザーの破棄）と実機目視（既存 IMPL Phase 4 方針＝実キー必須を踏襲）。
- フィーチャーフラグ: 不要（連携 UI は Clerk 設定有無で自然に出し分け＝未設定時は従来ゲストのみ）。

## 7. 詳細仕様（新仕様）

### 7.1 詳細 UC（新仕様）
- **UC-LINK 連携**: 未連携ゲストが「アカウントを連携」→ Clerk サインイン/サインアップ → `linkAnonymousToAccount`（案A: 匿名 users 行を昇格、clerk_user_id 差し替え + is_verified、子データ user_id 不変）。以後、別端末で同一アカウントにサインインすると `resolveUser` が同一 users.id を解決し**同一データを参照**（マルチデバイス引き継ぎ）。
<!-- spec-review R4: 解決経路 = resolveSession(issuer 振り分け→{clerkUserId,isVerified}) → resolveUser(clerkUserId→users.id get-or-create)。users.clerk_user_id unique+notNull により同一 Clerk subject は常に同一 users 行へ解決(重複行は clerkUserId 不一致時のみ作成)。新端末は最初 guest issuer で別 guest 行を持つが、Clerk サインイン後は issuer=Clerk で既存 verified 行へ収束する。 -->

- **UC-SIGNOUT サインアウト（非破壊）**: 「サインアウト」→ Clerk `signOut()` → ローカルトークン破棄 → 再読込。DB のデータは clerk_user_id に紐づき保持。再サインインで復元。
- **UC-UNLINK 連携解除（破壊的＝全削除）**: 「連携を解除してすべて削除」→ 2 段階確認 → `DELETE /api/me`（既存、`ctx.userId` 全データ削除）→ Clerk リンク破棄/サインアウト（release: Clerk ユーザー削除）→ ローカル破棄 → 新規ゲストとして再開。

### 7.2 入出力（新仕様）
- `linkAnonymousToAccount(db, anonUserId, accountClerkId) → { mergedUserId, alreadyLinked }`（既存、冪等）。配線: 連携 UI / 新規 `POST /api/auth/link`。
- `signOut()`（クライアント Clerk）+ ローカルトークン破棄（既存 guest token 破棄ロジックを Clerk セッションにも適用）。
- `DELETE /api/me`（既存）→ 204。連携解除はこれ + Clerk リンク破棄を組み合わせる。
<!-- spec-review R2/R3: 連携解除の「全削除」は service deleteAllUserData(DELETE /api/me 経由)を再利用。ローカルトークン破棄は clearGuestToken という helper は存在しない(grep 0 件)ため、UI 層(App/AccountMenu)が localStorage.removeItem(STORAGE_KEY='naze-bako-guest-token') + reload で実施。service 層 unlink-account.ts は Node 実行で localStorage 不可のため、責務を「DB 全削除(+release で Clerk 破棄)」に限定し、ローカル破棄は UI へ委譲(P11 副作用層分離)。 -->


### 7.3 データモデル（新仕様）
- 変更なし（§2.3）。連携＝昇格（行維持）、連携解除＝行削除。

### 7.4 バリデーション・エラー（新仕様）
- 連携解除/全削除は `ctx.userId` のみ（SEC-001）。未認証 401。
- `POST /api/auth/link` はボディの user_id を信頼せず、解決済み匿名 userId と認証後 Clerk subject のみ使用（SEC-001）。
<!-- spec-review R6: anon userId の解決経路を明示 — link ルートは (1) 現 guest Bearer token を requireUser で解決し ctx.userId=anon userId、(2) Clerk subject は検証済セッションから取得、で linkAnonymousToAccount(db, ctx.userId, clerkSubject) を起動。ボディ値は一切使わない。未認証(guest token 無効)は 401(L4)。 -->
- 連携先が両端末に別データ保有の合流は MVP 非対応（§2.4、論点-AUTH-003）。<!-- spec-review R5: 「非対応」は BE で unique 衝突を回避する案A ガード実装込み(§2.4 参照)。文言注意のみでは不可。 -->

### 7.5 機能固有 NFR + 既存連携（新仕様）
- 秘密管理: Clerk SECRET は server side のみ（O25、既存 ClerkAuthProvider が `CLERK_SECRET_KEY` を server で参照）。
- 可逆性（O35）: Clerk 依存は `AuthProvider` interface に隠蔽済、テストは mock 注入（既存方針継続）。
- 消去権/可搬性: 連携解除（削除）+ 既存エクスポートでデータ主体権利を充足（GDPR/個情法、連携の有無に依らずセルフサービス）。

## 8. タグ別追加項目
### 8.1 認可（auth-required）
- userId 出所は middleware 解決の `ctx.userId` のみ（SEC-001）。連携・連携解除・サインアウトいずれも本人スコープ。

### 8.2 状態遷移（anonymous ⇄ verified）
```mermaid
stateDiagram-v2
  [*] --> anonymous: ゲスト開始
  anonymous --> verified: アカウント連携（linkAnonymousToAccount, 案A 昇格）
  verified --> verified: 別端末サインイン（同一データ参照＝マルチデバイス）
  verified --> anonymous: サインアウト（非破壊・DB 保持）→ 再サインインで verified へ復帰可
  verified --> [*]: 連携解除＝全削除（DELETE /api/me + Clerk 破棄）→ 新規ゲストで再開
```

### 8.3 個人情報扱い
- プラポリは連携の有無に関わらず**セルフサービス**（削除＝連携解除/全削除、確認＝書き出し）を明記。窓口対応の約束は削除（履行体制を持たないため）。

## 9. 未決事項

### [論点-AUTH-003] 両端末に別データがある状態での連携（合流）方針
- **影響範囲**: linkAnonymousToAccount, users/子データ, §2.4 E-02
- **詰めるべき問い**: 端末 A をアカウント X に連携済、端末 B（別ゲストデータあり）で同じアカウント X にサインインした場合、B のゲストデータをどう扱うか（破棄 / 合算 / 確認）
- **候補案**: 案 A: B のローカルゲストデータは破棄し X の既存データを参照（既存優先）/ 案 B: 単純合算 / 案 C: ユーザーに確認
- **推奨**: 案 A（MVP）。理由: 案A 昇格方式と整合し所有者強制が壊れにくい。複雑マージ/合算は v2。UI で「この端末の未連携データは引き継がれません」と事前注意。
<!-- spec-review R5: 本論点は UX 延期では不十分。clerk_user_id unique+notNull のため link 時の UPDATE が既存行と衝突し 500 を起こす。案A を BE 実装として確定: link 前に accountClerkId の既存 users 行有無を確認 → 既存あり=既存行へ resolve(端末 B 未連携 guest 行は破棄/放置, no-op 返却) / 既存なし=従来昇格。これにより unique 違反回避 + 既存優先を両立。tdd Phase3 で実装必須。 -->
- **判断期限**: /flow:tdd 着手時（実 Clerk 配線前に確定）<!-- spec-review R5: auto-pick で案A(BE ガード込み)を確定済。tdd 実装対象。 -->
- **担当**: seiji

### [論点-AUTH-004] 連携解除時の Clerk ユーザー本体の扱い
- **影響範囲**: clerk-auth-provider, /flow:release
- **詰めるべき問い**: 連携解除＝全削除時に Clerk ユーザー自体も削除するか（Clerk Admin API、server side）、それともアプリ DB のデータ削除 + サインアウトに留めるか
- **候補案**: 案 A: アプリ DB 全削除 + サインアウト + ローカル破棄（Clerk アカウント本体は残す）/ 案 B: Clerk ユーザーも削除（完全消去）
- **推奨**: 案 B（完全消去が消去権として明快）。ただし Clerk Admin API は実キー必須 → /flow:release で配線・確認。MVP の即時部分は案 A 相当（DB 全削除 + サインアウト）で先行可。
- **判断期限**: /flow:release（実 Clerk 配線時）
- **担当**: seiji

## 10. 更新履歴
| 日付 | 変更概要 | 実行者 |
|---|---|---|
| 2026-05-30 | 初版作成（連携 UI + サインアウト/連携解除分離 + プラポリ是正） | /flow:revise |
