---
session: D20260530_002
date: 2026-05-30
command: /flow:spec-review
target: _shared/auth (revise_002 account-linking)
status: 完了
mode: auto-pick
summary: >
  revise_002（アカウント連携・サインアウト/連携解除分離・プラポリ是正）の 001-004 設計を
  実コード調査込みでレビュー。マルチデバイス resolve の正当性は resolve-session +
  user-resolver + users.clerk_user_id(unique,notNull) で成立を確認。一方、(a) Phase1
  プラポリ是正は既にコード実装済(commit 15ce6e8)+テスト済で SPEC の「変更前」基線が陳腐化、
  (b) 連携解除が App の deleteAllData(UI・confirm1回) と service deleteAllUserData を混同、
  (c) clerk_user_id unique 制約により論点-AUTH-003 が UX 延期では済まず DB unique 違反を
  起こし得る、を High として検出。auto-pick で全件推奨確定し 001-004 へ反映。
decisions:
  - id: R1
    type: stale-baseline
    severity: High
    summary: Phase1 プラポリ是正は既に実装+テスト済(15ce6e8 / legal.test.tsx)。verify-only に再分類し SPEC §2.2「変更前」基線が現状コードに不在であることを明示
    chosen_type: auto-recommended
    context: >
      content.ts 50 行目で既に「お問い合わせ窓口での個別対応は行っておりません」=セルフサービスに
      是正済。legal.test.tsx も「窓口[^。]*(対応します)」不在 + 'セルフサービス'含有を assert 済。
      SPEC §2.2 が削除対象とする「窓口でも…対応します」文はコードに存在しない (P57/P68)。
    反映先: 001 §2.2, 002 §1/Phase1
  - id: R2
    type: 責務逸脱/再利用誤り
    severity: High
    summary: 連携解除は App の deleteAllData(UI ハンドラ・window.confirm 1回内蔵) ではなく service deleteAllUserData / DELETE /api/me を再利用すべき
    chosen_type: auto-recommended
    context: >
      delete-account.test.ts が「書き出し画面の全データ削除は confirm 1回 / unlink は 2段階確認・
      別導線・別ハンドラ」を明示ロックイン。PLAN §1 行 14 と SPEC §2.2 が unlink で「既存 deleteAllData
      を再利用」と記述し UI ハンドラと service を混同。unlink-account.ts は service 層 deleteAllUserData
      (route 経由 DELETE /api/me) を再利用し、2段階確認は unlink 専用 UI が持つ (P32 別責務)。
    反映先: 001 §2.2/§7.2, 002 §1/§2/Phase2
  - id: R3
    type: 再利用機会/存在確認
    severity: Medium
    summary: clearGuestToken ヘルパは存在しない。ローカル破棄は App.tsx の localStorage.removeItem(STORAGE_KEY) が実体。service 層からは DOM 不可のため UI への破棄シグナルで分離
    chosen_type: auto-recommended
    context: >
      grep で clearGuestToken/clearGuest は 0 件。STORAGE_KEY='naze-bako-guest-token' は App.tsx 内定義。
      unlink-account.ts(service) は localStorage を触れない (Node)。ローカル破棄は UI(App/AccountMenu)
      が担い、service は削除完了を返すのみ、と責務分離 (P19/P57/P11)。
    反映先: 001 §7.2, 002 §2(unlink-account.ts 責務)
  - id: R4
    type: 正当性検証(マルチデバイス)
    severity: Info
    summary: マルチデバイス引き継ぎの claim は成立。users.clerk_user_id は unique+notNull、resolveUser が clerkUserId→users.id を get-or-create、link は clerk_user_id を差し替え昇格
    chosen_type: auto-recommended
    context: >
      resolve-session は {clerkUserId,isVerified} を返すのみ、users.id 解決は user-resolver.resolveUser。
      新端末は guest issuer の token で新規 guest 行を get-or-create。Clerk サインインすると issuer が
      Clerk となり同一 Clerk subject で既存 verified 行に解決され重複行は作られない (新規作成は
      clerkUserId 不一致時のみ)。claim は resolve-session の実装現実と整合。
    反映先: 001 §7.1(注記), 905 §3
  - id: R5
    type: データ整合性/論点格上げ
    severity: High
    summary: clerk_user_id unique 制約により論点-AUTH-003(両端末合流)は UX 延期では不十分。link の clerk_user_id 差し替えが既存行と衝突し DB unique 違反(500)を起こし得る。tdd 着手前に最小ガードを確定
    chosen_type: auto-recommended
    context: >
      端末Bの新規 guest 行を、端末Aで既に使用済の accountClerkId へ link すると、
      linkAnonymousToAccount の UPDATE set clerk_user_id=accountClerkId が users.clerk_user_id
      unique と衝突し例外。SPEC §2.4 は「合流は MVP 非対応(UI 注意)」止まりで衝突時の BE 挙動が未定義。
      推奨(MVP): link 前に accountClerkId の既存行有無を確認し、既存があれば「既存行へ resolve・
      端末Bの未連携 guest 行は破棄(案A 既存優先)」= 案A を BE でも実装し unique 違反を回避。
    反映先: 001 §2.4/§7.4/論点-AUTH-003, 002 §2/Phase3
  - id: R6
    type: 認可(SEC-001)詳細化
    severity: Medium
    summary: POST /api/auth/link の anon userId は guest Bearer token を requireUser で解決した ctx.userId を使用(ボディ user_id 不信頼)し、accountClerkId は認証後 Clerk subject から取得、と経路を明示
    chosen_type: auto-recommended
    context: >
      SPEC §7.4 は「解決済み匿名 userId と認証後 Clerk subject のみ使用」と方針は正しいが、
      解決経路が未記述。実コードは requireUser(token)→resolveUser で ctx を作る単一窓口がある。
      link ルートは (1) 現 guest token を requireUser で解決→anon userId、(2) Clerk subject は
      検証済セッションから、で linkAnonymousToAccount を起動する。ボディ値は一切信頼しない。
    反映先: 001 §7.4, 002 §1(route-api.ts)
  - id: R7
    type: i18n/locale
    severity: Low
    summary: messages.ts は ja のみ(en ロケール無し)。新規 account/signout/unlink 文言は ja 配下の catalog に追加。ハードコード(接尾辞含む)禁止のグローバル指針に整合
    chosen_type: auto-recommended
    context: >
      現 messages は ja 単一ツリー。en 追加は本 revise スコープ外(将来)。新文言は ja.account 等に
      追加し、2段階確認のダイアログ文言・「取り消せません」明示も catalog 経由。
    反映先: 002 §8(i18n 注記)
  - id: R8
    type: 実現性(スキャフォルド)
    severity: Info
    summary: main.tsx に ClerkProvider/router 無し(単一 App render)。Phase3 スキャフォルドは mock AuthProvider のみで配線、実 Clerk UI は Phase4/release で正しく委譲
    chosen_type: auto-recommended
    context: >
      main.tsx は StrictMode>App のみ。SignIn/AccountLink の実 Clerk UI は ClerkProvider 前提のため
      Phase3 では mock AuthProvider 経由のロジック検証に限定する設計は妥当。StrictMode 有りだが
      cleanup ベースの storage クリアは導入しないため P83 該当なし。
    反映先: 002 §2(注記)/Phase4
  - id: D-AUTH-004
    type: 論点据え置き許容
    severity: Info
    summary: 論点-AUTH-004(連携解除時 Clerk ユーザー本体削除)は release 据え置きで tdd 着手に支障なし。MVP は案A 相当(DB全削除+サインアウト)で先行可
    chosen_type: auto-recommended
    context: Clerk Admin API は実キー必須のため release 委譲が妥当。推奨 案B(完全消去) は release gate。
    反映先: 001 論点-AUTH-004(据え置き確認)
