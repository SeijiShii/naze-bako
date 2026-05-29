<!-- auto-generated-start -->
# 設計レビューレポート — _shared/auth (revise_002 account-linking)

**レビュー日**: 2026-05-30
**レビュー実施者**: Claude (Opus 4.8 1M) + seiji
**対象**: _shared/auth revise_002（アカウント連携 / サインアウト・連携解除分離 / プラポリ是正）
**入力**: docs/_shared/auth/revise_002_20260530_account-linking/001-004 + 001_auth_SPEC + revise_001 + concept §1.3.2/§5.1/§6
**観点ソース**: 組み込みチェックリスト + ~/.claude/flow-data/review-perspectives.md (P1..P84)
**モード**: auto-pick
**severity-threshold**: low（Info も参考掲載）

## 1. レビューサマリー

| 観点 | 評価 | 備考 |
|------|------|------|
| 仕様の明確性 | 要確認 | プラポリ「変更前」基線が陳腐化(R1) |
| 既存パターンとの一貫性 | 要確認 | deleteAllData(UI) と deleteAllUserData(service) の混同(R2) |
| 影響範囲・副作用 | 要確認 | clerk_user_id unique 制約の合流衝突(R5) |
| API 流用・責務逸脱 | 要確認 | unlink が UI 削除ハンドラを流用しかけ(R2) |
| 既存実装の再利用 | 要確認 | clearGuestToken は不在、localStorage 直接(R3) |
| API 設計 | OK | POST /api/auth/link 命名・契約は妥当(SEC 詳細化 R6) |
| エラーハンドリング | OK | U2/U3/S2 異常系を網羅 |
| テストカバレッジ | OK | L/U/S/P + 回帰、破壊/非破壊分離 S1 を明示 |
| データ移行・互換性 | OK | スキーマ不変、互換維持 |
| 権限・認可(SEC-001) | 要確認 | link の anon userId 解決経路を明示(R6) |
| UX・操作性 | OK | 2段階確認/誤操作防止/不可逆明示 |
| i18n | OK | catalog 経由、ja 単一ロケール(R7) |
| マルチデバイス正当性 | OK | resolve-session+user-resolver+unique で成立(R4) |
| 学習済み観点(P 系) | 適用 | P11/P19/P32/P57/P68/P77 |

**Critical: 0 / High: 3 (R1,R2,R5) / Medium: 2 (R3,R6) / Low: 1 (R7) / Info: 3 (R4,R8,D-AUTH-004)**

> **tdd 着手前に確定すべき High**: R5（clerk_user_id unique 衝突 = 論点-AUTH-003 を BE 実装込みで格上げ）、
> R2（unlink の再利用先を service に確定）。R1 は手戻りではなく「既に done」=スコープ縮小。

## 2. 指摘事項 (severity 降順)

### [R1] Phase1 プラポリ是正は既に実装+テスト済（基線陳腐化） (severity=High)
- **対象**: 001 §2.2, 002 §1/Phase1, 003 LG1/P1
- **現状**: SPEC §2.2 は「アカウントを連携された場合は、お問い合わせ窓口でも開示・訂正・削除に対応します。」を削除対象とする。
- **問題**: 当該文は **既にコードに存在しない**。commit `15ce6e8`(2026-05-30) が content.ts を是正済で、現 content.ts 50 行目は「お問い合わせ窓口での個別対応は行っておりません」=セルフサービス。legal.test.tsx も「窓口[^。]*(対応します)」不在 + 'セルフサービス'含有を既に assert。P57/P68: 「変更前」と実コードの突合せ漏れ。
- **推奨**: Phase1 は **verify-only**（新規実装なし）に再分類。SPEC §2.2「変更前」を「(既に是正済 — 本 revise では現状維持の検証のみ)」と明示。003 LG1/P1 は「既存 green の維持確認」に格下げ。
- **種別**: 指摘事項(自動反映)
- **chosen**: verify-only に再分類、基線注記を追加
- **反映先**: 001 §2.2, 002 §1 / Phase1

