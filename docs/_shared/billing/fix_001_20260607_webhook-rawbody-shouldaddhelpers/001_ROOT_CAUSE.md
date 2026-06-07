# 根本原因分析: Stripe webhook 生 body 喪失

> **入力**: `./000_調査レポート.md`, `scripts/build-vercel.mjs`, `api/webhooks/stripe.ts`, `src/services/billing/{stripe-provider,webhook}.ts`
> **最終更新**: 2026-06-07

---

## 1. 5 Whys

| # | 問い | 答え |
|---|---|---|
| Why 1 | なぜ署名検証が失敗するか? | `constructEvent(rawBody, sig, secret)` に渡る `rawBody` が Stripe 署名時の生バイト列と一致しない（空）から |
| Why 2 | なぜ rawBody が空か? | `readRawBody`（`for await (req)`）が読む前に Vercel ランチャが body を消費済みだから |
| Why 3 | なぜランチャが body を消費するか? | 関数の `.vc-config.json` が `shouldAddHelpers:true` で、ランチャが `req.body` を作るため body を事前パース/消費するから |
| Why 4 | なぜ `shouldAddHelpers:true` になっているか? | `build-vercel.mjs` の `vcConfig` が**全関数一律で** `shouldAddHelpers:true` を出力し、生 body 必須ルートの分岐（`RAW_BODY_ROUTES`）が無かったから |
| Why 5 | なぜ分岐が無かったか? | **@vercel/node の `export const config = { api: { bodyParser:false } }` で生 body を確保できると誤認していた。しかし custom esbuild Build Output API ビルドではこの宣言は読まれず無効**（誤った安心感）。O51 対策で @vercel/node → custom builder へ移行した際に raw-body 要件が引き継がれなかった = **根本原因** |

## 2. 直接原因
| ファイル | 行 | 問題箇所 |
|---|---|---|
| `scripts/build-vercel.mjs` | 旧 23-24 | `vcConfig` が全関数一律 `shouldAddHelpers:true`（`RAW_BODY_ROUTES` 分岐なし） |
| `api/webhooks/stripe.ts` | 旧 9 | `export const config = { api: { bodyParser:false } }` は custom build では無効（依存しても効かない） |

## 3. 根本原因
@vercel/node（zero-config）から custom Build Output API ビルダー（O51: `@/` alias の `ERR_MODULE_NOT_FOUND` 回避）へ移行した際、**「生 body 必須」というランタイム要件がビルド設定に引き継がれなかった**。`bodyParser:false` 宣言は @vercel/node 専用で custom build では無視されるため、移行後はビルダー側の `shouldAddHelpers` が唯一の制御点になるが、そこに raw-body 分岐が無かった。

## 4. 寄与要因
| 種別 | 内容 |
|---|---|
| テスト不足 | `.vc-config.json` の `shouldAddHelpers` を検証する単体テストが無く、build/test/local が全 green のまま本番のみ壊れる（webhook は外部署名付き POST でしか正常系が走らないため guest/settings スモークでも検知不能） |
| ドキュメント不足/誤認 | `bodyParser:false` が custom build で効く、という誤った前提 |
| 移行漏れ | @vercel/node → custom builder 移行時に raw-body 要件が脱落 |

## 5. 仮説と検証
| 仮説 | 検証方法 | 結果 |
|---|---|---|
| `shouldAddHelpers:true` が原因 | build-vercel が webhook 関数に true を出力していることを確認 | ✅ 確認（修正前）。修正後は false を出力（実 build で検証済み） |
| `readRawBody` 自体は正しい | 複数チャンク/UTF-8 境界跨ぎの単体テスト | ✅ 正しい（読取ロジックは無罪、消費タイミングが問題） |

## 6. 更新履歴
| 日付 | 変更 | 実行者 |
|---|---|---|
| 2026-06-07 | 初版 | /flow:fix |
