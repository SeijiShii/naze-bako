# billing 変更計画書（課金 UX 整理）

> **入力**: `./001_REVISE_SPEC.md`, Step 2 で読んだ実装
> **最終更新**: 2026-05-29

---

## 1. 既存ファイル変更一覧
| ファイル | 変更内容 | リスク |
|---|---|---|
| `src/services/billing/prices.ts` | `PRICES.DONATION` 削除 / `PurchaseKind` を `'ai_credit'\|'pdf'` に | 低 |
| `src/services/billing/payment-provider.ts` | `LABEL.donation` 削除 / userId 任意コメント整理 | 低 |
| `src/services/billing/checkout.ts` | donation 分岐削除 | 低 |
| `src/services/billing/webhook.ts` | donation kind 処理削除 | 低 |
| `src/services/billing/stripe-provider.ts` | `LABEL.donation` 削除 | 低 |
| `src/server/route-api.ts` | `PurchaseKind` から donation 除去 / checkout の donation 分岐削除 / **GET /api/quota 追加** | 中 |
| `src/db/schema.ts` | `donations` table + `Donation` 型 + export 削除 | 中 |
| `src/db/repositories/index.ts` | donations コメント/参照整理 | 低 |
| `src/App.tsx` | 「応援する」ボタン削除 / 残数表示の配線（GET /api/quota → 表示） | 中 |
| `src/lib/messages.ts` | `billing.donateOffer` 削除 / 残数表示コピー追加（`billing.remaining` 等） | 低 |
| `src/features/legal/gate.ts` | donation 参照あれば整理 | 低 |
| `docs/concept.md` §1 | 投げ銭記述削除（reconcile） | 低 |
| `src/dev-api/server.ts` | (必要なら) /api/quota は routeApi 共有のため自動対応。確認のみ | 低 |

## 2. 新規ファイル一覧
| ファイル | 責務 | LOC 見積 |
|---|---|---|
| `src/features/investigate/QuotaBadge.tsx`（or App 内インライン） | 残数表示 UI（残り 無料 X / 追加 Y） | ~40 |
| `src/db/migrations/0001_drop_donations.sql` | donations DROP（drizzle-kit generate で生成） | ~3 |

## 3. 削除ファイル一覧
| ファイル | 削除理由 | 代替 |
|---|---|---|
| （ファイル単位削除なし。donations repo は index.ts 内参照削除のみ） | — | — |

## 4. マイグレーション要否
- DB スキーマ変更: ✅（donations DROP、005 参照）
- 既存データ変換: ❌（donations 空）
- 設定ファイル変更: ❌

## 5. 実装 Phase 分割
### Phase 1: 残数表示（追加・後方互換）
- GET /api/quota（route-api）+ getQuota 配線 + unit
- フロント QuotaBadge + App 配線
### Phase 2: 応援削除
- prices/payment-provider/checkout/webhook/stripe-provider/route-api から donation 除去
- schema donations 削除 + migration generate
- App 応援ボタン削除 + messages 整理 + concept reconcile
- 影響テスト修正/削除

## 6. 依存関係順序
quota 追加（独立）→ donation 削除（型 → 各 billing → schema/migration → UI/concept）

## 7. ロールアウト計画
| ステップ | 内容 | 検証 |
|---|---|---|
| 1 | unit/typecheck/build green | npm test |
| 2 | migration 適用（空 DROP） | `\d donations` 消失 |
| 3 | prebuilt deploy | /api/quota 200 + 応援ボタン消失 |

## 8. リスク・注意点
- donations DROP は本番空のため安全。万一データがあれば事前バックアップ（005 §6）。
- /api/quota は guest セッションで自分の枠（lifetime）を返すこと。

## 9. 完了の定義 (DoD)
- [ ] 残数表示が本番で出る（guest で残り回数表示）
- [ ] 応援ボタン・経路が全て消えている
- [ ] donations DROP 済 + schema↔DB 整合
- [ ] unit/E2E green（donation テスト削除・残数テスト追加）
- [ ] concept §1 reconcile

## 10. 更新履歴
| 日付 | 変更概要 | 実行者 |
|---|---|---|
| 2026-05-29 | 初版作成 | /flow:revise |
