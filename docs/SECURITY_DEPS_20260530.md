<!-- auto-generated-start -->
# 依存ライブラリ脆弱性スキャン結果（release-pre 再スキャン）

**スキャン日**: 2026-05-30 12:11 (+09:00)
**対象**: package-lock.json（npm、prod 48 / dev 624 / total 672）
**スキャナ**: `npm audit` / `npm audit --omit=dev`
**実行元**: /flow:auto §3.0c **release-pre 必須監査**（CF-20260528-009）— full audit clean に続く secure。P4.7 Release gate 評価前の最終 deps 確認
**前回 deps スキャン**: SECURITY_DEPS_20260527.md（2026-05-27 15:53）

## 1. サマリ

- **全ツリー**: Critical 0 / **High 6** / Moderate 12（計 18）— 2026-05-27 と**完全一致**
- **`npm audit --omit=dev`（本番 runtime のみ）: Critical 0 / High 0 / Moderate 0 = 0 件 ✅**
- **lockfile は前回 secure 以降 変更なし**（`git log package-lock.json --since=2026-05-27` = 空）→ post-launch 改修波（account-linking 等）は**新規 prod 依存を追加していない**（既存 drizzle/clerk/stripe/anthropic 等で実装）
- §8 SEC 登録: 0 件（新規 CVE なし、open Critical/High SEC dispatch なし）

## 2. 本番出荷物の脆弱性 = ゼロ（変わらず）

`npm audit --omit=dev` = 0 件。client bundle + Vercel Functions に同梱される runtime 依存に CVE はない。account-linking の新 endpoint `POST /api/auth/link` も既存 `@clerk/backend`（prod、CVE 0）で実装され新規 prod 依存を増やしていない。

## 3. High 6 件（dev-only・本番非露出、accepted 継続）

すべて `@vercel/node`（devDependency、build/dev ツール）の transitive。2026-05-27 と同一エントリ:

| パッケージ | 経路 | 出荷 | severity |
|---|---|---|---|
| @vercel/build-utils | @vercel/node transitive | 非同梱 | High（dev） |
| @vercel/node | devDep（型のみ参照 `import type`） | 非同梱 | High（dev） |
| @vercel/python-analysis | @vercel/node transitive | 非同梱 | High（dev） |
| minimatch (ReDoS) | @vercel/python-analysis transitive | 非同梱 | High（dev） |
| path-to-regexp (backtracking) | @vercel/node transitive | 非同梱 | High（dev） |
| undici (insufficient randomness / decompression) | @vercel/node transitive | 非同梱 | High（dev） |

- **リスク評価**: 出荷物に非同梱 = 本番 runtime 攻撃面ゼロ。実行は Vercel ビルド環境（Vercel 管理下）+ ローカル dev のみ。実効 severity Low 相当。
- **対応方針**: **accepted 継続（dev-only, 上流追従で監視）**。fix は `@vercel/node` v4 への semver-major bump が必要で、release 直前のビルド不安定化リスクを上回る緊急性なし。`api/[...path].ts` は `import type { VercelRequest, VercelResponse }` の型のみ参照（コンパイル時消去）。
- **CI 影響なし**: `ci.yml` の audit ゲートは `npm audit --audit-level=high || true`（非ブロッキング）。

## 4. Moderate 12 件（dev ツール・本番非露出、記載のみ）

vite/vite-node/esbuild/vitest 系 + @vercel/* build ツール transitive。すべて dev-only、出荷物非同梱。accepted 継続。

## 5. L1 設計再評価（新 endpoint）

post-launch 改修波で追加された `POST /api/auth/link`（account-linking、O22/SEC-001）の設計を再評価:

- **SEC-001 所有者分離**: 匿名 userId は `ctx.userId` のみ採用、リクエストボディの `user_id` 等は不信頼（spec-review R6）。連携先 Clerk subject は検証済セッション（`linkVerify`）由来。`linkVerify` 未設定/無効セッションは **401**。✅
- **R5 unique 衝突**: 既存アカウント衝突は `linkAnonymousToAccount` 内で案A no-op に解決（unique 違反回避）。✅
- 新規 SEC finding なし。SEC-001 NFR（§3.1）に整合。

## 6. release-pre secure 判定

✅ **PASS** — 本番出荷物 CVE 0 / 新 endpoint SEC-001 準拠 / open Critical/High SEC dispatch 0。full audit（AUDIT_20260530_1209）と合わせ release-pre 必須監査を充足。P4.7 Release gate へ進行可。
<!-- auto-generated-end -->