metrics:
  decisions_total: 9
  findings_critical: 0
  findings_high: 3
  findings_medium: 2
  findings_low: 1
  findings_info: 3
  files_created: 1
  files_modified: 5
  p_principles_applied: [P11, P19, P32, P57, P68, P77]
  p_principles_added: 1
  time_min: 35
  decisions_log_ref: docs/AI_LOG/D20260530_002_spec-review__shared_auth.md
---

# D20260530_002 /flow:spec-review — _shared/auth (revise_002 account-linking)

## Step 0: 入力収集
- Read: 001-004 REVISE 文書、基準 001_auth_SPEC、revise_001 SPEC、実装(link-account / resolve-session /
  user-resolver / require-user / auth-provider / clerk-auth-provider / delete-account / guest-token /
  route-api / App.tsx / messages.ts / legal/content.ts + legal.test.tsx / db/schema.ts / main.tsx)。
- 適用 P 原則: P11, P19, P32, P57, P68, P77 (review-perspectives.md P1..P84 から該当抽出)。
- 過去関連: D20260530_001(revise 本体), D20260529_021 系(セルフサービス削除/プラポリ是正)。

## Step 1: コードベース調査(要点)
- マルチデバイス resolve: resolve-session=issuer 振り分け→{clerkUserId,isVerified}、user-resolver.resolveUser=
  clerkUserId→users.id get-or-create。users.clerk_user_id は **unique + notNull**。
- link-account: UPDATE で clerk_user_id 差し替え + is_verified=true、冪等(alreadyLinked)。
- delete: service deleteAllUserData(FK 順逐次, SEC-001) を DELETE /api/me が呼ぶ。App.deleteAllData は
  UI ハンドラで window.confirm 1回 + localStorage.removeItem + reload。
- POST /api/auth/link は route-api に未実装(本 revise で追加) = 確認済。
- プラポリ: content.ts は既に是正済(セルフサービス明記/窓口個別対応せず)。legal.test も新文言を assert 済。
- main.tsx: ClerkProvider/router なし。

## Step 2-4: 指摘・設計判断(auto-pick)
→ front-matter decisions R1..R8 + D-AUTH-004。詳細は 905 レポート §2。

## Step 8: Git
1 セッション = 1 commit（905 + 反映 001-004 + 本 AI_LOG + INDEX）。branch flow/secure-20260527、push なし。
