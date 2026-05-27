# 依存ライブラリ脆弱性スキャン結果

**スキャン日**: 2026-05-27
**対象**: package-lock.json（npm）
**スキャナ**: `npm audit`（O28、L4 一回監査）
**実行元**: /flow:auto §3.0c 鮮度ゲート（lockfile 大量変更を検知）→ /flow:secure --phase=deps

## 1. サマリ
- スキャン前: Critical 0 / **High 1** / Moderate 9（計 10）
- **対応後: Critical 0 / High 0 / Moderate 9（計 9）**
- High 1 件を**即修正・検証済**（drizzle-orm 上げ）。Moderate 9 は全て dev ツール（本番非露出）→ 記載のみ + Dependabot 監視

## 2. High（PROD・修正済 ✅）

### [DEP-HIGH-1] drizzle-orm — SQL injection via improperly escaped SQL identifiers
- **分類**: PROD（production runtime 依存）
- **検出時バージョン**: 0.36.4 → **修正版 0.45.2 に更新済**（drizzle-kit も 0.28.1 → 0.31.10 に同期）
- **影響**: ユーザー制御の SQL 識別子が不適切にエスケープされる場合の SQL インジェクション。**本 PJ の実使用は低リスク**（ownedRepo は schema 由来の table/column オブジェクトのみ使用、ユーザー文字列を識別子に使わない）だが、PROD High のため即時アップグレード
- **対応**: `npm install drizzle-orm@^0.45.2 drizzle-kit@^0.31.10` 実施 → migration 再生成（変更なし）+ **typecheck ✓ / 122 unit tests GREEN / lint ✓ / vite build ✓**（major bump だが回帰ゼロ、API 互換）
- **status**: **closed**（修正 + 検証完了、本セッションの commit に含む）

## 3. Moderate 9 件（dev ツール・本番非露出、記載のみ）

| パッケージ | 分類 | 概要 | 修正 |
|---|---|---|---|
| vite / vite-node | dev(transitive) | Vite dev server の `.map` Path Traversal | vitest@4(major) |
| esbuild | dev(transitive) | dev server に任意オリジンからリクエスト可（CORS） | drizzle-kit/vitest 更新 |
| vitest / @vitest/mocker / @vitest/coverage-v8 | dev | 上記 vite 依存に起因 | vitest@4(major) |
| @esbuild-kit/core-utils / @esbuild-kit/esm-loader | dev(transitive, drizzle-kit) | esbuild 経由 | drizzle-kit（tsx へ移行済の旧パッケージ） |
| drizzle-kit | dev | esbuild 依存 | 0.31.10 適用済（一部 transitive 残） |

- **リスク評価**: いずれも **ローカル開発サーバ（vite dev / esbuild dev / vitest）固有**の脆弱性。本番は静的 `dist`（vite build 産物）+ Vercel Functions で配信され、vite/vitest/esbuild dev server は**本番に同梱されない**。攻撃面はローカル開発者の dev server のみ（開発者制御下）。
- **対応方針**: **accepted（dev-only, moderate, 期限付き監視）**。完全解消は vitest@4 への major 移行が必要（テスト設定の破壊的変更を伴う）→ 別途 revise で実施可。緊急性なし。
- **継続監視**: `.github/dependabot.yml` 設定済（weekly + security alerts）→ 自動 PR で追従。CI に `npm audit --audit-level=high` 組み込み済（High 以上で気づける）。

## 4. 自動更新メカニズム（設定状況）
- [x] `.github/dependabot.yml`（weekly、minor/patch グループ + security alerts）
- [x] CI に `npm audit --audit-level=high`（High 以上を検知）
- [ ] vitest@4 への major 移行（dev moderate 解消、別 revise で任意実施）

## 5. 次のステップ
- High 解消済。Moderate は dev-only で release ブロッカーではない。
- リリース前の最終 deps スキャンは Release gate 直前に再実行（§3.0c full）。
