# E2E 実行レポート: export

## 実行日時
2026-05-27 13:56 (JST)

## 実行環境（no-key、Class A）
- Playwright (chromium headless) / viewport 390×844(モバイル)
- full-stack: frontend(vite dev)→ **dev-api ミドルウェア(pglite + stub auth)**→ in-process Postgres
- 無料データ書き出し（CSV/JSON）は実キー不要。PDF 購入（実 Stripe）は release

## 実行シナリオ + 結果（004 計画の core）
| シナリオ | 結果 |
|---|---|
| UC6 価格透明性: 「100 円で書き出せます」を購入 CTA より前・FV 内に明示（O43） | ✅ PASS |
| UC6 PDF 購入 CTA 表示 | ✅ PASS |
| UC6 無料データ書き出し（CSV）→ ダウンロード発火 | ✅ PASS |
| UC6 無料データ書き出し（JSON）→ ダウンロード発火 | ✅ PASS |

**4/4 PASS**

## 検証された実装契約
- O43（価格透明性）: 金額 + 対価がファーストビュー内・購入 CTA より前に明示（ダークパターン回避, charter §2.2）
- データ可搬性: 自分の問いのみ（SEC-001 所有者強制）、CSV インジェクション対策済（toCsv のエスケープ）
- サーバ生成 CSV/JSON を blob ダウンロードとして提供

## 未実施（次段階）
- **PDF 購入フロー（Stripe Checkout → paid → generatePdf）**: 実 Stripe が前提 → /flow:release。purchase 所有者強制 + 未払い 402 は unit（export.test.ts）で検証済
- 実 PDF レンダリング + ストレージ署名 URL（論点-EXP-001/002）は release

## サマリ
- 実行: 4 / PASS 4 / FAIL 0（core journey green）
- questions の full-stack パターン（§1.5.8）を export に複製。無料データ可搬性 + O43 価格透明性を E2E で確認
- 実 deploy 環境での E2E（--against-preview）は Class B、release 後
