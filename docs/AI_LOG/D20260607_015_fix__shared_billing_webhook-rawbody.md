# AI_LOG — /flow:fix _shared/billing webhook-rawbody-shouldaddhelpers

**実行日時**: 2026-06-07 (JST)
**コマンド**: /flow:fix
**対象**: _shared/billing / webhook-rawbody-shouldaddhelpers
**severity**: medium（naze-bako は Stripe 未活性で潜在。活性化で high 相当）
**実行者**: seiji + Claude
**状態**: 完了（実装 GREEN、build-output 検証済み、未デプロイ）

## 主要決定サマリ
| decision | 内容 | type |
|---|---|---|
| D20260607-001 | severity=medium（潜在、実損なし。bousai は high の実インシデント） | auto-recommended |
| D20260607-002 | 再現可（config + readRawBody を単体テストで再現） | auto-recommended |
| D20260607-003 | 根本原因=@vercel/node→custom builder 移行時に raw-body 要件脱落。`bodyParser:false` は custom build で無効、`shouldAddHelpers` が唯一の制御点 | auto-recommended |
| D20260607-004 | 修正=`RAW_BODY_ROUTES`+per-route `shouldAddHelpers:false`、stripe.ts 生 res 化、設定を共有モジュールに切出しテスト可能化 | auto-recommended |
| D20260607-005 | Postmortem skip（naze-bako に実インシデントなし。bousai 側が canonical 記録） | auto-recommended |

## 依存関係
- depends_on: flow `CF-20260607-001`（release.md §3.1c #7 / §3.4 #3.6）= bousai-bag-checker fix C20260607-001 の水平展開
- 関連: _shared/billing feature（101_billing_IMPL_REPORT）

## 生成・更新アーティファクト
- docs/_shared/billing/fix_001_20260607_webhook-rawbody-shouldaddhelpers/{README,INDEX,000,001,002,003}.md
- scripts/vercel-fn-config.mjs (+ .d.mts) / build-vercel.mjs（per-route 化）
- api/webhooks/stripe.ts（生 res 化、readRawBody export）
- src/services/billing/{vercel-fn-config,webhook-rawbody}.test.ts

## 検証
- 185 tests GREEN（28 files）/ tsc --noEmit exit 0
- 実 build: stripe.func/.vc-config.json = `shouldAddHelpers:false`、catchall = `true`、bundle に生 res

## 学習・改善
- raw-body 必須関数は build 設定（shouldAddHelpers）が SoT。`bodyParser:false` 宣言は custom esbuild build では無効＝当てにしない（flow CF-20260607-001 を naze-bako で再確認）。

## Decisions
（上記サマリ参照。本 fix は根本原因既知の水平展開のため全 auto-recommended、人間判断分岐なし）
