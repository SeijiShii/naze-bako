# 依存ライブラリ脆弱性スキャン結果

**スキャン日**: 2026-05-27（15:53 再スキャン = 本番配線で新 6 deps 追加後）
**対象**: package-lock.json（npm、prod 48 / dev 624 / total 672）
**スキャナ**: `npm audit`（O28、L4 一回監査）
**実行元**: /flow:auto §3.0c 鮮度ゲート（本番配線で lockfile に 6 新 prod deps 追加を検知）→ /flow:secure --phase=deps

## 1. サマリ（本番配線後・最新）
- **全ツリー**: Critical 0 / **High 6** / Moderate 12（計 18）
- **`npm audit --omit=dev`（本番 runtime のみ）: Critical 0 / High 0 / Moderate 0 = 0 件 ✅**
- **= 18 件すべて dev 依存。本番に出荷される成果物（client bundle + Vercel Functions）に脆弱性はゼロ**
- 新 6 prod deps（openai/@anthropic-ai/sdk/@clerk/backend/@clerk/clerk-react/stripe/@vercel/node）の **runtime 依存 CVE = 0**
- High 6 件は **すべて `@vercel/node`（devDependency）の build/dev ツール経由の transitive**。出荷物に非同梱 → **release ブロッカーではない**

## 2. 新規追加した本番 deps（本番配線、CVE 0 ✅）

| パッケージ | バージョン | 用途 | CVE |
|---|---|---|---|
| openai | 6.39.0 | AI 調査（gpt-4o-mini、第一候補） | 0 |
| @anthropic-ai/sdk | 0.99.0 | AI 調査（Claude、代替） | 0 |
| @clerk/backend | 3.4.13 | サーバ側 Clerk JWT 検証 | 0 |
| @clerk/clerk-react | 5.61.7 | フロント認証 UI | 0 |
| stripe | 22.1.1 | 決済（checkout + webhook 署名） | 0 |
| @vercel/node | 5.8.5 | **型のみ（`import type`、devDep）** + ローカル dev runtime | transitive High（§3） |

> `@vercel/node` は **devDependencies** に配置。`api/[...path].ts` は `import type { VercelRequest, VercelResponse }` で**型のみ参照（コンパイル時に消去）**。本番では Vercel プラットフォームが自身の runtime を提供するため、`@vercel/node` とその依存は**デプロイされる関数に同梱されない**。

## 3. High 6 件（dev-only・本番非露出、記載のみ）

すべて `@vercel/node`（dev/build ツール）の transitive。脆弱性は **Vercel のビルドパイプライン**で実行され、出荷物（serverless runtime / client bundle）には載らない。

| パッケージ | 範囲 | 概要 | チェーン |
|---|---|---|---|
| undici | <=6.23.0 | 乱数の不十分なランダム性 / 無制限 decompression | → @vercel/node |
| path-to-regexp | 4.0.0–6.2.2 | バックトラッキング正規表現（ReDoS） | → @vercel/node |
| minimatch | 10.0.0–10.2.2 | ワイルドカード反復による ReDoS | → @vercel/python-analysis → @vercel/build-utils |
| @vercel/python-analysis | * | （上記 minimatch を内包） | → @vercel/build-utils |
| @vercel/build-utils | >=13.3.1 | （上記を内包） | → @vercel/node |
| @vercel/node | >=2.1.1-canary.0 | （上記を内包する build ツール） | top（devDep） |

- **リスク評価**: 出荷物に非同梱 = **本番 runtime の攻撃面ゼロ**。実行されるのは Vercel ビルド環境（Vercel 管理下）+ ローカル dev のみ。実効 severity は Low 相当。
- **対応方針**: **accepted（dev-only, 上流追従で監視）**。解消は `@vercel/node` 上流が transitive deps を更新する必要があり、当方で override 強制すると **release 直前にビルド不安定化のリスク**。dev-only かつ非出荷のため緊急性なし。
- **CI への影響なし**: `ci.yml` の audit ゲートは `npm audit --audit-level=high || true`（**非ブロッキング・情報提供のみ**）。dev-only High で CI は落ちない。

## 4. Moderate 12 件（dev ツール・本番非露出、記載のみ）
- 内訳: 前回 9 件（vite/vite-node/esbuild/vitest 系）+ 本番配線の `@vercel/*` build ツール経由 transitive 3 件増。
- いずれも **ローカル dev サーバ / ビルドツール固有**。本番は静的 `dist` + Vercel Functions で配信、dev ツールは非同梱。
- **対応方針**: accepted（dev-only）。dependabot 監視で上流追従。

## 5. 既存 High（前回・PROD・修正済 ✅、履歴保全）
### [DEP-HIGH-1] drizzle-orm — SQL injection via improperly escaped SQL identifiers
- **検出時 0.36.4 → 修正版 0.45.2 に更新済**（drizzle-kit も 0.31.10 に同期）。typecheck ✓ / 122 unit GREEN / build ✓。
- **status**: **closed**（前回 D033 セッションで修正・検証完了）。

## 6. 自動更新メカニズム（設定状況）
- [x] `.github/dependabot.yml`（weekly、minor/patch グループ + security alerts）
- [x] CI `ci.yml` に `npm audit --audit-level=high || true`（**非ブロッキング**・High 以上を可視化）
- [ ] vitest@4 への major 移行（dev moderate 解消、別 revise で任意実施）

## 7. 次のステップ
- **本番 runtime deps は CVE 0 = リリース工程（P4.7）の deps ブロッカーなし**。
- dev-only High/Moderate は dependabot で上流追従（`@vercel/node` の transitive 更新を待つ）。緊急対応不要。
- リリース後 light scope で再スキャン（デプロイ反映後の整合性確認）。