### [R2] 連携解除は service deleteAllUserData を再利用すべき（UI deleteAllData ではない） (severity=High)
- **対象**: 001 §2.2/§7.2, 002 §1(行14)/§2/Phase2
- **現状**: PLAN は「連携解除後は既存 `deleteAllData`(guest token 破棄 + reload)を再利用」。
- **問題**: `deleteAllData` は App.tsx の **UI ハンドラ**で、内部に `window.confirm`(1回) + localStorage 破棄 + reload を内蔵。delete-account.test.ts は「書き出し画面の全データ削除は confirm 1回 / unlink の 2段階確認とは別物（別導線・別ハンドラ）」を明示ロックイン。unlink が App.deleteAllData を流用すると 1-confirm を継承し 2段階確認と矛盾（P32 別責務 / 責務逸脱）。
- **推奨**: unlink-account.ts は **service 層 `deleteAllUserData`（route 経由 `DELETE /api/me`）** を再利用。2段階確認は unlink 専用 UI(AccountMenu) が持つ。App.deleteAllData(書き出し画面・1confirm)とはコード経路を共有しない。
- **種別**: 指摘事項(自動反映)
- **chosen**: 再利用先を service に確定、2段階確認は unlink UI 固有
- **反映先**: 001 §2.2/§7.2, 002 §1/§2/Phase2

### [R5] clerk_user_id unique 制約による合流衝突（論点-AUTH-003 を BE 実装込みで格上げ） (severity=High)
- **対象**: 001 §2.4/§7.4/論点-AUTH-003, 002 §2/Phase3
- **現状**: SPEC §2.4 は「両端末に別データがある合流は MVP 非対応（既存優先、UI 注意喚起）」止まり。BE の衝突挙動は未定義。
- **問題**: `users.clerk_user_id` は **unique + notNull**(schema.ts:42)。端末 B の新規 guest 行を、端末 A で既に使用済の `accountClerkId` へ link すると、`linkAnonymousToAccount` の `UPDATE set clerk_user_id=accountClerkId` が unique 制約に衝突し例外→500。UX 文言だけでは防げない（API 直叩き・正常導線どちらでも発生）。
- **推奨(MVP=案A を BE 実装)**: link 起動前に `accountClerkId` の既存 users 行有無を確認し、(a) 既存あり → 既存行へ resolve し端末 B の未連携 guest 行は破棄/放置（既存優先, alreadyLinked 相当の no-op を返す）、(b) 既存なし → 従来どおり昇格。これにより unique 違反を回避しつつ「合流は v2」を維持。論点-AUTH-003 を「tdd 前に BE ガード方針を確定」に格上げ。
- **種別**: 設計判断項目（auto-pick: 案A を BE でも実装）
- **chosen**: 案A（既存優先）を BE ガードとして tdd 必須化
- **反映先**: 001 §2.4/§7.4/論点-AUTH-003, 002 §2/Phase3

### [R3] clearGuestToken は不在 — ローカル破棄は localStorage 直接、service から DOM 不可 (severity=Medium)
- **対象**: 001 §7.2, 002 §2(unlink-account.ts)
- **現状**: SPEC/PLAN/タスク前提は「既存 guest token 破棄ロジック(clearGuestToken)を再利用」。
- **問題**: `clearGuestToken`/`clearGuest` は grep 0 件。実体は App.tsx の `localStorage.removeItem(STORAGE_KEY)`(STORAGE_KEY='naze-bako-guest-token')。service 層 unlink-account.ts は Node 実行のため localStorage に触れない(P19/P57)。
- **推奨**: unlink-account.ts(service) は「DB 全削除 + Clerk 破棄(release)」までを責務とし、ローカル破棄は呼び出し元 UI(App/AccountMenu) が `localStorage.removeItem(STORAGE_KEY)` + reload で実施（P11 副作用の層分離）。任意で guest-token.ts に `clearGuestToken()` を新設して App と共有してもよい（重複排除）が、その場合 App.deleteAllData も同関数へ寄せる。
- **種別**: 指摘事項(自動反映)
- **chosen**: 層分離（service=DB/Clerk、UI=localStorage）。共通化は任意
- **反映先**: 001 §7.2, 002 §2

