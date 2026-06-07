# リグレッションテスト計画: Stripe webhook raw-body

> **入力**: `./001_ROOT_CAUSE.md`, `./002_FIX_PLAN.md`
> **最終更新**: 2026-06-07
> **状態**: 実装完了（7 tests GREEN）

---

## 1. 再発防止テストケース

### 1.1 直接原因を捉えるテスト（`src/services/billing/vercel-fn-config.test.ts`）
| ID | 対象 | 期待（修正前: 失敗 / 修正後: 成功） |
|---|---|---|
| RC-1 | `RAW_BODY_ROUTES.has('api/webhooks/stripe')` | `true`（生 body 必須ルート登録） |
| RC-2 | `vcConfigObject('api/webhooks/stripe').shouldAddHelpers` | `false`（旧: true で失敗 → 直接原因を捕捉） |
| RC-3 | `vcConfigObject('api/catchall').shouldAddHelpers` | `true`（通常関数は helpers 維持＝過剰修正でないこと） |
| RC-4 | 共通フィールド runtime/handler/launcherType | 維持 |

> RC-2 が本バグの直接原因を捉える主テスト。`build-vercel.mjs` を一律 `true` に巻き戻すと RC-2 が即 RED。

### 1.2 生 body 読取テスト（`src/services/billing/webhook-rawbody.test.ts`）
| ID | 対象 | 期待 |
|---|---|---|
| RB-1 | 複数チャンク連結 | `'{"a":1}'`（分割受信を正しく連結） |
| RB-2 | UTF-8 マルチバイト境界跨ぎ | `'日本語テスト'`（1 バイトでもズレると署名検証が落ちるため固定） |
| RB-3 | 空 body | `''` |

## 2. 類似境界条件テスト
- RB-2（マルチバイト境界）が「チャンク分割で署名対象バイト列が壊れる」類似ケースを代表してカバー。
- 他の raw-body 必須ルートを将来追加する場合は `RAW_BODY_ROUTES` に足すだけで RC 系がガードになる。

## 3. 既存テスト維持確認
| ID | 既存テスト | 維持理由 |
|---|---|---|
| EX-1 | `billing.test.ts`（冪等/超過売りなし） | webhook ロジック（`handleWebhook`）は不変、回帰なし |
| EX-2 | 全 28 ファイル 185 tests | GREEN 維持を確認済み |

## 4. E2E シナリオ追加
本修正は build 設定 + 生 body 経路のため単体で十分。実署名付き POST の正常系は **デプロイ後スモーク（flow §3.4 #3.6）** で担保: Dashboard テストイベントで EP 200 / 実課金 1 回後に `credits` or `pdf_purchases` に行追加 / 登録 URL = `https://naze-bako.givers.work/api/webhooks/stripe` 一致。

## 5. Mock 方針
| 対象 | 固定値 | 理由 |
|---|---|---|
| req stream | async generator（Buffer chunks） | 生 stream の分割/境界を決定論的に再現 |

## 6. カバレッジ目標
- 修正コード行（`vercel-fn-config.mjs` / `readRawBody`）: 100%（テスト 7 件でカバー）。

## 7. 更新履歴
| 日付 | 変更 | 実行者 |
|---|---|---|
| 2026-06-07 | 初版 + 実装完了 | /flow:fix |
