# 改修: service-info に ServiceHUB 収益メトリクスを追加

- **issue / slug**: servicehub-revenue-metric
- **実施日**: 2026-06-07
- **対象機能**: ../README.md（_shared/service-info）、_shared/billing にも波及
- **基準 SPEC**: ../001_service-info_SPEC.md
- **改修要望**: naze-bako は課金（credits/pdf_purchases）があるのに service-info に収益メトリクスが無く、Stripe 売上が ServiceHUB に映らない。bousai の `tip_total_yen`（donations.amount sum）相当を追加（O48 / CF-20260607-002 の producer 側実装）。
- **状態**: 実装完了（189 tests GREEN、migration 0003 生成）

## ドキュメント
- 001_REVISE_SPEC.md / 002_REVISE_PLAN.md / 003_REVISE_UNIT_TEST.md / 004_REVISE_E2E_TEST.md / 005_REVISE_MIGRATION.md

## 追加メトリクス（flow 契約 canonical = service-hub `KnownMetricKey`）
- `revenue_total_yen`（jpy、実額 sum）/ `revenue_count`（count、全有料購入件数）
- 課金パス: AI 追加回数買い切り（ai_credit）+ PDF 書き出し（pdf）の合算

## ⚠ 必須 follow-up（③ CF-20260607-002）
新 metric キーは **service-hub 側の型拡張 + ダッシュボード表示実装が別途必要**。本 revise は producer 側のみ。service-hub repo で consumer 追従を tracked item として起票すること（さもないと「出しているのに HUB に映らない」）。

## 関連
- ① webhook raw-body 修正: `../../billing/fix_001_20260607_webhook-rawbody-shouldaddhelpers/`（収益が記録される前提）
