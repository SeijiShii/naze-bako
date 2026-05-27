# questions 実装計画書

> **入力**: `./001_questions_SPEC.md`, `../_shared/{db,auth,ui}/001_*`, `../concept.md` §1.4
> **最終更新**: 2026-05-27

---

## 1. 実装対象ファイル一覧（src/features/questions/）

| ファイル | 責務 | 依存 | LOC 見積 |
|---|---|---|---|
| `schema.ts` | Zod スキーマ(create/update、SEC-002) | zod | ~50 |
| `api.ts`(or api/questions/*.ts) | GET/POST/PATCH/DELETE(requireUser + ownedRepo) | auth, db | ~120 |
| `use-questions.ts` | 一覧取得 + 楽観的 mutation(投稿/更新/削除) | api client | ~110 |
| `QuestionList.tsx` | 一覧 + フィルタ(status/tag)+ ページング | ui(QuestionCard) | ~90 |
| `CaptureSheet.tsx` | 投稿シート(CaptureFab から) | ui | ~70 |
| `QuestionDetail.tsx` | 詳細 + 状態遷移(分かった/もやもや)+ 編集/削除 | ui | ~110 |
| `status.ts` | 状態遷移ヘルパ(resolved_at 不変条件) | — | ~30 |

## 2. 実装 Phase 分割

### Phase 1 (RED→GREEN→IMPROVE): API + Zod + 所有者強制
- 対象: `schema.ts` + `api.ts` + `status.ts`
- テスト: Zod 検証 / ownedRepo で他人 404(SEC-001) / status 遷移と resolved_at 不変条件
- ゴール: CRUD API が所有者強制 + 検証付きで green

### Phase 2: 一覧 + 楽観的 UI
- 対象: `use-questions.ts` + `QuestionList.tsx` + `CaptureSheet.tsx`
- テスト: 楽観追加 → 失敗ロールバック / フィルタ(status/tag) / ページング / 出力 sanitize(SEC-002)
- ゴール: 投稿が即時反映、煽りなし一覧

### Phase 3: 詳細 + 状態遷移 + 編集/削除
- 対象: `QuestionDetail.tsx`
- テスト: 分かった→resolved(+note) / もやもや→mulling / 編集 / 削除確認
- ゴール: 問いのライフサイクル UI 完成

### Phase 3.5: UI app shell bootstrap（最初の UI feature のため、O35/O36/O37）
<!-- spec-review R1: ツール雛形(package.json/tsconfig/vite/vercel/CI/dev.sh)は db Phase 0 に前倒し済。本 Phase は UI/app 層の配線に限定 -->
- 既決事項の execute(concept §4.3 approved)。auto-pick で完遂。**プロジェクトツール雛形は db Phase 0 で起動済**のため、本 Phase は **UI/app 層**に限定:
  - [ ] React ルーティング + AppShell 配線(_shared/ui、FeedbackWidget/CaptureFab 常設)
  - [ ] Vercel Functions の auth middleware 配線(requireUser を全 `/api/*` に)
  - [ ] `.env.example` に UI 系(VITE_CLERK_*)追記(db Phase 0 のスケルトンへ追補)
  - [ ] CI に E2E sandbox(Playwright)ジョブ追加(db Phase 0 の ci.yml へ追補)+ dependabot.yml + PR テンプレ
  - [ ] `scripts/dev.sh` に Vite + vercel dev を追補(db Phase 0 の Neon 部分へ追加)
> 注: ツール土台は db Phase 0、UI app shell は本 Phase(最初の UI feature)で 1 回。以降の feature は雛形を再利用。

## 3. 依存関係順序
```mermaid
graph TD
  Z[schema] --> A[api]
  S[status] --> A
  A --> H[use-questions]
  H --> L[QuestionList]
  H --> C[CaptureSheet]
  H --> D[QuestionDetail]
```

## 4. 既存ファイルへの影響
| ファイル | 変更 | リスク |
|---|---|---|
| app root | ルート + AppShell 配線(bootstrap) | 中(初回基盤) |

## 5. 横断フォルダへの追加・変更
| 横断 | 内容 |
|---|---|
| _shared/db | questions ownedRepo 利用 |
| _shared/auth | requireUser / 匿名→連携 |
| _shared/ui | QuestionCard 等を実体化(初回 UI で詰める箇所があれば design SoT に反映) |

## 6. リスク・注意点
- **SEC-001**: 全 API で ownedRepo 経由(直接 db 禁止、eslint ガード)。
- **SEC-002**: 入力 Zod + 出力 sanitize(本文/要約の Markdown 表示)。
- **楽観的 UI**: 失敗時ロールバック + 穏やかなトースト(二重投稿防止)。
- **bootstrap は初回 UI feature の責務**: questions が最初の画面のため雛形を起こす。

## 7. 完了の定義（DoD）
- [ ] 全 Phase / カバレッジ 行80 分岐70
- [ ] SEC-001 他人 404 + SEC-002 検証/sanitize green
- [ ] 楽観的 UI のロールバック green
- [ ] bootstrap: `bash scripts/dev.sh` で起動 + smoke green / PR で CI green
- [ ] E2E(004)green(投稿→一覧→状態遷移 + **データ引き継ぎ journey**)
- [ ] 画面実装後に /flow:design --review-only(視覚レビュー)
- [ ] /flow:spec-review 通過

## 8. 更新履歴
| 日付 | 変更概要 | 実行者 |
|---|---|---|
| 2026-05-27 | 初版作成 | /flow:feature |