### [R6] POST /api/auth/link の anon userId 解決経路を明示（SEC-001） (severity=Medium)
- **対象**: 001 §7.4, 002 §1(route-api.ts)
- **現状**: 「ボディの user_id を信頼せず、解決済み匿名 userId と認証後 Clerk subject のみ使用」と方針は正しいが、**どこから anon userId を解決するか**が未記述。
- **問題**: 実装者が body から取りかねない曖昧さ。既存は `requireUser(token)`→`resolveUser` が ctx を作る単一窓口。
- **推奨**: link ルートは (1) 現 guest Bearer token を `requireUser` で解決→`ctx.userId`=anon userId、(2) Clerk subject は検証済セッション(別途サインイン済み)から取得、で `linkAnonymousToAccount(db, ctx.userId, clerkSubject)` を起動。ボディ値は一切使わない。未認証(guest token 無効)は 401(L4)。
- **種別**: 指摘事項(自動反映)
- **chosen**: requireUser 経由で anon userId 解決を明示
- **反映先**: 001 §7.4, 002 §1

### [R7] messages.ts は ja 単一ロケール — 新文言は ja catalog 配下に追加 (severity=Low)
- **対象**: 002 §8
- **現状**: messages.ts は `ja` のみ(en 無し)。
- **問題**: なし（規約整合）。新規 account/signout/unlink 文言・2段階確認ダイアログ文・「取り消せません」明示を ja catalog に追加すればよい。en 追加は本 revise スコープ外。
- **推奨**: `ja.account.{link, signOut, unlink, unlinkConfirm1, unlinkConfirm2}` 等を catalog に追加。接尾辞・区切りのハードコード禁止（グローバル指針）。
- **種別**: 指摘事項(自動反映)
- **chosen**: ja catalog 追加で対応、en は別途
- **反映先**: 002 §8

### [R4] マルチデバイス resolve の正当性検証（成立） (severity=Info)
- **対象**: 001 §7.1, 905 §3
- **現状/検証**: claim「別端末で同一アカウントにサインイン→同一 users.id 参照」は **成立**。
  - resolve-session は issuer で振り分け、Clerk JWT は ClerkAuthProvider.verify→`{clerkUserId:sub, isVerified:true}`。
  - users.id 解決は user-resolver.`resolveUser`(clerkUserId→users.id, get-or-create)。
  - `users.clerk_user_id` は unique+notNull。link は匿名行の clerk_user_id を accountClerkId へ差し替え昇格。
  - **新端末**: guest issuer の token で新規 guest 行を get-or-create(別 clerkUserId)。その後 Clerk サインインすると issuer=Clerk となり **同一 Clerk subject で既存 verified 行へ resolve**（clerkUserId 一致 → 既存行返却、重複作成は不一致時のみ）。よって重複行は生じない。
- **留意(→R5)**: 上記が成立する一方、unique 制約が「合流(別データ保有端末)」では衝突要因になる。
- **種別**: 検証(設計妥当)
- **chosen**: claim 妥当、§7.1 に解決経路注記を追加
- **反映先**: 001 §7.1

### [R8] main.tsx に ClerkProvider/router なし — Phase3 は mock のみ (severity=Info)
- **対象**: 002 §2/Phase3/Phase4
- **検証**: main.tsx は `StrictMode>App` のみ。SignIn/AccountLink の実 Clerk UI は ClerkProvider 前提のため Phase3(スキャフォルド)では mock AuthProvider 経由のロジック検証に限定する設計は妥当。実 Clerk UI/JWT テンプレートは Phase4/release へ正しく委譲。StrictMode 有りだが cleanup ベースの storage クリアは導入しない（P83 該当なし）。
- **chosen**: 設計妥当（注記のみ）
- **反映先**: 002 §2(注記)

### [D-AUTH-004] 連携解除時の Clerk ユーザー本体削除（release 据え置き許容） (severity=Info)
- 推奨 案B(完全消去)は Clerk Admin API=実キー必須のため release gate で配線・確認。MVP 即時部分は案A 相当(DB全削除+サインアウト)で先行可。tdd 着手に支障なし。

