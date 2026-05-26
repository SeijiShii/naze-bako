# D20260527_005 — /flow:design (NEW, system-only)

**状態**: 完了
**コマンド**: /flow:design(引数なし → NEW モード。コード未 scaffold のため Step 0-2 で SoT 生成、Step 3 適用・Step 4 視覚レビューは scaffold 後に持ち越し)
**実行日**: 2026-05-27
**対象**: プロダクト全体のデザインシステム SoT
**decision 範囲**: D20260527-032〜034

## 主要決定サマリ
- デザイン方向: 方向A「インク藍 × 生成り(+ 蜂蜜の好奇心アクセント)」を seiji 承認(3 案 AskUserQuestion)
- SoT 生成: docs/design/design-system.md(原則/カラートークン/タイポ/形・影・余白/コンポーネント/ボイス&コピー O38/アイコン&イラスト/レビュー基準 O34・O41・O43・O45)
- 適用(Step 3)・視覚レビュー(Step 4)はコード未 scaffold のため Phase 3 実装後に実施

## decision ログ(append-only)

- id: D20260527-032
  question: デザイン方向の確定(Step 1 creative checkpoint, Class C)
  chosen: 方向A「インク藍 #2C3E63 × 生成り #F6F1E7 + 蜂蜜 #E0A12F アクセント」
  chosen_type: explicit-choice
  context: |
    concept §4.9(穏やか・知的・遊び心 / 生成りベース + 1 アクセント / ?・貯金箱・電球)から
    3 案(A 藍×蜂蜜 / B テラコッタ / C セージ緑)を提示。seiji が A を選択。
    藍=知性・ノートのインク、蜂蜜=「?」が「!」に灯る好奇心。可読性・コントラスト良好。

- id: D20260527-033
  question: デザインシステム SoT 生成(Step 2)
  chosen: |
    docs/design/design-system.md を生成。意味名カラートークン(canvas/surface/primary 藍/
    accent 蜂蜜/status)・タイポ(Inter+Noto Sans JP 本文 / Zen Maru Gothic 見出し)・
    余白 4px ベース・角丸やわらか・低エレベーション影・コンポーネント(問いカード/チップ/
    FAB「?」/O41 入口「これは何?」導線/空状態 SVG/O45 AI 進捗体験)・ボイス&コピー(O38
    deny-list)・レビュー基準(O34/O41/O43 価格透明性/O45)。
  chosen_type: auto-recommended
  context: 方向A 承認後の SoT 化は mechanical。蜂蜜の小本文コントラスト注意を明記。
  depends_on: D20260527-032

- id: D20260527-034
  question: 適用・視覚レビューの扱い + SCENARIO 更新
  chosen: Step 3 適用・Step 4 視覚レビューを Phase 3 実装後に持ち越し。SCENARIO §5 を Phase 2 着手へ前進。
  chosen_type: auto-recommended
  context: |
    src/ 未 scaffold のためトークン反映・headless スクショ視覚レビューは不能(no-key だが対象画面なし)。
    SoT は機能設計が UI トークンを参照できる早期成果物として完成。Phase 1.5 完了ゲート(design-system
    生成)を充足。次は Phase 2 機能設計(/flow:feature、優先度 1 = _shared/db / _shared/ui)。

## 生成・更新ファイル
- docs/design/design-system.md(新規)
- docs/AI_LOG/D20260527_005_design_system.md(本ファイル)
- docs/AI_LOG/INDEX.md / docs/INDEX.md / docs/SCENARIO.md(更新)

## 学習・改善
- なし(既存プロトコルどおり)。コード未 scaffold 時は NEW でも SoT 生成までで停止し、適用・視覚レビューを実装後に回す挙動を確認(起動コンテキスト判定どおり)。
