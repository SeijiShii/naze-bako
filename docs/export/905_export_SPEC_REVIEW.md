<!-- auto-generated-start -->
# 設計レビュー — export

**レビュー日**: 2026-05-27 / **モード**: auto-pick / **マスター**: `../SPEC_REVIEW_20260527.md`

## サマリー
- UC5 PDF(¥100)/ CSV/JSON 可搬性 / CSV インジェクション対策(SEC-002)/ O43 / 生成失敗で非消費: OK
- 機能固有の指摘なし(clean)。
- 再利用: billing(checkout/webhook/pdf_purchase)/ db(questions/pdf_purchases ownedRepo)を import。
- 統合整合: PDF 購入は billing webhook 冪等(stripe_payment_id UNIQUE)と一貫。生成失敗で購入消費しない方針が課金公正(investigate R3 と同思想)。

## 設計判断ログ
（feature 固有の判断なし。横断指摘はマスター参照）

## 次のステップ
- `/flow:tdd export`(依存: questions/billing 実装後)。
<!-- auto-generated-end -->
