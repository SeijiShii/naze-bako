# _shared/service-info E2E/結合テスト計画 (O48 現契約 retrofit)

> **入力**: `./001_REVISE_SPEC.md`, `../../concept.md` §6 (service-hub)
> **最終更新**: 2026-05-30

---

## 1. 変更 UC シナリオ

### UC: HUB pull (現契約)
| シナリオ ID | 前提 | 操作 | 期待結果 |
|---|---|---|---|
| E2E-HUB-1 | dev server 起動 + `.env.local` に `HUB_SERVICE_INFO_SECRET` | `curl -H "Authorization: Bearer <secret>" /api/hub/service-info` | 200 + JSON `{schemaVersion:1,service:"nazebako",status:"ok",metrics:[...mau...],generatedAt}` |
| E2E-HUB-2 | 同上 | 誤秘密 / ヘッダ無しで pull | 401 |
| E2E-HUB-3 | 同上 | レスポンスに PII (メール/問い本文) が含まれない | metrics は集計値のみ (key/value、PII 非含) |

## 2. リグレッションシナリオ
| UC | シナリオ ID | 確認観点 |
|---|---|---|
| 既存 API | E2E-REG-1 | guest 発行 → questions CRUD → quota が service-info 配線後も従来通り動く (ユーザー ctx 経路に影響なし) |

## 3. 移行検証シナリオ
- DB 移行無 → 該当なし。

## 4. 環境要件差分
| 項目 | 前回 | 今回 | 理由 |
|---|---|---|---|
| env | SERVICE_INFO_TOKEN | HUB_SERVICE_INFO_SECRET | 共通秘密へ |

## 5. 期待 KPI
| 指標 | 目標 |
|---|---|
| service-info 応答 | < 300ms (キャッシュ時 < 10ms) |
| MAU 正確性 | distinct 30日 active と一致 |

## 6. 更新履歴
| 日付 | 変更概要 | 実行者 |
|---|---|---|
| 2026-05-30 | 初版 | /flow:revise |
