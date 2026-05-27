# 実装レポート: questions

## 実装日時
2026-05-27 13:30 (JST) / モード: feature (連続実装 対象8, 初 UI feature)

## 変更一覧
### Phase1: schema/status/api
- `schema.ts`: 軽量バリデータ(title 1-200/tags≤10・各≤30/body≤4000、SEC-002、ValidationError 400)
- `status.ts`: toResolved/toMulling/toUnexplored + isStatusConsistent(resolved⇔resolved_at 不変条件)
- `api.ts`: create/list/update/delete(questionsRepo + authCtx、SEC-001 他人 404=NotFoundError)
### Phase2: 楽観的 UI + コンポーネント
- `optimistic.ts`: addOptimistic/confirm/rollback(純粋 reducer)
- `CaptureSheet.tsx`: 投稿フォーム(インライン検証、alert)/ `QuestionList.tsx`: 一覧(空状態・煽りなし)
### Phase3.5: app shell bootstrap (O35/O36/O37)
- vite.config.ts / index.html / postcss.config.js / src/{main.tsx, App.tsx, index.css(Tailwind+tokens)}
- package.json: build/preview/dev:web スクリプト / CI に build ステップ追加
- **vite build 成功**(51 modules、CSS 11.7kB、JS 172kB) = runnable frontend shell
- features 型は @/db/repositories 再エクスポート(schema 直 import はガードで禁止)、test ファイルは guard 除外(eslint override)

## 実装計画からの差分
| 項目 | 内容 |
|---|---|
| 設計判断 | Zod 依存を避け軽量自前バリデータ(MVP 依存最小)。features の db アクセスは型再エクスポート + ownedRepo 経由 |
| 省略(委譲) | Vercel Functions HTTP handler + 実 API/auth/ルーティング結線は統合/release(App は楽観的ローカル state の動くシェル)。E2E(004)は /flow:e2e(P4.5)、data-handoff も questions E2E owner |
| 想定外 | features test が schema seed で SEC-001 ガードに触れた → test ファイルを guard 除外(production feature には依然有効) |

## PR Description
### タイトル
questions: 問い CRUD + 状態遷移 + 楽観 UI + app shell bootstrap
### 概要
コア機能。所有者強制(SEC-001)・入力検証(SEC-002)・状態遷移不変条件・楽観的 UI。最初の UI feature として runnable な Vite app shell を bootstrap。
### テスト
- 15 件 GREEN(api 8 + 楽観/UI 7)。typecheck ✓ / lint ✓ / vite build ✓
