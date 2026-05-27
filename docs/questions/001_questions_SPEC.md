# questions 機能仕様書

> **役割**: 問いの投稿・編集・一覧・ステータス(未調査/解決済み/もやもや)・タグ管理。本サービスの中核「問いを主役にした蓄積」。
> **タグ**: `feature`, `auth-required`(所有者=本人), `stateful`(status)
> **最終更新**: 2026-05-27
> **入力アーティファクト**: `../concept.md`(§1.1 UC1/UC3 / §3.1 SEC / §5 question), `../_shared/db/001_db_SPEC.md`, `../_shared/auth/001_auth_SPEC.md`, `../_shared/ui/001_ui_SPEC.md`, `./README.md`

---

## 1. 詳細 UC（画面別フロー）

### UC1: 貯める（concept §1.1 #1 由来）
- **トリガー**: 一覧画面の CaptureFab「＋ 問いを貯める」
- **前提**: ゲスト(匿名)でも可。未ログインなら裏で匿名ユーザー解決(auth)
- **入力**: title(必須, 1–200) / body(任意) / tags(任意)
- **処理**:
  1. Zod 検証(SEC-002) → 2. ownedRepo.insert(userId, {title, body, tags})(status=unexplored) → 3. **楽観的 UI** で即座に一覧へ反映(失敗時ロールバック + 穏やかなトースト)
- **出力**: 一覧の先頭に新しい問い(status=未調査)
- **例外**: 検証失敗→インライン表示 / 保存失敗→「うまくいきませんでした」+ 再試行

### UC3: スッキリ記録（concept §1.1 #3 由来）
- **トリガー**: 問い詳細/カードの「分かった」or「もやもや」
- **前提**: 本人の問い(所有者強制 SEC-001)
- **入力**: resolution_note(「分かったこと」一言, ≤1000) or もやもやタグ
- **処理**: status を resolved(+resolved_at, resolution_note) or mulling に更新(状態遷移 §6.2)
- **出力**: ステータスチップ更新(解決=蜂蜜色)、「スッキリ!」演出(控えめ)

### UC（一覧・編集・削除）
- **一覧**: status 絞り込み(未調査/解決済み/もやもや/すべて)+ タグ絞り込み、created_at desc、ページング(cursor)。**煽りバッジなし**(未調査が溜まってよい)
- **編集**: title/body/tags/resolution_note の編集(所有者のみ)
- **削除**: 本人の問いを削除(確認ダイアログ、穏やかな ghost-danger)

## 2. 入出力
### 2.1 API
| メソッド | パス | 入力 | 出力 | 認証 |
|---|---|---|---|---|
| GET | `/api/questions` | { status?, tag?, cursor? } | Question[] + nextCursor | 要(本人のみ) |
| POST | `/api/questions` | { title, body?, tags? } | Question | 要 |
| PATCH | `/api/questions/:id` | { title?, body?, tags?, status?, resolution_note? } | Question | 要(所有者) |
| DELETE | `/api/questions/:id` | — | { ok } | 要(所有者) |

### 2.2 画面入力
| フィールド | 型 | 必須 | バリデーション |
|---|---|---|---|
| title | text | ✅ | 1–200 字 |
| body | textarea | ✕ | ≤4000 |
| tags | chips | ✕ | ≤10 件 / 各 ≤30 字 |
| resolution_note | text | ✕(解決時推奨) | ≤1000 |

### 2.3 副作用
- DB: questions(ownedRepo 経由、SEC-001)。
- 外部: なし。
- 楽観的 UI のための client cache 更新。

## 3. データモデル
新規なし。db の `questions`(user_id/title/body/status/tags/resolution_note/created_at/resolved_at)を使用。

## 4. バリデーション + エラーケース
### 4.1 バリデーション（Zod、SEC-002）
| 対象 | ルール | エラー |
|---|---|---|
| title | 必須 1–200 | 「タイトルを入れてください(200 字まで)」 |
| tags | ≤10 / 各 ≤30 | 「タグは 10 個までです」 |
| resolution_note | ≤1000 | 文字数表示 |

### 4.2 エラーケース
| ID | 条件 | 状態 | 表示 |
|---|---|---|---|
| E-01 | 他人の問いを操作 | 404(ownedRepo 0 件) | 「見つかりませんでした」 |
| E-02 | 保存失敗 | 503 | 「うまくいきませんでした」+ 再試行(楽観 UI ロールバック) |
| E-03 | 未認証 | 401 | サインイン誘導(匿名解決で基本回避) |
| E-04 | XSS(本文/要約) | 表示時 sanitize | rehype-sanitize(SEC-002) |

## 5. 機能固有 NFR + 既存機能連携
### 5.1 NFR
| 項目 | 目標 | 根拠 |
|---|---|---|
| 投稿反映 | 楽観的 UI で即時(concept §3) | 取りこぼし防止が価値の核 |
| 一覧 CRUD | < 300ms p95 | db index(user_id, created_at) |
| 出力安全 | Markdown/本文は sanitize(SEC-002) | XSS 防止 |

### 5.2 連携
| 連携先 | 種別 | 内容 |
|---|---|---|
| _shared/db | 参照 | questions ownedRepo |
| _shared/auth | 参照 | userId 解決 / 匿名→連携でのデータ引き継ぎ |
| _shared/ui | 参照 | QuestionCard/Chip/CaptureFab/EmptyState |
| investigate | 提供 | 問いから AI 調査へ遷移(question_id) |
| reflection | 提供 | 集計対象データ |
| export | 提供 | PDF 出力対象データ |

## 6. タグ別追加項目
### 6.1 認可（auth-required）
- 全 API は requireUser → ownedRepo で user_id 強制(SEC-001)。ボディの user_id 不使用。
### 6.2 状態遷移（stateful）
- db SPEC §6.2 に準拠(unexplored ⇄ mulling → resolved、resolved ⇔ resolved_at)。

## 7. スコープ外
- 他ユーザーとの共有/共同編集(concept スコープ外)。
- 画像/添付(テキスト + 任意参考リンクのみ)。
- 全文検索(MVP は status/tag 絞り込みのみ。必要なら revise)。

## 8. 未決事項（論点リスト）

### [論点-Q-001] タグ入力方式（自由入力 vs サジェスト）
- **影響範囲**: 投稿/編集フォーム、reflection のテーマ集計
- **詰めるべき問い**: 自由入力のみか、既存タグのサジェスト/正規化(大小・表記揺れ)を入れるか
- **推奨**: MVP は自由入力 + 既存タグの軽いサジェスト(自分の過去タグから)。正規化は trim + 小文字化程度。理由: reflection のテーマ集計が安定。重い正規化は v2
- **判断期限**: questions 実装時
- **担当**: seiji

### [論点-Q-002] 一覧の既定ソート/フィルタ
- **影響範囲**: 一覧 UX
- **詰めるべき問い**: 既定は「すべて(新しい順)」か「未調査を上」か。煽らない範囲で
- **推奨**: 既定=すべて新しい順。「未調査」は任意フィルタ(急かさない、§4.8.2)。理由: 未調査を上に固定すると“溜まってる圧”になりうる
- **判断期限**: questions 実装時
- **担当**: seiji

## 9. 更新履歴
| 日付 | 変更概要 | 実行者 |
|---|---|---|
| 2026-05-27 | 初版作成(問い CRUD + 状態遷移 + タグ + 楽観的 UI + 所有者強制 SEC-001 + sanitize SEC-002) | /flow:feature |
