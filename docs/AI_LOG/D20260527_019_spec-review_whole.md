# D20260527_019 — /flow:spec-review（プロダクト全体・統合整合）

**状態**: 完了
**コマンド**: /flow:spec-review（引数なし、全 12 対象の統合整合レビューを 1 パス）
**実行日**: 2026-05-27
**対象**: プロダクト全体（横断7 + 機能5）
**decision 範囲**: D20260527-108〜112

## 主要決定サマリ
- 全対象を 1 セッションで連続設計したため、実コード drift でなく **設計間統合整合**(IF 接続/責務/再利用/実装順)を主眼
- 指摘: High 1(R1)/ Medium 2(R2,R3)/ Low 1(R4)。すべて auto-pick で設計文書に反映
- R1: ツール雛形を db Phase 0 に前倒し、UI shell は questions に限定
- R2: db に ownedAggregate(所有者強制集計、P17 代替値)追加 → reflection 使用
- R3: investigate↔billing 消費契約(getQuota→AI→成功時 consume tx、稀レースは運営負担)明文化(P9)
- R4: rate-limit は横断共有 lib(src/lib)、ai 初回実装・他は import 再利用
- 再利用 OK: scrubPII(ai)/ownedRepo(db)/PRICES(billing)/rate-limit(共有)、二重実装なし(P3/P19)
- 生成: SPEC_REVIEW_20260527.md(master)+ 各 feature 905×5(P3.7 ゲートを閉じる)

## decision ログ（append-only）

- id: D20260527-108
  question: 入力収集 + コードベース調査
  chosen: greenfield(src/ 未生成)→実コード drift なし。設計間依存契約(db←全/auth←/ai←/billing←/ui←)+ 再利用を評価。review-perspectives P1-P28 適用。
  chosen_type: auto-recommended
  context: 連続設計直後のため統合整合が主眼。循環なし(concept §1.3.4 整合)。

- id: D20260527-109
  question: R1 ツール雛形の実装順序(High)
  chosen: bootstrap 分割 — ツール土台=db Phase 0 / UI app shell=questions Phase 3.5
  chosen_type: auto-recommended
  context: db/ui/auth(P1/P2)が questions(P3)より先に実装される。土台がないと P1/P2 を実装不能。
  depends_on: [D20260527-038, D20260527-079]

- id: D20260527-110
  question: R2 所有者強制集計 IF(Medium, P17)
  chosen: db に ownedAggregate(count/groupCount/timeBucket、user_id 強制、0 件代替値)追加、reflection 使用
  chosen_type: auto-recommended
  context: ownedRepo は CRUD のみ。集計を生 db で書くと SEC-001 漏れ。集計 null 契約も統一(P17)。
  depends_on: [D20260527-037, D20260527-096]

- id: D20260527-111
  question: R3 消費契約・tx 境界(Medium, P9)
  chosen: getQuota 事前チェック→ai.investigate→成功時のみ consumeForInvestigation を investigation 記録と同一 tx。予約方式不採用。稀レースは AI コストのみ運営負担。
  chosen_type: auto-recommended
  context: investigate「成功時消費」と billing「即時減算」の順序契約が曖昧だった(論点-INV-002 を契約として確定)。
  depends_on: [D20260527-090, D20260527-060]

- id: D20260527-112
  question: R4 rate-limit 所有 + レポート/905 生成
  chosen: rate-limit=横断共有 lib(src/lib、ai 初回実装・他 import)。master SPEC_REVIEW + 905×5 生成。
  chosen_type: auto-recommended
  context: 共有 lib の再実装懸念(軽微)。配置は既に top-level で適切。
  depends_on: [D20260527-055]

## 生成・更新ファイル
- docs/SPEC_REVIEW_20260527.md（master、新規）
- docs/{questions,feedback,investigate,reflection,export}/905_*_SPEC_REVIEW.md（新規 5 件）
- 反映: db/001_SPEC(ownedAggregate)+ db/002_PLAN(Phase 0)+ questions/002_PLAN(Phase 3.5 narrow)+ investigate/001_SPEC(§6.2)+ reflection/001_SPEC(§6.1)
- docs/INDEX.md / docs/AI_LOG/INDEX.md（更新）

## 学習・改善
- review-perspectives.md への新 P 原則追加: なし(既存 P9/P17/P3/P19 でカバー)。
- 知見: 「全対象を 1 パス連続設計」した後の spec-review は、実装順序(bootstrap 配置)と横断 IF 接続(集計/消費契約)の整合が最大の指摘源。個別 feature 内より対象間の継ぎ目に欠陥が出る。
