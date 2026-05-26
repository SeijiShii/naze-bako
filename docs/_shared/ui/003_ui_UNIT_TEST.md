# _shared/ui 単体テスト計画

> **入力**: `./001_ui_SPEC.md`, `./002_ui_PLAN.md`
> **最終更新**: 2026-05-27

---

## 1. テストケース一覧

### 1.1 正常系
| ID | 対象 | 入力 | 期待 |
|---|---|---|---|
| U-N1 | Button(primary) | children | 藍地 + 藍 token クラス、role=button |
| U-N2 | Button(loading) | loading | disabled + 二重 click 抑止 |
| U-N3 | Chip(status=resolved) | value | 蜂蜜系(§2.4)+ ラベル「解決済み」 |
| U-N4 | QuestionCard | question | 問い文が見出し(h2 相当)、ステータス/タグ表示 |
| U-N5 | AiProgress(phase=reading) | — | 「問いを読み解いています…」+ 電球アニメ要素 |
| U-N6 | InfoButton | — | aria-label「これは何?」、click で WhatIsThis 表示 |
| U-N7 | EmptyState | — | 貯金箱 SVG + 咎めないコピー |

### 1.2 異常系 / a11y
| ID | 対象 | 条件 | 期待 |
|---|---|---|---|
| U-E1 | Button | leftIcon に絵文字 | (lint/レビューで検出) — テストは aria 名保持を確認 |
| U-E2 | Input | エラー状態 | aria-invalid + 穏やかなメッセージ(技術詳細なし) |
| U-E3 | コントラスト | 本文 fg on canvas | AA(4.5:1)を計算で満たす |
| U-E4 | AiProgress | phase 切替 | 文言が実段階に対応(固定の嘘進捗でない) |
| U-E5 | フォーカス | キーボード Tab | 蜂蜜リングが可視 |

### 1.3 境界値
| ID | 対象 | 境界 | 期待 |
|---|---|---|---|
| U-B1 | QuestionCard | 長い問い文 | 省略/折り返しでレイアウト崩れない |
| U-B2 | Chip | tags 0/最大 | 0 件は非表示、多数は折返し |
| U-B3 | フォント未読込 | swap | system-ui フォールバック |

## 2. Mock 方針
| 対象 | 方針 | 理由 |
|---|---|---|
| レンダリング | Testing Library + jsdom | role/text ベース |
| getComputedStyle 系(コントラスト/色) | jsdom 限界あり → トークン値の単体計算 or Playwright component test を併用 | 視覚は /flow:design Step 4 が補完 |
| SVG | スナップショット(currentColor 属性確認) | テーマ追従 |

> 視覚的レイアウト崩れ・実描画色は jsdom で限界。詳細は **`/flow:design --review-only`(headless スクショ, Class A)** が画面実装後に担保。本単体テストは role/aria/トークン参照/文言を担う。

## 3. カバレッジ目標
| 種別 | 目標 |
|---|---|
| 行 | 80% |
| 分岐 | 70% |
| a11y(role/aria/focus) | 主要コンポーネント 100% |

## 4. 既存ユーティリティ依存
- design-system トークン、messages catalog、lucide アイコン。

## 5. テスト実行環境
- Vitest + @testing-library/react + jsdom。色/レイアウトの厳密検証は Playwright component test(任意)。

## 6. 更新履歴
| 日付 | 変更概要 | 実行者 |
|---|---|---|
| 2026-05-27 | 初版作成 | /flow:feature |
