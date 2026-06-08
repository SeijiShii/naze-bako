# 依存ライブラリ脆弱性スキャン結果

**スキャン日**: 2026-06-08
**対象**: package-lock.json（2026-05-30 以降 lockfile 変更なし＝新規開示 CVE）
**スキャナ**: npm audit
**トリガ**: /flow:auto §3.0c release-pre 必須監査（secure 半分）

## 1. サマリ
- 総検出: 18 件（critical 2 / high 6 / moderate 10）
- **本番ランタイム依存 (dependencies): critical/high = 0 件**（クリーン）
- critical/high は**すべて devDependencies / ビルドツール**（本番バンドル非同梱）
- 結論: **リリースブロッカーなし**。本番デプロイ可。

## 2. Critical / High 詳細（すべて dev/build-only）

### 2.1 本番ランタイム依存（dependencies）
`@anthropic-ai/sdk`, `@clerk/backend`, `@clerk/clerk-react`, `@neondatabase/serverless`, `clsx`, `drizzle-orm`, `lucide-react`, `openai`, `react`, `stripe`, `tailwind-merge`
→ **critical/high CVE = 0**。本番に出るコードは安全。

### 2.2 devDependencies / build tooling（本番非同梱）
| パッケージ | severity | 区分 | 実エクスポージャ |
|---|---|---|---|
| vitest | critical | devDep（test runner） | UI server 起動時のみ任意ファイル読込。CI/prod で UI 非起動＝実害なし |
| @vitest/coverage-v8 | critical | devDep（coverage） | test 専用、本番非同梱 |
| @vercel/node | high | devDep（型/ローカル dev adapter） | build/dev 専用。本番は Vercel platform ランタイム |
| @vercel/build-utils | high | transitive（build-time） | ビルド時のみ |
| @vercel/python-analysis | high | transitive（build-time、Python 非使用） | 未使用経路 |
| minimatch (ReDoS) | high | transitive（@vercel build glob） | build-time |
| path-to-regexp (ReDoS) | high | transitive（@vercel/node routing） | 本番ルーティングは Vercel edge、関数内未使用に近い |
| undici | high | transitive（@vercel/node dev fetch） | 本番は platform 提供の global fetch。本番 outbound は各 SDK 実装 |

## 3. 対応方針
- **本番リスク = なし**（dev/build-only）→ release を妨げない。
- **tracked follow-up（リリース外）**: vitest 2.x → 4.x（major）+ @vercel toolchain の意図的アップグレードを別途実施。`npm audit fix --force` は `@vercel/node@4.0.0`（5.8.5 からの破壊的/逆行）+ vitest major を入れ 194-test スイート/ビルドを壊すリスクがあるため **release-pre では適用しない**（accepted-risk: dev-only、CVSS は dev tooling、本番エクスポージャ無し）。
- 非破壊の部分 `npm audit fix` は本番 dep を変えないため任意。

## 4. L1 設計レビュー（直近変更分）
2026-05-30 以降の変更（billing webhook raw-body 確保 / service-info 収益メトリクス / iconUrl 露出）について新規攻撃面なし:
- billing webhook raw-body 化 = **署名検証の堅牢化（セキュリティ改善）**。
- 収益メトリクス = 集計値のみ（amount sum、PII 非含、SEC-003 維持）。
- iconUrl = 公開静的アセット URL（秘密/PII 非含、SEC-003 維持）。新入力・新 endpoint なし。
→ L1 新規 finding なし。SEC-001〜004 は accepted-as-requirement のまま維持。

## 5. 継続監視の推奨
- [ ] Dependabot（`.github/dependabot.yml`）で dev tooling の自動 PR 化（major は手動レビュー）
