# D20260527_027 — /flow:tdd questions（連続実装 対象8）

**状態**: 完了
**コマンド**: /flow:tdd（連続実装モード、P3 questions）
**実行日**: 2026-05-27
**対象**: questions（feature, P3, 初 UI feature）
**decision 範囲**: D20260527-141〜145

## 主要決定サマリ
- 問い CRUD: schema(検証 SEC-002、Zod 非依存の軽量バリデータ)+ status(resolved⇔resolved_at 不変条件)+ api(ownedRepo+authCtx で SEC-001 他人404)
- 楽観的 reducer(addOptimistic/confirm/rollback)+ CaptureSheet(インライン検証)+ QuestionList(空状態・煽りなし)
- **Phase 3.5 app shell bootstrap**: vite.config/index.html/main.tsx/App.tsx/index.css(Tailwind)+ build/preview/dev:web スクリプト + CI build ステップ。**vite build 成功(実フロントバンドル)**
- features は schema/client 直 import 不可 → 型は repositories 再エクスポート、test ファイルは guard 除外
- Vercel Functions HTTP 配線 + 実 API/auth/ルーティング結線は統合/release（App は現状 楽観的ローカル state の動くシェル）
- 88 tests GREEN(累計)

## Decisions
- id: D20260527-141
  command: /flow:tdd
  phase: Step0.3
  question: 次対象
  chosen: questions（P3 初 feature）
  chosen_type: auto-recommended
- id: D20260527-142
  command: /flow:tdd
  phase: Phase1
  question: schema/status/api
  chosen: 軽量バリデータ(SEC-002)+ status 不変条件 + ownedRepo+authCtx(SEC-001 他人404)。features 型は repositories 再エクスポート。
  chosen_type: auto-recommended
  context: features の db 直 import 禁止(ガード)を型再エクスポートで解決。test は guard 除外(eslint override)。
  depends_on: [D20260527-116, D20260527-118]
- id: D20260527-143
  command: /flow:tdd
  phase: Phase2
  question: 楽観的 UI + コンポーネント
  chosen: optimistic reducer(純粋)+ CaptureSheet/QuestionList。jsdom テスト。
  chosen_type: auto-recommended
  depends_on: D20260527-142
- id: D20260527-144
  command: /flow:tdd
  phase: Phase3.5
  question: app shell bootstrap
  chosen: vite+index.html+main+App+index.css(Tailwind)+ build/CI。vite build 成功で runnable shell。HTTP 配線は統合/release。
  chosen_type: auto-recommended
  context: spec-review R1 でツール土台は db Phase0、UI shell は本 target。
  depends_on: D20260527-143
- id: D20260527-145
  command: /flow:tdd
  phase: E2E/release 委譲
  question: 実 API/auth/ルーティング + E2E
  chosen: Vercel Functions HTTP + 実 API 結線は統合、E2E(004)は /flow:e2e(P4.5)。data-handoff も questions E2E owner。
  chosen_type: auto-recommended

## 生成・更新ファイル
- src/features/questions/{schema,status,api,optimistic,CaptureSheet,QuestionList}.tsx/ts + tests
- src/db/repositories/{index,questions-types}.ts(型再エクスポート)+ eslint.config.js(test 除外)
- vite.config.ts / index.html / postcss.config.js / src/{main.tsx,App.tsx,index.css} / package.json(build) / CI(build step)
- docs/questions/101 + 102 + INDEX / docs/INDEX / AI_LOG INDEX

## 学習・改善
- なし。features の SEC-001 ガードと「型は repositories 再エクスポート / test は guard 除外」の運用を確立。vite build で runnable shell を検証。
