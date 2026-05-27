# reflection 機能仕様書

> **役割**: 月次/年次の振り返り・テーマ集計・好奇心の地図(UC4)。自分の問いの軌跡を眺める。read-only 集計(書き込みなし)。咎めない・競争させない。
> **タグ**: `feature`, `auth-required`, `analytics`(自分のデータ集計)
> **最終更新**: 2026-05-27
> **入力アーティファクト**: `../concept.md`(§1.1 UC4 / §3.1 SEC-001 / §5 question), `../questions/001_*`, `../_shared/{db,auth,ui}/001_*`, `./README.md`

---

## 1. 詳細 UC

### UC4: 振り返る（concept §1.1 #4 由来）
- **トリガー**: 振り返りタブ/メニュー
- **前提**: 本人の問いデータ(所有者強制 SEC-001)。データが少なくても穏やかに表示
- **入力**: period(month/year)、対象期間
- **処理**: 自分の questions を集計(read-only)
  - 件数(投稿/解決/もやもや)、解決率
  - テーマ(タグ)別の頻度 = 「よく疑問に思うテーマ」
  - 時系列(月別の問い数)= 好奇心の地図/軌跡
- **出力**: 振り返りダッシュボード(穏やかな可視化、藍×蜂蜜)。「今月の問い」ハイライト
- **例外**: データ 0 件 → 「まだ振り返るものがありません。気になったこと、ひとつ貯めてみますか?」(咎めない)

## 2. 入出力
### 2.1 API
| メソッド | パス | 入力 | 出力 | 認証 |
|---|---|---|---|---|
| GET | `/api/reflection` | { period:'month'\|'year', key? } | ReflectionSummary | 要(本人のみ集計) |

`ReflectionSummary`: { period, totals:{ posted, resolved, mulling }, resolveRate, themes:[{tag,count}], timeline:[{periodKey,count}], highlights:[Question] }

### 2.2 副作用
- DB: read のみ(集計)。書き込みなし。
- 外部: なし。

## 3. データモデル
新規なし。db の `questions` を集計 read(自分の分のみ、ownedRepo の集計版)。

## 4. バリデーション + エラーケース
| ID | 条件 | 状態 | 表示 |
|---|---|---|---|
| E-01 | 他人データ混入の懸念 | ownedRepo 集計で user_id 強制 | (構造的に自分のみ、SEC-001) |
| E-02 | データ 0 件 | 200 + 空状態 | 咎めない空状態 |
| E-03 | 不正 period | 400 | — |

## 5. 機能固有 NFR + 連携
### 5.1 NFR
| 項目 | 目標 | 根拠 |
|---|---|---|
| 集計性能 | index(user_id, created_at, status, tags)で軽量集計 | テキスト軽量データ |
| 穏やかさ | 競争/ランキング/煽りなし(自分の軌跡のみ) | charter §2.2 |
| 所有者強制 | 集計も user_id 強制(SEC-001) | 他人データ非露出 |

### 5.2 連携
| 連携先 | 種別 | 内容 |
|---|---|---|
| questions | 参照 | 集計対象データ |
| _shared/db | 参照 | questions 集計 read(ownedRepo) |
| _shared/auth | 参照 | userId |
| _shared/ui | 参照 | ダッシュボード/チャート(穏やか) |

## 6. タグ別追加項目
### 6.1 認可（auth-required）
- 集計クエリも user_id = 本人を強制(SEC-001)。<!-- spec-review R2: db の ownedAggregate(count/groupCount/timeBucket) を使用 -->**db の `ownedAggregate(questions)`**(count/groupCount/timeBucket、user_id 強制)を使用。0 件は代替値(空配列/0)を返す(P17)。
### 6.2 ログ・分析（analytics=自分のデータ集計）
- 集計は本人向け表示のみ。外部送信/トラッキングなし(GA4 不採用、concept §6)。

## 7. スコープ外
- 他ユーザーとの比較/ランキング(ソロ前提、概念スコープ外)。
- 共有可能な公開ページ(MVP は本人のみ。シェアは export PDF が担う)。
- 高度な統計/ML(単純集計のみ)。

## 8. 未決事項（論点リスト）

### [論点-REF-001] テーマ集計のタグ正規化（論点-Q-001 と連動）
- **影響範囲**: themes 集計の精度
- **詰めるべき問い**: タグの表記揺れ(大小/全半角)をどこまで正規化して集計するか
- **推奨**: questions 側の軽い正規化(trim + 小文字、論点-Q-001)に従って集計。重い名寄せは v2
- **判断期限**: reflection 実装時
- **担当**: seiji

### [論点-REF-002] 可視化の手段（チャートライブラリ vs 自作 SVG）
- **影響範囲**: 「好奇心の地図」表現, バンドルサイズ
- **詰めるべき問い**: 軽量チャート(例 recharts/visx)か、design-system の自作 SVG で簡素に描くか
- **推奨**: MVP は簡素な自作 SVG / CSS バー(design-system トークン追従、軽量・世界観統一)。凝った可視化が要れば後で軽量ライブラリ
- **判断期限**: reflection 実装時
- **担当**: seiji

## 9. 更新履歴
| 日付 | 変更概要 | 実行者 |
|---|---|---|
| 2026-05-27 | 初版作成(月次/年次集計 + テーマ + 好奇心の地図、read-only・所有者強制・煽らない) | /flow:feature |
