# D20260527_025 — /flow:tdd _shared/legal（連続実装 対象6）

**状態**: 完了
**コマンド**: /flow:tdd（連続実装モード、P2 _shared/legal）
**実行日**: 2026-05-27
**対象**: _shared/legal（cross-cutting, P2、content 主体）
**decision 範囲**: D20260527-136〜138

## 主要決定サマリ
- 法務 3 書類コンテンツ(プラポリ=第三者提供/AI、規約=概説免責、特商法=価格/返金原則不可)。販売者情報は本人入力=release
- 同意ゲート(課金は特商法も必須)+ 公開ゲート(LEGAL_TOKUSHOHO_READY=1 まで有料機能を出さない、投げ銭先行可)
- ConsentGate(未同意は子ブロック)+ LegalFooter。features/* で db 非依存(eslint ガード OK)
- 68 tests GREEN(累計)

## Decisions
- id: D20260527-136
  command: /flow:tdd
  phase: Step0.3/Phase1
  question: 次対象 + 法務コンテンツ
  chosen: _shared/legal。content.ts に 3 書類の必須条項。販売者情報は release。
  chosen_type: auto-recommended
- id: D20260527-137
  command: /flow:tdd
  phase: Phase1(gate)
  question: 同意ゲート + 公開ゲート
  chosen: requiredConsents(課金=特商法込)+ hasAllConsents + paidFeaturesEnabled(env フラグ)。特商法未整備で有料機能を出さない。
  chosen_type: auto-recommended
  context: 論点-BILL-003 公開ゲート。
- id: D20260527-138
  command: /flow:tdd
  phase: Phase2
  question: ConsentGate + Footer
  chosen: ConsentGate(未同意は子ブロック + 同意 UI)+ LegalFooter(3 リンク)。jsdom テスト。
  chosen_type: auto-recommended
  depends_on: D20260527-137

## 生成・更新ファイル
- src/features/legal/{content,gate}.ts + legal.test.tsx + src/components/legal/{consent-gate,legal-footer}.tsx
- docs/_shared/legal/101 + 102 + INDEX / docs/INDEX / AI_LOG INDEX

## 学習・改善
- なし。公開ゲート(特商法未整備で有料機能を出さない)を env フラグ + 純関数でテスト可能化。販売者情報は release(Class C)。
