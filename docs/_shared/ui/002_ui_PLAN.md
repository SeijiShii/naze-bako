# _shared/ui 実装計画書

> **入力**: `./001_ui_SPEC.md`, `../../design/design-system.md`, `../../concept.md` §1.4 / §4.3
> **最終更新**: 2026-05-27

---

## 1. 実装対象ファイル一覧

| ファイル | 責務 | 依存 | LOC 見積 |
|---|---|---|---|
| `src/styles/tokens.css` | design-system トークンを CSS 変数で定義(color/radius/shadow/space) | — | ~90 |
| `tailwind.config.ts` | theme.extend で意味名トークン参照 + フォント | tailwindcss | ~70 |
| `src/styles/fonts.ts` | Inter+Noto Sans JP / Zen Maru Gothic 読込(swap, subset) | — | ~25 |
| `src/components/ui/button.tsx` | Button(variant: primary/accent/quiet/ghost-danger) | shadcn/ui base | ~70 |
| `src/components/ui/card.tsx` | Card プリミティブ | — | ~30 |
| `src/components/ui/chip.tsx` | Chip(status/tag、状態色) | tokens | ~45 |
| `src/components/ui/input.tsx`,`textarea.tsx` | 入力(focus ring) | — | ~50 |
| `src/components/question-card.tsx` | 問いカード(問い文主役) | card, chip | ~60 |
| `src/components/capture-fab.tsx` | 投稿 FAB(藍+蜂蜜?) | button, svg | ~40 |
| `src/components/info-button.tsx`,`what-is-this.tsx` | O41 入口理解導線 | dialog | ~70 |
| `src/components/empty-state.tsx` | 空状態(貯金箱 SVG) | svg | ~35 |
| `src/components/ai-progress.tsx` | AI 進捗(段階文言+電球アニメ、O45) | svg | ~60 |
| `src/components/illustrations/*.tsx` | BankQuestion/BulbSpark/MarkQuestion(SVG, currentColor) | — | ~40×3 |
| `src/components/app-shell.tsx` | ヘッダ+コンテンツ+FAB レイアウト | info-button | ~55 |
| `src/lib/messages.ts` | 軽量メッセージ catalog(論点-UI-001 案 A) | — | 随時 |

## 2. 実装 Phase 分割

### Phase 1 (RED→GREEN→IMPROVE): トークン基盤
- 対象: `tokens.css` + `tailwind.config.ts` + `fonts.ts`
- テスト: トークンが CSS 変数として解決 / Tailwind クラスが意味名を参照 / コントラスト計算(藍 on canvas が AA)
- ゴール: 任意コンポーネントがトークン経由で配色できる

### Phase 2: 基本コンポーネント
- 対象: button/card/chip/input/textarea
- テスト: variant ごとの role/aria / loading 二重送信防止 / focus ring 可視 / status チップが §2.4 色
- ゴール: shadcn/ui ベース + トークンで一貫したプリミティブ

### Phase 3: 複合コンポーネント + SVG + シェル
- 対象: question-card / capture-fab / info-button + what-is-this / empty-state / ai-progress / illustrations / app-shell
- テスト: 問いカードで問い文が見出し階層 / InfoButton の aria-label「これは何?」/ AiProgress が phase に応じた文言(嘘進捗でない) / SVG が currentColor 追従
- ゴール: 各 feature が組み立てに使える部品が揃う

> cross-cutting のため app/api bootstrap・E2E は本フォルダ単独では不要。視覚レビューは画面実装後に `/flow:design --review-only`。

## 3. 依存関係順序
```mermaid
graph TD
  T[tokens+tailwind+fonts] --> P[primitives: button/card/chip/input]
  P --> C[composites: question-card/fab/info/empty/ai-progress]
  SVG[illustrations] --> C
  C --> Shell[app-shell]
```

## 4. 既存ファイルへの影響
| ファイル | 変更 | リスク |
|---|---|---|
| (新規基盤、グローバル CSS 読込を root に追加) | tokens.css import | 低 |

## 5. 横断フォルダへの追加・変更
| 横断 | 内容 |
|---|---|
| design-system.md | 実装で判明したトークン過不足は SoT に反映(drift 防止、/flow:design 経由) |

## 6. リスク・注意点
- **生値直書きの混入**: feature 実装時に色/余白を直書きしないよう、トークン以外の色値を lint で警告(可能なら)。
- **蜂蜜の小本文コントラスト**: design-system §2.3 注意をコンポーネント実装で守る(本文は fg/primary)。
- **絵文字混入**: アイコンは lucide/SVG のみ。レビュー観点(O38 走査)。

## 7. 完了の定義（DoD）
- [ ] 全 Phase / カバレッジ 行80 分岐70
- [ ] トークン一括変更で配色が追従(可変性)
- [ ] a11y: role/aria 保持 + フォーカス可視 + 本文 AA
- [ ] 絵文字 0 / 技術用語コピー 0(messages catalog 経由)
- [ ] E2E スキップ(cross-cutting)、視覚レビューは画面実装後 /flow:design
- [ ] /flow:spec-review 通過

## 8. 更新履歴
| 日付 | 変更概要 | 実行者 |
|---|---|---|
| 2026-05-27 | 初版作成 | /flow:feature |
