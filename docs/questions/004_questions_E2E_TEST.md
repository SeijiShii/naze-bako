# questions E2E テスト計画

> **入力**: `./001_questions_SPEC.md`, `../concept.md` §1.1, `../_shared/auth/001_auth_SPEC.md`
> **最終更新**: 2026-05-27
> **実行**: `/flow:e2e questions`（Playwright headless = Class A）。AI/Stripe はスタブ。

---

## 1. ユーザージャーニー

### UC1: 貯める
| シナリオ ID | 前提 | 操作 | 期待 |
|---|---|---|---|
| UC1-S1 (happy) | ゲスト(匿名解決) | FAB → title 入力 → 貯める | 一覧先頭に未調査で即時表示(楽観 UI) |
| UC1-S2 (edge) | — | title 空で送信 | インラインエラー、送信されない |
| UC1-S3 (edge) | 保存失敗(API mock 503) | 投稿 | ロールバック + 穏やかトースト |

### UC3: スッキリ記録
| UC3-S1 | 未調査の問い | 「分かった」+ note | 解決済み(蜂蜜チップ)+ resolved_at |
| UC3-S2 | 未調査 | 「もやもや」 | mulling チップ |

### 一覧/編集/削除
| LIST-S1 | 複数問い | status フィルタ | 該当のみ表示、煽りバッジなし |
| EDIT-S1 | 自分の問い | 編集→保存 | 反映 |
| DEL-S1 | 自分の問い | 削除→確認 | 一覧から消える |

### データ引き継ぎ（auth 由来、**本 feature が owner 検証**）
| HANDOFF-S1 | ゲストで問い投稿済 | アカウント連携(サインアップ) | **連携後も問いが保持**(is_verified=true、子データ不変、論点-AUTH-001 案 A) |
| HANDOFF-S2 | 連携済 | 別端末でサインイン | 同じ問いが見える |

## 2. 環境要件
| 項目 | 要件 |
|---|---|
| ブラウザ | Chromium(主) / WebKit(モバイル確認) |
| 画面サイズ | モバイル中心(PWA)+ デスクトップ |
| オフライン | ❌(MVP) |
| 認証 | Clerk テスト(匿名 + テストアカウント)。dev インスタンス |
| 外部 | AI/Stripe はスタブ(本 feature では未使用だが横断と整合) |

## 3. データセットアップ
### 3.1 Seed
- 匿名ユーザー + 数件の問い(各 status)。連携用テストアカウント。
### 3.2 Cleanup
- テスト後に Neon dev branch のテストデータ truncate。

## 4. タグ別追加シナリオ
- stateful: status 全遷移(未調査⇄もやもや→解決済み→取消)を網羅。

## 5. レイアウト・ビジュアル検証（UI 機能、O34）
### 5.1 Level 1: Visual Regression（CI 標準）
| シナリオ | スクショ | mask |
|---|---|---|
| 一覧(問い数件) | `questions-list.png` | time/動的 id |
| 投稿シート | `capture-sheet.png` | — |
| 空状態 | `questions-empty.png` | — |

### 5.2 Level 2: 意味的アサーション
| # | 要件 | アサーション |
|---|---|---|
| L2-1 | 問い文が主役(最大の見出し階層) | QuestionCard 内 title の fontSize ≥ メタ |
| L2-2 | 解決済みチップは蜂蜜系 | computed color が accent 系 |
| L2-3 | CaptureFab は右下・常設 | boundingBox 右下、スクロールで固定 |
| L2-4 | 煽りバッジ非表示 | 「溜まってます」等の要素が存在しない |

### 5.3 Level 3: AI Vision
- 本 feature では不要(LP/決済でないため)。`/flow:design --review-only` の視覚レビューで代替(Class A)。

### 5.4 採用 Level
- Level 1: ✅ / Level 2: ✅(主役の階層 + テーマ色 + 煽りなし)/ Level 3: ❌(コスト回避、design レビューで代替)

## 6. 期待 KPI
| 指標 | 目標 |
|---|---|
| シナリオ成功率 | 100% |
| Level 1 差分 | 0 |
| Level 2 pass | 100% |
| データ引き継ぎ(HANDOFF) | 100%(データ消失ゼロ) |

## 7. 更新履歴
| 日付 | 変更概要 | 実行者 |
|---|---|---|
| 2026-05-27 | 初版作成(CRUD + 状態遷移 + データ引き継ぎ owner + 視覚 L1/L2) | /flow:feature |
