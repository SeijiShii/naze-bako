# D20260527_014 — /flow:feature feedback（連続設計 対象9）

**状態**: 完了
**コマンド**: /flow:feature（連続設計モード、P3 feedback を auto-pick）
**実行日**: 2026-05-27
**対象**: feedback（feature, P3）
**decision 範囲**: D20260527-082〜087

## 主要決定サマリ
- reaction(👍/👎)+ bug 報告ウィジェット(UC7, O40)、控えめ・非侵入
- payload/通知から PII 除去(SEC-003、scrubPII は _shared/ai 再利用)
- 匿名送信可 + 公開エンドポイントのレート制限/honeypot(SEC-004)
- MVP は自前 DB + 運用通知(中央 feedback-hub は論点-004 で保留)
- 論点-FB-001(通知方式)/-002(bot 対策強度)登録
- 生成: 001/002/003/004

## decision ログ（append-only）

- id: D20260527-082
  question: 連続設計 次対象
  chosen: feedback
  chosen_type: auto-recommended
  context: P3 残り。db/auth 依存解決済。

- id: D20260527-083
  question: feedback タグ
  chosen: [feature, analytics, auth-required(任意=匿名可)]
  chosen_type: auto-recommended

- id: D20260527-084
  question: SPEC(reaction/bug/scrub/通知)
  chosen: ウィジェット + POST(scrub+保存+通知)。匿名可、PII 非保持。
  chosen_type: auto-recommended
  context: concept §1.1 UC7/§5/§8 論点-004。通知方式/bot 対策は論点へ。
  depends_on: [D20260527-037, D20260527-054]

- id: D20260527-085
  question: PLAN
  chosen: API+scrub+保存 → 通知+ウィジェット の 2 Phase。scrubPII は ai 再利用。
  chosen_type: auto-recommended
  depends_on: D20260527-084

- id: D20260527-086
  question: UNIT_TEST
  chosen: PII scrub(payload+通知)100% + 匿名 + レート/honeypot。
  chosen_type: auto-recommended
  depends_on: D20260527-085

- id: D20260527-087
  question: E2E_TEST
  chosen: reaction/bug 送信 + 匿名 + 視覚 L1/L2(控えめ・穏やかトースト)。通知スタブ。
  chosen_type: auto-recommended
  depends_on: D20260527-084

## 生成・更新ファイル
- docs/feedback/001_SPEC / 002_PLAN / 003_UNIT_TEST / 004_E2E_TEST（新規）
- docs/feedback/INDEX.md / docs/INDEX.md / docs/AI_LOG/INDEX.md（更新）

## 学習・改善
- なし。scrubPII を _shared/ai に集約し feedback から再利用(重複実装回避)する横断再利用を確認。
