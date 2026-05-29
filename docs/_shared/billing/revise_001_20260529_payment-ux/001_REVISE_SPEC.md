# billing 変更仕様書（課金 UX 整理: 残り回数表示 + 応援削除）

> **改修種別**: 機能変更（追加 + 削除）
> **issue / slug**: 001 / payment-ux
> **基準 SPEC**: `../001_billing_SPEC.md`
> **最終更新**: 2026-05-29
> **タグ**: auth-required(guest 含む), stateful

---

## 1. 変更概要

本番実機確認で判明した課金 UX の 2 改善:
1. **残り AI 調査回数の常時表示**（無料枠 freeRemaining + 買い切り creditRemaining）。現状 `getQuota` はサーバ内部でのみ使われ、UI に残数を出す導線が無い。GET `/api/quota` を追加し、フロントが調査 CTA 付近に「残り N 回」を常時表示する（O43 価格透明性の補強）。
2. **「応援」(donation) の削除**。課金パスが AI回数買い切り / PDF / 応援 の 3 系統で煩雑。donation を全レイヤ（価格・型・checkout・webhook・schema・UI・コピー・concept）から除去し、**AI回数買い切りと PDF の 2 系統に集約**。

## 2. 変更前 vs 変更後

### 2.1 UC 変更
| UC ID | 変更前 | 変更後 | 理由 |
|---|---|---|---|
| 調査残数の把握 | 残数は調査実行/Paywall でしか分からない | 調査画面に「残り 無料 X 回 / 追加 Y 回」を常時表示 | ユーザーが課金前に残数を把握できる |
| 応援(投げ銭) | 「応援する」ボタンで donation checkout | **廃止**（ボタン・経路とも削除） | 課金パス簡素化 |

### 2.2 入出力変更
| 対象 | 変更前 | 変更後 | 互換性 |
|---|---|---|---|
| GET /api/quota | 無し | 新規。`{freeRemaining,creditRemaining,freeLimit,periodType}` を返す（認証必須） | 追加のみ（後方互換） |
| POST /api/checkout | kind ∈ {ai_credit,pdf,donation} | kind ∈ {ai_credit,pdf}。donation は 400 | 非互換（donation のみ。未使用のため影響なし） |
| PurchaseKind 型 | `'ai_credit'\|'pdf'\|'donation'` | `'ai_credit'\|'pdf'` | 非互換（内部型） |

### 2.3 データモデル変更
| エンティティ | 変更内容 | マイグレーション要否 |
|---|---|---|
| donations テーブル | 削除（DROP TABLE）。本番は空（投げ銭未実装で稼働） | 要（005_REVISE_MIGRATION） |

### 2.4 バリデーション・エラー変更
| 対象 | 変更前 | 変更後 |
|---|---|---|
| checkout kind | donation を許可 | donation は `invalid kind`(400) |

## 3. 影響範囲
| 対象 | 影響度 | 説明 |
|---|---|---|
| _shared/billing | 高 | prices/payment-provider/checkout/webhook/quota 直接対象 |
| investigate(UI) | 中 | 残数表示の追加先（調査 CTA 付近） |
| _shared/db | 中 | donations table + repo 削除 |
| App.tsx | 中 | 応援ボタン削除 + 残数表示配線 |
| concept §1 | 低 | 投げ銭記述の削除（reconcile） |

## 4. 後方互換性
- **互換維持**: ❌（donation 削除は内部非互換だが、**本番 donations は空・UI からのみ到達で実運用なし**のため実害なし）
- 残数表示(GET /api/quota)は**追加のみ**で完全後方互換。
- 影響を受けるクライアント: なし（donation 経路は未使用）。

## 5. ロールバック方針
- **コード revert で戻せる**: ✅（donation 削除・quota 追加とも純コード変更）
- **DB ロールバック**: donations DROP の逆 = テーブル再作成（005 §3 にロールバック DDL。空テーブルのため再作成のみ）。
- 手順: コード revert + （必要時）005 ロールバック DDL。

## 6. リリース戦略
- **方式**: 一括（変更は小規模・フラグ不要）。
- ロールアウト: 既存の prebuilt deploy（`scripts/deploy-prod.sh`）。migration は deploy 前に手動適用（空 DROP）。

## 7. 詳細仕様（新仕様）

### 7.1 詳細 UC
- **残数表示**: 調査画面ロード時 + 調査実行後に GET /api/quota を取得し「残り 無料 X 回（月リセット/生涯）＋ 追加 Y 回」を表示。0 のとき Paywall 導線（既存）へ自然接続。
- **応援**: 廃止。

### 7.2 入出力
- `GET /api/quota`（認証必須）→ 200 `{ periodType, freeLimit, freeRemaining, creditRemaining }`。
- `POST /api/checkout` body.kind: `ai_credit | pdf` のみ。

### 7.3 データモデル
- donations 削除。credits / ai_usage / pdf_purchases は不変。

### 7.4 バリデーション・エラー
- checkout: kind が ai_credit/pdf 以外は 400 `invalid kind`。

### 7.5 機能固有 NFR + 連携
- GET /api/quota は SEC-001（所有者強制）に従い ctx.userId のみ。レート制限は既存の認証ゲート内（追加不要、読み取り軽量）。

## 8. タグ別追加項目
- auth-required(guest 含む): /api/quota は guest セッションでも自分の枠を返す（isVerified=false → lifetime 枠）。

## 9. 未決事項
- 現時点で論点なし (2026-05-29)。donations DROP はデータ無しのため破壊リスク極小。

## 10. 更新履歴
| 日付 | 変更概要 | 実行者 |
|---|---|---|
| 2026-05-29 | 初版作成 | /flow:revise |
