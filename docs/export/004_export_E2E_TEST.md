# export E2E テスト計画

> **入力**: `./001_export_SPEC.md`, `../concept.md` §1.1 UC5
> **最終更新**: 2026-05-27
> **実行**: `/flow:e2e export`（Playwright headless = Class A）。**Stripe スタブ**、PDF はローカル生成検証。

---

## 1. ユーザージャーニー
| シナリオ ID | 前提 | 操作 | 期待 |
|---|---|---|---|
| EXP-S1 (happy) | 問いあり | 「PDF を作る(¥100)」→購入(スタブ) | webhook → 生成 → DL 可能(好奇心ノート) |
| EXP-S2 (data) | 問いあり | 「データを書き出す(CSV/JSON)」 | 自分のデータが DL(無料) |
| EXP-S3 (price) | — | エクスポート画面 | **「¥100 で好奇心ノート」が CTA 前に明示**(O43) |
| EXP-S4 (fail) | PDF 生成失敗(mock) | 購入後生成失敗 | 再生成導線、**購入は消費されない** |

## 2. 環境要件
| 項目 | 要件 |
|---|---|
| ブラウザ | Chromium / WebKit |
| 認証 | テストアカウント |
| 外部 | Stripe=スタブ(購入後 pdf_purchase 付与)/ PDF=ローカル生成 |

## 3. データセットアップ
- Seed: 問い数件(+investigation user_summary)。Cleanup: pdf_purchases/生成物。

## 4. タグ別追加シナリオ
- stateful: pdf_purchase paid→generated 遷移。

## 5. レイアウト・ビジュアル検証（O34）
### 5.1 Level 1
| シナリオ | スクショ |
|---|---|
| エクスポート画面 | `export-panel.png` |
### 5.2 Level 2
| # | 要件 | アサーション |
|---|---|---|
| L2-1 | **価格透明性(O43)**: 「¥100 で好奇心ノート」が購入 CTA 前 | 価格要素 y < CTA y |
| L2-2 | データ書き出し(無料)が併記 | CSV/JSON ボタン存在 |
### 5.4 採用 Level: L1 ✅ / L2 ✅(O43)/ L3 ❌(design レビュー代替)

## 6. 期待 KPI
| 指標 | 目標 |
|---|---|
| シナリオ成功率 | 100% |
| O43 価格前出し | pass |
| 生成失敗で非消費 | pass |
| CSV インジェクション | 0(エスケープ済) |

## 7. 更新履歴
| 日付 | 変更概要 | 実行者 |
|---|---|---|
| 2026-05-27 | 初版作成 | /flow:feature |
