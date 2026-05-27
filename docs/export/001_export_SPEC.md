# export 機能仕様書

> **役割**: 好奇心ノート PDF 書き出し(UC5, ¥100 買い切り)。加えてデータ可搬性のための CSV/JSON エクスポート(無料、撤退対応 §4.7.5)。問いと答えを持ち出せる。
> **タグ**: `feature`, `auth-required`, `stateful`(pdf_purchase)
> **最終更新**: 2026-05-27
> **入力アーティファクト**: `../concept.md`(§1.1 UC5 / §3.1 SEC-002 / §4.7.5 撤退 / §5 pdf_purchase), `../questions/001_*`, `../_shared/{billing,db,auth,ui}/001_*`, `./README.md`

---

## 1. 詳細 UC

### UC5: 好奇心ノート PDF 書き出し（concept §1.1 #5 由来、¥100 買い切り）
- **トリガー**: エクスポート画面の「PDF を作る(¥100)」
- **前提**: 本人の問いデータ。購入が必要
- **入力**: 対象範囲(全期間/期間指定)、（任意）含める status
- **処理**:
  1. **O43**: 「¥100 で好奇心ノート(問いと答え)を PDF に」を CTA 前に明示
  2. billing.createCheckout(kind=pdf) → Stripe(¥100)→ webhook → pdf_purchase(paid)
  3. 自分の questions(+ investigations の user_summary)を整形 → **PDF 生成**(藍×蜂蜜の世界観、貯金箱モチーフ表紙)
  4. pdf_purchase.status=generated + export_url(署名/期限付き)
- **出力**: ダウンロード可能な PDF(好奇心ノート)
- **例外**: 未購入で生成要求 → 購入導線 / 生成失敗 → 再試行(購入は消費しない、再生成可)

### 補助: データ可搬性エクスポート（無料、§4.7.5 / データ権利）
- **トリガー**: 「データを書き出す(CSV/JSON)」
- **処理**: 自分の questions/investigations を CSV/JSON で出力。**CSV インジェクション対策**(`= + - @` 始まりセルをエスケープ、SEC-002)
- **目的**: 撤退時/任意のデータ持ち出し(ロックインしない)

## 2. 入出力
### 2.1 API
| メソッド | パス | 入力 | 出力 | 認証 |
|---|---|---|---|---|
| POST | `/api/export/pdf/checkout` | { range? } | { checkoutUrl } | 要 |
| GET | `/api/export/pdf/:id` | — | { status, export_url? } | 要(所有者) |
| POST | `/api/export/data` | { format:'csv'\|'json' } | ファイル(CSV エスケープ済) | 要(本人のみ) |

### 2.2 副作用
- DB: pdf_purchases(billing webhook 経由)。read: questions/investigations(ownedRepo)。
- 外部: Stripe(billing 経由)。PDF 生成(server side)。ストレージ(export_url、署名付き/期限)。
- レート制限(SEC-004): 生成は重いので per-user レート制限。

## 3. データモデル
新規なし。db の `pdf_purchases`(status paid/generated, export_url)。read: questions/investigations。

## 4. バリデーション + エラーケース
| ID | 条件 | 状態 | 表示 |
|---|---|---|---|
| E-01 | 未購入で PDF 生成 | 402 | 購入導線(¥100、O43) |
| E-02 | 他人の pdf_purchase | 404(SEC-001) | 「見つかりませんでした」 |
| E-03 | PDF 生成失敗 | 503 + 再生成可 | 「PDF を作れませんでした。もう一度お試しください(購入は消費されません)」 |
| E-04 | CSV インジェクション | エスケープ(SEC-002) | (透過) |
| E-05 | webhook 遅延 | 生成待ち表示(論点-BILL-002) | 「まもなく作成されます」 |

## 5. 機能固有 NFR + 連携
### 5.1 NFR
| 項目 | 目標 | 根拠 |
|---|---|---|
| 価格透明性(O43) | ¥100 + 内容(問いと答えを PDF)を CTA 前に明示 | charter |
| 安全な出力 | CSV エスケープ(SEC-002)、PDF はユーザーコンテンツを安全に埋め込み | インジェクション防止 |
| 所有者強制 | 自分のデータのみ出力(SEC-001) | プライバシー |
| 再生成 | 生成失敗で購入を無駄にしない(generated まで再試行可) | 課金公正 |

### 5.2 連携
| 連携先 | 種別 | 内容 |
|---|---|---|
| questions | 参照 | PDF/CSV の元データ |
| _shared/billing | 参照 | PDF 購入(¥100)/webhook/pdf_purchase |
| _shared/db | 参照 | pdf_purchases/questions(ownedRepo) |
| _shared/ui | 参照 | エクスポート画面/価格透明性(O43) |

## 6. タグ別追加項目
### 6.1 認可（auth-required）
- 出力対象は自分のデータのみ(SEC-001)。pdf_purchase は所有者のみ取得。
### 6.2 状態遷移（stateful = pdf_purchase）
- paid → generated（PDF 生成完了で export_url 付与）。生成は冪等(再試行で重複生成しない or 上書き)。

## 7. スコープ外
- 共同編集可能なドキュメント出力(静的 PDF/CSV/JSON のみ)。
- 画像/リッチメディア埋め込み(テキスト中心)。
- 定期自動エクスポート(MVP は都度)。

## 8. 未決事項（論点リスト）

### [論点-EXP-001] PDF 生成手段（サーバーレスでの生成方式）
- **影響範囲**: PDF 品質, Functions 実行時間/コスト, バンドル
- **詰めるべき問い**: HTML→PDF(headless Chromium / @vercel 系)か、軽量 PDF ライブラリ(pdf-lib 等)か。Functions の実行時間/サイズ制約に収まるか
- **候補案**: 案 A: HTML テンプレ→軽量レンダラ(世界観を CSS で表現しやすい) / 案 B: pdf-lib で直接組版(軽いが装飾は手間)
- **推奨**: 案 A をベースに、Functions 制約に収まる軽量手段を実装時に選定(重ければ非同期生成 + 通知)。装飾は design トークン準拠
- **判断期限**: export 実装時(/flow:tdd)
- **担当**: seiji

### [論点-EXP-002] PDF の保管とアクセス（署名 URL / 期限 / 再ダウンロード）
- **影響範囲**: export_url, ストレージ, プライバシー
- **詰めるべき問い**: 生成 PDF をどこに置くか(一時 or 永続)、署名 URL 期限、再ダウンロード可否
- **推奨**: 署名付き URL(期限あり)+ 所有者のみ再生成/再取得可。永続ストレージは最小(コスト)。詳細は実装時
- **判断期限**: export 実装時
- **担当**: seiji

## 9. 更新履歴
| 日付 | 変更概要 | 実行者 |
|---|---|---|
| 2026-05-27 | 初版作成(PDF ¥100 買い切り + CSV/JSON 可搬性 + O43 + CSV エスケープ SEC-002 + 再生成保証) | /flow:feature |
