# D20260527_018 — /flow:estimate（refined、2 回目）

**状態**: 完了
**コマンド**: /flow:estimate（SCENARIO §3.0 標準 2 回目、全設計完了後の再校正）
**実行日**: 2026-05-27
**対象**: whole（プロダクト全体）
**decision 範囲**: D20260527-106〜107

## 主要決定サマリ
- 全 12 PLAN の実ファイル一覧 + LOC を集計して initial rough を refined 化
- Std: 171 files / 10,900 行 / 14h / 1.8M tokens（initial 118/5,000/18h/1.3M から上方修正）
- 行数 +118% の主因 = SEC-001〜004 実装 + 課金整合(consume tx)+ interface 分離(O35)
- 人間時間 −22%（設計判断が auto-pick、残りは release/wording/法務に集約）
- PJ 内 STATS なし・global-metrics 空 → デフォルト係数。band は実装メトリクス蓄積後に縮小
- 生成: docs/estimates/refined_20260527_naze-bako.md

## decision ログ（append-only）

- id: D20260527-106
  question: refined 見積もりの再校正方法
  chosen: 全 12 PLAN の実ファイル一覧 + LOC を集計（Std 171f/10,900 行/14h/1.8M tok）
  chosen_type: auto-recommended
  context: |
    初回 rough は「フォルダ数×典型値×0.5x」で SEC 要件コストを過小評価。
    refined は設計済みの具体ファイルが根拠。行数 +118%（SEC + 課金整合 + interface 分離）。
  depends_on: [D20260527-023, D20260527-105]

- id: D20260527-107
  question: metrics キャリブレーション
  chosen: デフォルト係数（PJ 内 STATS なし=実装未着手 / global-metrics 0 行）。band=±80%（refined）
  chosen_type: auto-recommended
  context: 実装メトリクス未蓄積。最初の /flow:tdd 完了後に STATS.md へ蓄積され band 縮小予定。

## 生成・更新ファイル
- docs/estimates/refined_20260527_naze-bako.md（新規）
- docs/INDEX.md / docs/AI_LOG/INDEX.md（更新）

## 学習・改善
- なし。初回 rough が SEC 要件（所有者強制/webhook 冪等/PII scrub/レート制限）の実装ボリュームを過小評価していた点を refined で補正。設計完了後の再校正が +118% 行数の差を埋めた。
