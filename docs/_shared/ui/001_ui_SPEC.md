# _shared/ui 仕様書（UI 基盤・デザイントークン・横断）

> **役割**: `docs/design/design-system.md`(SoT) を実装可能なスタイル基盤に翻訳して全機能へ提供する。デザイントークン・基本コンポーネント・自作 SVG イラスト・アプリシェル・フォントを担う。
> **タグ**: `cross-cutting`（UI 基盤。ユーザー操作の主役は各 feature 側）
> **最終更新**: 2026-05-27
> **入力アーティファクト**: `../../concept.md`(§4.9 / §4.3), `../../design/design-system.md`(SoT), `./README.md`

---

## 1. 提供インターフェース（cross-cutting）

design-system.md のトークン/コンポーネントを **コード化して export** する。各 feature はトークンとコンポーネントを参照（生値・独自スタイル禁止）。

| 提供物 | 内容 | SoT 参照 |
|---|---|---|
| **デザイントークン** | Tailwind theme + CSS 変数(`--color-*`/`--radius-*`/`--shadow-*`/`--space-*`)。意味名 = `canvas/surface/primary/accent/...` | design-system §2-4 |
| **Button** | variant: `primary`(藍) / `accent`(蜂蜜) / `quiet` / `ghost-danger` | §5.1 |
| **QuestionCard** | 問い文を主役(text.h2)+ ステータス/タグチップ + メタ | §5.2 |
| **Chip** | status(unexplored/resolved/mulling) + tag | §5.3, §2.4 |
| **Input/Textarea** | フォーカスリング(蜂蜜)、placeholder=fg-subtle | §5.4 |
| **CaptureFab** | 右下常設 FAB(藍 + 蜂蜜「?」)。1 タップで投稿シート | §5.5 |
| **InfoButton + WhatIsThis** | 丸付き「?」+ 軽量モーダル/ページ（入口理解 O41） | §5.6 |
| **EmptyState** | 貯金箱 SVG + 咎めないコピー | §5.7 |
| **AiProgress** | 段階文言 + 電球が灯るマイクロアニメ（O45、嘘進捗なし） | §5.8 |
| **自作 SVG** | `BankQuestion` / `BulbSpark` / `MarkQuestion`(currentColor 追従) | §7 |
| **AppShell** | ヘッダ(タイトル+InfoButton)/コンテンツ/FAB のレイアウト | §1 原則 |
| **フォント** | Inter + Noto Sans JP(本文) / Zen Maru Gothic(見出し)、display=swap | §3 |
| **アイコン** | lucide(currentColor)。**絵文字禁止** | §7 |

## 2. 入出力（コンポーネント props 例示）
| コンポーネント | 主な props | 備考 |
|---|---|---|
| `Button` | `variant, size, loading, leftIcon, ...native` | loading 時は二重送信防止 |
| `QuestionCard` | `question, onOpen` | 問い文が視覚的主役 |
| `Chip` | `kind:'status'|'tag', value` | status は §2.4 状態色 |
| `AiProgress` | `phase: 'reading'|'summarizing', label` | 実段階に紐づく(嘘進捗禁止) |
| `InfoButton` | `onClick`(→WhatIsThis) | aria-label「これは何?」 |
| `WhatIsThis` | (内容は concept から固定) | モーダル or /about ページ |

## 3. データモデル
該当なし（UI 基盤。状態は各 feature / hooks が保持）。

## 4. バリデーション + エラーケース
| 対象 | ルール / 振る舞い |
|---|---|
| コントラスト | 本文 WCAG AA(4.5:1)。蜂蜜は小本文に使わない(design-system §2.3 注意) |
| a11y | role/aria 名を保持(視覚 restyle で壊さない)。フォーカス可視(蜂蜜リング) |
| エラー表示コンポーネント | 穏やかなトーン(§6 ボイス)。技術詳細を出さない |
| フォント未読込 | system-ui フォールバックで FOUT 最小化 |

## 5. 機能固有 NFR + 連携
### 5.1 NFR
| 項目 | 目標 | 根拠 |
|---|---|---|
| Core Web Vitals | 合格(LCP/CLS/INP) | concept §4.8.3 SEO |
| フォント読込 | `display=swap` + 日本語サブセット | 初期描画軽量 |
| テーマ可変性 | トークン一括変更で全画面追従 | design-system 原則 |
| アクセシビリティ | キーボード操作 + コントラスト AA | 公開サービス |

### 5.2 連携（被参照: 全 feature）
| 連携先 | 種別 | 内容 |
|---|---|---|
| design-system.md | SoT | トークン/コンポーネント/ボイスの単一情報源 |
| questions/investigate/reflection/export/feedback | 参照される | 各画面が本基盤のコンポーネント/トークンを使用 |
| _shared/billing | 参照される | 課金勧奨 UI は価格透明性(O43)コンポーネント方針に従う |

## 6. タグ別追加項目
（`cross-cutting` のみ。i18n は MVP では単言語=日本語。ただし**ユーザー向け文字列は軽量メッセージ catalog 経由**にしておき、後の `/flow:wording`(日英整合) に備える → §8 論点-UI-001）

## 7. スコープ外
- 視覚レビュー(headless スクショ)の実行 = `/flow:design --review-only`(Step 4) の責務。本フォルダは基盤提供まで。
- 多言語(i18n)フル対応(MVP は JA 単言語)。
- ダークモード(MVP 対象外。トークン設計上は後付け可能に)。

## 8. 未決事項（論点リスト）

### [論点-UI-001] 文言の持ち方（直書き vs 軽量 catalog）
- **影響範囲**: 全 feature のユーザー向け文字列、`/flow:wording`、将来の i18n
- **詰めるべき問い**: MVP 単言語でも文言を `messages.ts` 等の catalog に集約するか、画面直書きにするか
- **候補案**: 案 A: 軽量 catalog(キー→JA)に集約 / 案 B: 直書き(後で抽出)
- **推奨**: 案 A。理由: `/flow:wording`(O42 対話校正 + 日英整合)が後で効く + トーン統一が容易。フル i18n FW は入れず素朴な catalog で十分
- **判断期限**: questions feature 実装着手時
- **担当**: seiji

### [論点-UI-002] shadcn/ui のテーマ適用方式
- **影響範囲**: トークン → Tailwind theme / CSS 変数のマッピング
- **詰めるべき問い**: shadcn/ui の CSS 変数規約(`--background` 等)に design-system トークンをどう橋渡しするか
- **推奨**: design-system の意味名トークンを CSS 変数で定義し、shadcn の変数をそれにエイリアス。Tailwind theme は意味名を参照。実装時(/flow:tdd)に確定
- **判断期限**: ui 実装着手時
- **担当**: seiji

## 9. 更新履歴
| 日付 | 変更概要 | 実行者 |
|---|---|---|
| 2026-05-27 | 初版作成(design-system.md SoT をコンポーネント/トークン基盤として明文化) | /flow:feature |
