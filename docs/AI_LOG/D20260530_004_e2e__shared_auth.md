---
session: D20260530_004
date: 2026-05-30
command: /flow:e2e
target: _shared/auth (revise_002 account-linking)
status: 完了
summary: >
  revise_002 の E2E を no-key スライスで実装・実行。bespoke Playwright(scripts/e2e-auth.mjs)で
  UC-LINK導線/UC-SIGNOUT導線/UC-UL-2キャンセル/UC-UL-1 連携解除＝全削除(2段階→DELETE /api/me→データ消滅)/
  UC-REG(ゲスト不変・既存削除導線存続・出し分け) を 8/8 green。実 Clerk 依存(LINK実サインイン/マルチデバイス/
  signout再復元)は /flow:release 委譲(004 §4)。
metrics: { e2e_specs: 1, checks: 8, pass: 8, fail: 0, flaky: 0 }
---

## Decisions

- id: D20260530-013
  timestamp: 2026-05-30T09:32:00+09:00
  command: /flow:e2e
  phase: Step 1 (FW 検出)
  question: E2E フレームワーク検出
  chosen: bespoke Playwright スクリプト(scripts/e2e-*.mjs)に倣い e2e-auth.mjs を新設
  chosen_type: auto-recommended
  context: playwright ^1.60.0 devDep + 既存 scripts/e2e-{questions,export,...}.mjs パターン。config 無しの headless スクリプト方式。

- id: D20260530-014
  timestamp: 2026-05-30T09:34:00+09:00
  command: /flow:e2e
  phase: Step 2-3 (no-key 到達手段)
  question: 連携 UI(account シーム注入時のみ表示)を no-key headless で到達させる方法
  chosen: main.tsx に keyless時のみ有効な ?e2e_account=signed|guest mock 注入(devMockAccount)を追加。E2E は keyless(.env.development.local の Clerk dev key を退避)で実行
  chosen_type: auto-recommended
  context: |
    .env.development.local の Clerk dev key で vite は keyed 経路に入り account は Clerk 注入待ち(release)。
    keyless 化(env 一時退避→復元)で devMockAccount を活性化し account-actions の実 orchestration を full-stack 検証。
    本番 keyed では devMockAccount 無効(CLERK_KEY guard)。

- id: D20260530-015
  timestamp: 2026-05-30T09:35:00+09:00
  command: /flow:e2e
  phase: Step 4 (結果)
  question: revise_002 E2E 結果
  chosen: 8/8 green(flaky 0)。実装バグ検出なし。実 Clerk 依存 journey は release 委譲
  chosen_type: auto-recommended
  context: UC-UL-1 で UI 2段階確認→DELETE /api/me→再開後データ消滅を full-stack 確認。
