<!-- auto-generated-start -->
# 設計レビュー — investigate

**レビュー日**: 2026-05-27 / **モード**: auto-pick / **マスター**: `../SPEC_REVIEW_20260527.md`

## サマリー
- UC2 / 消費整合 / 概説注記 / Paywall(O43) / AiProgress(O45) / フォールバック: OK
- **指摘 [R3] (Medium, P9)**: investigate↔billing の消費契約・tx 境界を明文化。
  - フロー: getQuota 事前チェック → ai.investigate → 成功時のみ consumeForInvestigation を investigation 記録と同一 tx。条件付き UPDATE で並行安全。稀な「事前 OK→consume 402」は AI コストのみ運営負担(ユーザー非課金)。予約方式は不採用。
  - 反映: `001_SPEC` §6.2(`<!-- spec-review R3 -->`)。
- 再利用: ai.investigate(scrubPII/store=false/コスト)/ billing.consumeForInvestigation を import。

## 設計判断ログ
| # | 項目 | 結論 | type |
|---|---|---|---|
| R3 | 消費順序契約 | getQuota→AI→成功時 consume(tx) | auto-recommended |

## 次のステップ
- `/flow:tdd investigate`(依存: questions/ai/billing 実装後)。
<!-- auto-generated-end -->
