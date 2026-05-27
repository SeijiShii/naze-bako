# D20260527_029 — /flow:tdd investigate（連続実装 対象10）

**状態**: 完了
**コマンド**: /flow:tdd（連続実装モード、P4 investigate コア有料ループ）
**実行日**: 2026-05-27
**対象**: investigate（feature, P4）
**decision 範囲**: D20260527-149〜151

## 主要決定サマリ
- investigateQuestion: 所有者確認(404)→ getQuota 事前(0 なら paywall=AI 呼ばない)→ ai.investigate → 成功時のみ consume+記録(tx, R3)
- AI 失敗は消費せずフォールバック / 稀な並行レースは absorbed(運営負担・非課金、R3)/ memo は AI 不使用・枠不変
- prompt は scrubPII して保存(SEC-003)、Paywall は O43(100 円で 10 回を CTA 前)、AnswerView は概説注記+要約導線
- withTx を repositories から再エクスポート(features の tx 整合)
- 106 tests GREEN(累計)

## Decisions
- id: D20260527-149
  command: /flow:tdd
  phase: Step0.3/Phase1
  question: 次対象 + 消費契約(R3)
  chosen: investigate。getQuota 事前→AI→成功時 consume+記録(tx)。失敗は非消費、レースは absorbed。
  chosen_type: auto-recommended
  context: spec-review R3。withTx 再エクスポートで features の tx を可能に。
  depends_on: [D20260527-117, D20260527-133, D20260527-130]
- id: D20260527-150
  command: /flow:tdd
  phase: Phase2/3
  question: Paywall(O43) + AnswerView + memo
  chosen: Paywall(価格 CTA 前)+ AnswerView(注記/サジェスト/要約導線)+ memoQuestion(枠不変)。
  chosen_type: auto-recommended
  depends_on: D20260527-149
- id: D20260527-151
  command: /flow:tdd
  phase: テスト
  question: 検証範囲
  chosen: pglite + mock provider で 所有者404/paywall(AI 非呼出)/成功時消費/失敗非消費/credit 消費/memo 枠不変。O43 は DOM 順検証。
  chosen_type: auto-recommended
  depends_on: D20260527-150

## 生成・更新ファイル
- src/features/investigate/{api,Paywall,AnswerView}.tsx/ts + investigate.test.ts + investigate-ui.test.tsx
- src/db/repositories/index.ts(withTx 再エクスポート)
- docs/investigate/101 + 102 + INDEX / docs/INDEX / AI_LOG INDEX

## 学習・改善
- なし。消費契約 R3(getQuota→AI→成功時 consume tx、失敗非消費、レース absorbed)を実装+テストで確立。HTTP/実 AI/実課金は release。E2E は /flow:e2e。
