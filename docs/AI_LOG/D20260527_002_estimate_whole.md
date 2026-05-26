# AI_LOG セッション D20260527_002 — /flow:estimate (whole)

**実行日時**: 2026-05-27 (+09:00)
**コマンド**: /flow:estimate
**対象**: プロジェクト全体（初回 rough 見積、SCENARIO Phase 1 完了直後の 1 回目）
**実行者**: Claude (Opus 4.7) + seiji
**状態**: 完了
**含まれる decision**: D20260527-022 〜 D20260527-023 (2 件)
**ファイル**: `D20260527_002_estimate_whole.md`

---

## 主要決定サマリ（人間向け要約）

| ID | テーマ | 採用 | type |
|---|---|---|---|
| D20260527-022 | metrics キャリブレーション | デフォルト係数 100%(global-metrics 空 + STATS なし)、band=rough デフォルト | auto-recommended |
| D20260527-023 | NFR プロファイル + 3 スコープ | scale/throughput=low, latency=std, avail=none → 合成 0.5x。Std ~118 files / ~5,000 lines / ~18h / ~1.3M tokens | auto-recommended |

## 依存関係

- D20260527-023 → 依存: [D20260527-002](./D20260527_001_concept_initial.md#decisions)(concept §1.3 機能/横断 + §3 NFR)
- 参照アンカー: bousai-bag-checker `initial_20260526_bousai-bag-checker.md`(同型 PJ・同スタック)

## 生成・更新したアーティファクト

- 新規: `docs/estimates/initial_20260527_naze-bako.md`
- 更新: `docs/SCENARIO.md` §5 カーソル / `docs/INDEX.md` 見積もり節 / `docs/DOC_MAP.md` §1

## 学習・改善

- 学習トリガーなし。global-metrics 空のためキャリブレーション不可、デフォルト係数で rough 見積。Phase 2 最初の 1 feature 完了後に refined へ再校正予定(SCENARIO §3)。

---

## Decisions

```yaml
- id: D20260527-022
  timestamp: 2026-05-27T01:28:00+09:00
  command: /flow:estimate
  phase: Step 10.5 / metrics キャリブレーション
  question: フェルミ推定係数のキャリブレーション
  options: []
  recommended: null
  chosen: "デフォルト係数 100%。global-metrics.jsonl=0 行 / STATS.md 不在のため実績なし。confidence band は rough デフォルト(AI-impl ±300% / human ±50% / tokens ±50%)"
  chosen_type: auto-recommended
  depends_on: []
  context: |
    PJ 性質タグ [PWA+BaaS, 個人ツール]。実績データ皆無のため、同型 PJ bousai-bag-checker の
    initial 見積をアンカーに naze-bako 固有差分(+1 機能 / 外部 AI 統合 / 3 ストリーム課金)を反映。

- id: D20260527-023
  timestamp: 2026-05-27T01:30:00+09:00
  command: /flow:estimate
  phase: Step 5/8/9 / NFR + 3 スコープ
  question: NFR プロファイルと 3 スコープ見積
  options:
    - "scale/throughput=low, latency=std, avail=none → 合成 0.5x (recommended)"
  recommended: "合成 0.5x(concept §3 NFR 由来)"
  chosen: "NFR 合成 0.5x。Std ~118 files / ~5,000 lines / ~18h / 設計~300K+実装~1.0M=~1.3M tokens。Min ~48/~2,200/~9h/~600K、Full ~236/~10,500/~34h/~2.4M"
  chosen_type: auto-recommended
  depends_on: [D20260527-002]
  context: |
    concept §3 NFR(個人ツール・低頻度・無料枠厳守)を倍率化。投げ銭のみの bousai より
    investigate(コア有料ループ)+ _shared/ai(PII scrub/出典注記/コストログ)+ billing 3 ストリームで
    やや上振れ。phase=rough のため AI-impl ±300%。
```
