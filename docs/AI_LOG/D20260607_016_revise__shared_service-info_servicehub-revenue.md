# AI_LOG — /flow:revise _shared/service-info servicehub-revenue-metric

**実行日時**: 2026-06-07 (JST)
**コマンド**: /flow:revise
**対象**: _shared/service-info / servicehub-revenue-metric（_shared/billing 波及）
**実行者**: seiji + Claude
**状態**: 完了（実装 GREEN、未デプロイ）

## 主要決定サマリ
| decision | 内容 | type |
|---|---|---|
| D20260607-006 | 収益メトリクスの持ち方 = amount 列追加し実額を sum（bousai donations.amount 同方式、固定価格依存回避） | explicit-choice（seiji 採用） |
| D20260607-007 | 後方互換=維持（metrics[] キー追加のみ、schema は DEFAULT 0 NOT NULL・既存行ゼロ） | auto-recommended |
| D20260607-008 | revise 配置 = service-info（contract owner）。billing は支援変更として PLAN に記載 | auto-recommended |
| D20260607-009 | ③ consumer（service-hub）追従は本 revise non-goal、tracked follow-up で起票（CF-20260607-002） | auto-recommended |

## 依存関係
- depends_on: ① billing fix_001（webhook raw-body、収益が記録される前提）/ flow CF-20260607-002（O48 producer→consumer 追従）
- 関連: service-info revise_001_20260530（o48-hub-contract）

## 生成・更新アーティファクト
- docs/_shared/service-info/revise_002_20260607_servicehub-revenue-metric/{README,INDEX,001-005}.md
- src/db/schema.ts（credits/pdf_purchases に amount_yen）
- src/db/migrations/0003_amused_shadowcat.sql
- src/db/repositories/credits.ts（grant に amountYen）
- src/services/billing/webhook.ts（event.amount 保存）
- src/services/service-info/collect.ts（sumAmountYen + revenue/件数 3 メトリクス）
- src/services/service-info/revenue-metric.test.ts（4 件）

## 検証
- 189 tests GREEN（29 files）/ tsc --noEmit exit 0 / migration 0003 生成

## 学習・改善
- producer 片側で metric 追加は完結しない（CF-20260607-002）。consumer 追従を別 repo の tracked item として必ず起票する。

## Decisions
（上記サマリ参照。収益メトリクスの持ち方のみ explicit-choice、他は auto-recommended）
