# 依存ライブラリ脆弱性スキャン結果 (release-pre 必須監査)

**スキャン日**: 2026-06-18
**対象**: package-lock.json (lockfile 最終変更 2026-05-27 c10f93e、本スキャン以降の deps 変更なし)
**スキャナ**: npm audit / npm audit --omit=dev
**トリガ**: §3.0c release-pre 必須監査 (auto P4.7 直前)、5回目デプロイ前

## 1. サマリ
- **本番出荷物 (production runtime) CVE: 0 件** (`npm audit --omit=dev` = critical 0 / high 0 / moderate 0 / total 0)
- 全体 (dev/build tooling 含む): total 21 (critical 2 / high 8 / moderate 11)
- **対応必須 (本番ブロッカー): 0 件**
- §8 登録: 0 件 (dev-only は非ブロッカー、tracked follow-up)

## 2. 判定: 本番ブロッカー 0 (全 CVE が dev/build tooling 限定)

`npm audit --omit=dev` で **production runtime 依存の CVE = 0** を確認。検出された全 21 件は以下の dev/build toolchain に限定:

| パッケージ | severity | 分類 | 本番出荷 |
|---|---|---|---|
| vitest / @vitest/coverage-v8 | critical | テストランナー (devDependency) | ✗ 出荷せず |
| @vercel/node / build-utils / python-analysis | high | デプロイ toolchain (build 時のみ) | ✗ ランタイム外 |
| vite | high | dev server / bundler (build tool) | ✗ ランタイム外 |
| undici / form-data / minimatch / path-to-regexp | high | 上記 @vercel toolchain の推移的依存 | ✗ ランタイム外 |

→ 本番にバンドルされる runtime 依存には CVE が無い。dev-only CVE は実行時攻撃面に露出しないため**リリースブロッカーではない**。

## 3. 対応方針 (tracked follow-up、リリース外)
- vitest 4.x major / @vercel toolchain は **major upgrade が破壊的** (テスト/ビルド毀損リスク)。`npm audit fix --force` は使わず、リリース外で意図的にアップグレード。
- lockfile が 2026-05-27 以降不変 = SECURITY_DEPS_20260608 と同一状態の再確認。新規 CVE の混入なし。

## 4. 継続監視
- [x] 本番出荷物 CVE 0 を release-pre ごとに `--omit=dev` で確認 (本スキャン)
- [ ] Dependabot (O37、設定済) が dev-only major upgrade の PR を継続提示

## 5. release-pre 判定
**production runtime CVE 0 + dev-only 非ブロッカー → secure release-pre パス。** auto P4.7 Release gate へ進行可。
