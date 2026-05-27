# D20260527_008 — /flow:feature _shared/auth（連続設計 対象3）

**状態**: 完了
**コマンド**: /flow:feature（連続設計モード、P2 _shared/auth を auto-pick）
**実行日**: 2026-05-27
**対象**: _shared/auth（cross-cutting, P2, 基盤、db 依存=設計済）
**decision 範囲**: D20260527-046〜051

## 主要決定サマリ
- 段階的認証(O22): ゲスト匿名→アカウント連携+データ引き継ぎ。is_verified で無料枠分岐
- SEC-001: userId は middleware 解決のみ(ボディ user_id 不信頼)を一元化
- Clerk を AuthProvider interface に隠蔽(O35)、実装版は最終 Phase で inject
- データ引き継ぎ journey の E2E は questions 004 が owner 検証(cross-cutting E2E スキップ)
- 論点-AUTH-001(引き継ぎ方式 案 A 昇格推奨)/ -002(匿名枠永続性)を登録
- 生成: 001/002/003（E2E スキップ）

## decision ログ（append-only）

- id: D20260527-046
  question: 連続設計 次対象
  chosen: _shared/auth
  chosen_type: auto-recommended
  context: P2 先頭、db 依存解決済。questions/investigate/feedback が依存。

- id: D20260527-047
  question: auth タグ
  chosen: [cross-cutting, auth-required, stateful(匿名→検証済)]
  chosen_type: auto-recommended

- id: D20260527-048
  question: SPEC(提供 IF/状態遷移/エラー)
  chosen: getAuthContext/requireUser/linkAnonymousToAccount + 匿名→検証済遷移。userId 出所一元化(SEC-001)。
  chosen_type: auto-recommended
  context: concept O22 + SEC-001 + db users。引き継ぎ方式は論点-AUTH-001 へ。
  depends_on: [D20260527-037, D20260527-031]

- id: D20260527-049
  question: PLAN(interface + Phase)
  chosen: AuthProvider interface→resolver(mock)→guard→link→実 Clerk inject の 4 Phase(O35)。
  chosen_type: auto-recommended
  depends_on: D20260527-048

- id: D20260527-050
  question: UNIT_TEST
  chosen: AuthProvider mock 注入 + 実 DB(連携 tx)。SEC-001 userId 出所 100%。
  chosen_type: auto-recommended
  depends_on: D20260527-049

- id: D20260527-051
  question: E2E 要否(cross-cutting) + データ引き継ぎ journey の owner
  chosen: 標準 E2E スキップ。data-handoff(ゲスト投稿→連携→保持)は questions 004 が owner 検証。
  chosen_type: auto-recommended
  context: 最初にデータを作る feature=questions が引き継ぎ journey の自然な owner。
  depends_on: D20260527-048

## 生成・更新ファイル
- docs/_shared/auth/001_auth_SPEC.md / 002_auth_PLAN.md / 003_auth_UNIT_TEST.md（新規）
- docs/_shared/auth/INDEX.md / docs/INDEX.md / docs/AI_LOG/INDEX.md（更新）

## 学習・改善
- なし。cross-cutting でも「跨ぎ journey(データ引き継ぎ)」は consuming feature の E2E に owner を割当てる方針を明示。
