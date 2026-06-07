# service-info 変更仕様書（ServiceHUB 収益メトリクス追加）

> **改修種別**: 拡張（contract に metric キー追加）
> **issue / slug**: servicehub-revenue-metric
> **基準 SPEC**: `../001_service-info_SPEC.md`
> **最終更新**: 2026-06-07
> **タグ**: cross-cutting / analytics

---

## 1. 変更概要
service-info の `metrics[]` に**課金/収益指標**を追加し、ServiceHUB が naze-bako の収益を把握できるようにする。naze-bako は課金（`credits`/`pdf_purchases`）があるのに収益メトリクスを 1 つも申告しておらず、Stripe で売上が出ても HUB に映らなかった（perspectives O48 / bousai `tip_total_yen` 相当の欠落）。

## 2. 変更前 vs 変更後

### 2.1 入出力変更（service-info `metrics[]`）
| 対象 | 変更前 | 変更後 | 互換性 |
|---|---|---|---|
| metrics[] | mau / users_total / users_verified / questions_total / investigations_24h / errors_24h / uptime_sec | 左記 + **revenue_total_yen(jpy)** / **revenue_count(count)**（flow 契約 canonical = service-hub `KnownMetricKey`） | 後方互換（キー追加のみ。既存キー不変） |

### 2.2 データモデル変更
| エンティティ | 変更内容 | マイグレーション要否 |
|---|---|---|
| `credits` | `amount_yen integer NOT NULL DEFAULT 0` 追加 | 要（0003） |
| `pdf_purchases` | `amount_yen integer NOT NULL DEFAULT 0` 追加 | 要（0003） |

> bousai は `donations.amount` を sum する方式。naze-bako も「購入時に実額を保存して sum」で揃える（固定価格依存を避け将来の価格変更にも正確、seiji 採用）。

## 3. 影響範囲
| 対象 | 影響度 | 説明 |
|---|---|---|
| _shared/service-info | 高 | collect に集計追加（直接対象） |
| _shared/billing | 中 | schema 2 列 + webhook で実額保存 |
| **service-hub（別 repo）** | 高 | **新 metric キーは consumer 側の型拡張 + 表示実装が別途必要（CF-20260607-002）。本 revise では起票のみ（③）** |

## 4. 後方互換性
- **互換維持**: ✅（metrics[] はキー追加のみ。HUB は既知キーを選択描画する設計なら新キーは無害に無視。表示には ③ の consumer 実装が必要）。
- schema: `DEFAULT 0 NOT NULL` 追加のみ（既存行ゼロ＝Stripe 未活性のため backfill 不要）。

## 5. ロールバック方針
- コード revert で戻せる: ✅。
- DB: 列追加のみ。revert する場合 `DROP COLUMN amount_yen`（データ無しのため無害）。

## 6. リリース戦略
- 方式: 通常リリース（①の webhook 修正と同一デプロイに同梱可）。

## 7. 詳細仕様（新仕様）
### 7.1 metrics 定義
- `revenue_total_yen`: `sum(credits.amount_yen) + sum(pdf_purchases.amount_yen)`、unit `jpy`。
- `revenue_count`: `count(credits) + count(pdf_purchases)`（全有料購入件数）、unit `count`。
- **キー名は flow 契約 SoT（service-hub `KnownMetricKey`）の canonical に準拠**: `revenue_total_yen` / `revenue_count`（bousai の旧 `tip_*` は HUB adapter で本キーへ alias 正規化）。naze-bako 独自の granular キー（credit/pdf 別件数）は HUB 非描画のため出さない。
- 課金パス: ① AI 追加回数買い切り（`ai_credit` / `credits`、10 回 ¥100、主要）+ ② PDF 書き出し（`pdf` / `pdf_purchases`、¥100）。revenue は両方を合算。
- PII 非含（集計値のみ、SEC-003 / O48 準拠）。
### 7.2 実額の供給元
webhook（`handleWebhook`）が `WebhookEvent.amount`（= Stripe `session.amount_total`）を `amount_yen` に保存。冪等（`stripe_payment_id` UNIQUE / `onConflictDoNothing`）なので二重 webhook でも収益は二重計上されない。

## 9. 未決事項
- 現時点で論点なし（2026-06-07）。consumer 表示は ③ service-hub 側 tracked follow-up（CF-20260607-002）。

## 10. 更新履歴
| 日付 | 変更概要 | 実行者 |
|---|---|---|
| 2026-06-07 | 初版 + 実装完了 | /flow:revise |
