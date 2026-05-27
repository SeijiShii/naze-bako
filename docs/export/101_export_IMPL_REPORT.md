# 実装レポート: export

## 実装日時
2026-05-27 15:30 (JST) / モード: feature (連続実装 対象12・最終)

## 変更一覧
- `data-export.ts`: escapeCsvCell(SEC-002 CSV インジェクション: =+-@ を ' エスケープ + comma/quote/改行を quote)+ toCsv/toJson(所有者の問いのみ)
- `pdf.ts`: buildPdfContent(構造化、表紙=好奇心ノート、各問い+解決メモ)。実レンダラは release
- `api.ts`: exportData(CSV/JSON、findMany 所有者強制)+ generatePdf(所有者 paid 確認→generated、再生成可=購入消費しない、未購入402、他人404)
- `ExportPanel.tsx`: O43(「100 円で…PDF」を購入 CTA より前)+ 無料 CSV/JSON 併記

## 実装計画からの差分
| 項目 | 内容 |
|---|---|
| 設計判断 | CSV インジェクション対策を純関数化(SEC-002)。生成失敗で購入を消費しない方針 |
| 省略(委譲) | 実 PDF レンダリング(HTML→PDF)+ 署名 URL ストレージ + 実 Stripe 購入は release(論点-EXP-001/002)。E2E は /flow:e2e |

## PR Description
### タイトル
export: 好奇心ノート PDF(¥100) + データ可搬性(CSV/JSON)
### 概要
PDF 買い切り + 無料 CSV/JSON 書き出し。CSV インジェクション対策、所有者強制、O43 価格透明性、生成失敗で非消費。
### テスト
- 10 件 GREEN(CSV エスケープ 3 + exportData 1 + PDF 3 + UI 3)。typecheck ✓ / lint ✓ / build ✓
