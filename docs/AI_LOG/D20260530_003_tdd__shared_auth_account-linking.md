---
session: D20260530_003
date: 2026-05-30
command: /flow:tdd
mode: revise
target: _shared/auth (revise_002 account-linking)
status: 完了
summary: >
  revise_002（アカウント連携・サインアウト/連携解除＝全削除・プラポリ是正）を TDD 実装。
  Phase1=プラポリ是正(verify-only/既実装)、Phase2=連携解除＝全削除フロー(unlink-account service)、
  Phase3=非破壊サインアウト + 連携導線 UI + POST /api/auth/link(R5 unique衝突ガード/R6 anon=ctx.userId)。
  Phase4=実 Clerk 配線は /flow:release 委譲（スコープ外）。spec-review R1-R8 を実装に反映。
decisions: []
artifacts: []
---

## Decisions

- id: D20260530-010
  timestamp: 2026-05-30T09:30:00+09:00
  command: /flow:tdd
  phase: Step 4 (Phase 軽重判定)
  question: revise_002 の Phase 軽重判定
  chosen: Phase1=軽(verify-only) / Phase2=重(新service+test+messages) / Phase3=重(link guard+route+UI+test)。全 Phase メイン直接実装（context 既ロード済で委託オーバーヘッド不要）
  chosen_type: auto-recommended
  context: |
    既存 auth コード(link-account/delete-account/route-api/api handler/messages/App)を
    メインで全読込済。Phase4(実Clerk)は release 委譲でスコープ外。

- id: D20260530-011
  timestamp: 2026-05-30T09:18:00+09:00
  command: /flow:tdd
  phase: Step 6 (全テスト)
  question: revise_002 Phase1-3 実装の全テスト結果
  chosen: 新規 18 tests + 既存維持で全 170 tests green / typecheck / lint / vite build / i18n 準拠
  chosen_type: auto-recommended
  context: |
    Phase1=legal verify-only(10 既存 green)。Phase2=unlinkAccount(5)。
    Phase3=link R5ガード(4)/route L3-L4(+2)/client orchestration(4)/AccountMenu UI(3)。
    spec-review R3(clearGuestToken は api-client に実在)/R8(main.tsx ClerkProvider 導入済)を実態に合わせ解決。

- id: D20260530-012
  timestamp: 2026-05-30T09:18:30+09:00
  command: /flow:tdd
  phase: Step 5 (Phase4 スコープ判断)
  question: App↔Clerk 実ハンドラ配線(main.tsx)を本 tdd で行うか
  chosen: 行わない（App に account?: AccountProps 配線シームのみ実装、実 Clerk 注入は /flow:release）
  chosen_type: auto-recommended
  context: |
    spec §6 が SignIn/SignOut/AccountLink/Unlink の実キー連携を release 委譲と明記。
    実キー無しでは検証不能な Clerk orchestration を書かず、no-key で build/test 可能な
    seam + components + service + route に留める（可逆性優先 O35）。