## 3. コードベース調査結果

### 3.1 既存パターン
- 認可: `requireUser(db, token, deps)` 単一窓口 → `resolveSession`(issuer 振り分け) → `resolveUser`(clerkUserId→users.id get-or-create)。SEC-001 は「userId は必ずここで解決」。
- 削除: service `deleteAllUserData`(FK 順逐次, neon-http tx 非対応) を `DELETE /api/me` が requireUser ガード後に呼ぶ(204)。UI 側 App.deleteAllData は confirm1回+localStorage+reload。
- 連携: `linkAnonymousToAccount`(UPDATE 差し替え昇格, 冪等)。
- ゲスト: guest-token.ts(HS256 自前署名, GUEST_ISS)。STORAGE_KEY は App.tsx 内。
- プラポリ: content.ts は既にセルフサービス是正済 + legal.test 整合。

### 3.2 影響範囲分析
| 変更対象 | 既存呼び出し/契約 | 破壊リスク |
|---|---|---|
| `linkAnonymousToAccount` | 呼び出し元なし(本 revise で route から初配線) | 中: clerk_user_id unique 衝突(R5) |
| `DELETE /api/me` / `deleteAllUserData` | route-api(99 行) / App.deleteAllData。SEC-001 ctx.userId | 低: unlink が service を再利用すれば不変(R2) |
| `resolveSession`/`resolveUser` | requireUser 経由・全認証 API | なし(変更不要、claim 成立 R4) |
| App.deleteAllData(UI) | 書き出し画面のみ。confirm1回をテストがロック | 中: unlink が UI を流用すると矛盾(R2) |
| messages catalog | 全 UI | 低: ja 追加のみ(R7) |
| content.ts/legal.test | LegalView | なし(既に是正済 R1) |

### 3.3 API 責務の評価
- unlink は「破壊的(全削除)」、signout は「非破壊」。test S1 が「signout は deleteAllUserData を呼ばない」を assert し誤破壊を防止（良）。残る逸脱は R2（UI deleteAllData の流用）と R3（service からの localStorage 期待）。いずれも service=DB/Clerk・UI=DOM の層分離で解消。

## 4. 設計判断ログ

| # | 判断項目 | 結論 | chosen_type | 反映先 |
|---|---|---|---|---|
| R1 | プラポリ是正の扱い | 既実装 → verify-only に再分類 | auto-recommended | 001 §2.2 / 002 Phase1 |
| R2 | unlink の削除再利用先 | service deleteAllUserData / DELETE /api/me（UI 非流用） | auto-recommended | 001 §2.2/§7.2 / 002 §2 |
| R3 | ローカル破棄の責務 | UI が localStorage、service は DB/Clerk | auto-recommended | 001 §7.2 / 002 §2 |
| R4 | マルチデバイス正当性 | 成立（注記追加） | auto-recommended | 001 §7.1 |
| R5 | 合流時 unique 衝突 | 案A(既存優先)を BE ガード実装、tdd 必須 | auto-recommended | 001 §2.4/§7.4 / 002 Phase3 |
| R6 | link の anon userId 解決 | requireUser(guest token)→ctx.userId | auto-recommended | 001 §7.4 / 002 §1 |
| R7 | 新文言 locale | ja catalog 追加、en は別途 | auto-recommended | 002 §8 |
| R8 | Phase3 実現性 | mock のみ・実 Clerk は Phase4 | auto-recommended | 002 §2 |
| D-AUTH-004 | Clerk 本体削除 | release 据え置き許容 | auto-recommended | 001 論点-AUTH-004 |

## 5. 次のステップ
- 反映済み 001-004 を確認（特に R5 の BE ガードと R2 の再利用先確定）。
- R5・R2 を盛り込んだ上で `/flow:tdd _shared/auth`（revise_002）で実装着手。Phase1 は verify-only。
- 実 Clerk 配線（Phase4）と論点-AUTH-004 は `/flow:release`。
<!-- auto-generated-end -->
