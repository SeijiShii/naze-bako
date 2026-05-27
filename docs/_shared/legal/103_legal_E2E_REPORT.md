# E2E 実行レポート: _shared/legal（法務ページ）

## 実行日時
2026-05-27 14:18 (JST)

## 実行環境（no-key、Class A）
- Playwright (chromium headless) / viewport 390×844(モバイル)
- SPA fallback: `/legal/*` は index.html を配信 → main.tsx の軽量ルーティングが LegalPage をレンダリング
- 本番(Vercel)も SPA fallback で同経路

## 背景（結線ギャップの解消）
法務原稿（content.ts: PRIVACY / TERMS / TOKUSHOHO）とフッタリンクは存在したが、
SPA にルーティングが無く `/legal/*` が**実際に表示されなかった**（リンクが宙吊り）。
公開・有償・国内・PII アプリで特商法(O14)/プライバシー(O12)は必須のため、no-key で結線。

## 実行シナリオ + 結果
| シナリオ | 結果 |
|---|---|
| 法務フッタにプライバシーポリシーリンク表示 | ✅ PASS |
| プライバシーページ見出し + 本文（第三者 AI 提供）表示 | ✅ PASS |
| 特商法ページ見出し表示 | ✅ PASS |
| 特商法 価格（各 100 円）明示 | ✅ PASS |
| 特商法 販売者情報プレースホルダ（〔公開前に確定〕）表示 | ✅ PASS |
| 「← 戻る」で本体へ復帰 | ✅ PASS |

**7/7 PASS**

## 未実施（次段階 / release）
- **販売者情報の実値**（氏名・所在地・連絡先）: 本人入力（Class C）→ /flow:release で確定（content.ts TOKUSHOHO.needsOperatorInfo=true）
- ConsentGate（課金前の同意取得）の本体結線: 実購入導線（Stripe）と対で release（gate 表示自体は no-key だが no-op purchase に被せる価値が薄いため release で purchase と同時配線）

## サマリ
- 実行: 7 / PASS 7 / FAIL 0
- 法務ページが読める状態に（コンプライアンス上の実ギャップ解消）。main.tsx に path ベースの軽量ルーティング + LegalPage 追加
- 実 deploy 環境での E2E は Class B、release 後
