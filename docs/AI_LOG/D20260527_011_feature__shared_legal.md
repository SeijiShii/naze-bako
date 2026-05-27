# D20260527_011 — /flow:feature _shared/legal（連続設計 対象6）

**状態**: 完了
**コマンド**: /flow:feature（連続設計モード、P2 _shared/legal を auto-pick）
**実行日**: 2026-05-27
**対象**: _shared/legal（cross-cutting, P2, content 主体）
**decision 範囲**: D20260527-064〜069

## 主要決定サマリ
- 法務 3 書類(プラポリ/利用規約/特商法表記)+ ConsentGate + 公開ゲート
- AI 送信=第三者提供 / 返金原則不可 を明示(O20/O43)
- 有料機能公開ゲート: 特商法未整備なら有料機能を出さない(投げ銭のみ先行可)
- 販売者情報は本人入力(Class C)、AI は雛形まで
- 論点-LEGAL-001(特商法開示方式=concept 論点-003)/-002(作成手段)登録
- 生成: 001/002/003（E2E は billing/investigate 購入 E2E に内包）

## decision ログ（append-only）

- id: D20260527-064
  question: 連続設計 次対象
  chosen: _shared/legal
  chosen_type: auto-recommended
  context: P2 残り。billing/公開フローの前提(同意・特商法)。

- id: D20260527-065
  question: legal タグ
  chosen: [cross-cutting]（content 主体、アルゴリズムは同意ゲートのみ）
  chosen_type: auto-recommended

- id: D20260527-066
  question: SPEC(3 書類 + 同意 + 公開ゲート)
  chosen: /legal/privacy・terms・tokushoho + ConsentGate + 特商法未整備で有料機能を出さない公開ゲート。
  chosen_type: auto-recommended
  context: concept §9 を設計化。販売者情報/作成手段は論点へ。
  depends_on: [D20260527-060]

- id: D20260527-067
  question: PLAN
  chosen: drafts+pages+footer → ConsentGate+公開ゲート の 2 Phase。
  chosen_type: auto-recommended
  depends_on: D20260527-066

- id: D20260527-068
  question: UNIT_TEST
  chosen: 文言キーワード存在 + ゲート分岐 100%(同意/特商法)。Testing Library。
  chosen_type: auto-recommended
  depends_on: D20260527-067

- id: D20260527-069
  question: E2E 要否(cross-cutting)
  chosen: スキップ。同意ゲートは billing/investigate 購入 E2E に内包。
  chosen_type: auto-recommended
  depends_on: D20260527-066

## 生成・更新ファイル
- docs/_shared/legal/001_legal_SPEC.md / 002_legal_PLAN.md / 003_legal_UNIT_TEST.md（新規）
- docs/_shared/legal/INDEX.md / docs/INDEX.md / docs/AI_LOG/INDEX.md（更新）

## 学習・改善
- なし。法務は content 主体だが「公開ゲート(特商法未整備で有料機能を出さない)」をアルゴリズムとしてテスト可能化する設計を確認。
