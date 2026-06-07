# service-info 変更計画書（ServiceHUB 収益メトリクス追加）

> **入力**: `./001_REVISE_SPEC.md`, 実装コード
> **最終更新**: 2026-06-07 / **状態**: 実装完了（189 tests GREEN）

---

## 1. 既存ファイル変更一覧
| ファイル | 変更内容 | リスク |
|---|---|---|
| `src/db/schema.ts` | `credits` / `pdf_purchases` に `amountYen` 列追加 | 低（DEFAULT 0 NOT NULL、既存行なし） |
| `src/db/repositories/credits.ts` | `grant(...)` に `amountYen` 引数追加（既定 0） | 低（後方互換、既定値あり） |
| `src/services/billing/webhook.ts` | `handleWebhook` で `event.amount` を保存（credit/pdf 両方） | 低 |
| `src/services/service-info/collect.ts` | `sumAmountYen` 追加 + revenue/件数 3 メトリクス追加 | 低 |

## 2. 新規ファイル一覧
| ファイル | 責務 |
|---|---|
| `src/db/migrations/0003_amused_shadowcat.sql` | `amount_yen` 列追加マイグレーション |
| `src/services/service-info/revenue-metric.test.ts` | 収益メトリクス回帰テスト（4 件） |

## 3. 削除ファイル一覧
なし。

## 4. マイグレーション要否
- DB スキーマ変更: ✅（0003、詳細は 005_REVISE_MIGRATION.md）
- 既存データ変換: ❌（既存課金行ゼロ＝Stripe 未活性、backfill 不要）

## 5. 実装 Phase 分割
- Phase 1（RED→GREEN）: revenue-metric テスト → schema/repo/webhook/collect 実装 → migration 生成。完了。

## 6. 依存関係順序
schema 列追加 → migration 生成 → webhook 保存 → collect 集計 → テスト。

## 7. ロールアウト計画
①webhook 修正と同一デプロイで本番反映。migration は deploy 時 or `db:migrate` で適用（既存行ゼロのため安全）。

## 8. リスク・注意点
- **consumer 未実装で「出しているのに HUB に映らない」状態**（CF-20260607-002）→ ③ service-hub 起票で追跡（本 revise の non-goal だが必須 follow-up）。

## 9. 完了の定義 (DoD)
- [x] 収益メトリクス 3 種が metrics[] に出る
- [x] 二重 webhook で収益が二重計上されない
- [x] 189 tests GREEN / typecheck OK
- [ ] migration 本番適用（デプロイ時）
- [ ] ③ service-hub 追従起票（CF-20260607-002）

## 10. 更新履歴
| 日付 | 変更概要 | 実行者 |
|---|---|---|
| 2026-06-07 | 初版 + 実装完了 | /flow:revise |
