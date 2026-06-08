# _shared/service-info E2E テスト計画（O48 v2 iconUrl 露出）

> **入力**: `./001_REVISE_SPEC.md`, 既存 `../../004__shared_service-info_E2E_TEST.md`
> **最終更新**: 2026-06-08

---

## 1. 変更 UC シナリオ

### UC: HUB が service-info を pull しアイコンを取得
| シナリオ ID | 前提 | 操作ステップ | 期待結果 |
|---|---|---|---|
| E2E-ICON-1 | dev/prod server 起動、HUB_SERVICE_INFO_SECRET 設定 | `GET /api/hub/service-info` を Bearer 付きで叩く | 200、body.iconUrl が `<baseUrl>/favicon.svg`（絶対 URL） |
| E2E-ICON-2 | 上記 iconUrl を取得 | iconUrl を GET | 200、`image/svg+xml`（favicon 実体が解決＝wired-but-missing でない、O56 existence と整合） |

## 2. リグレッションシナリオ
| UC | シナリオ ID | 確認観点 |
|---|---|---|
| service-info 認証 | E2E-REG-1 | secret 不一致/欠落で 401（不変） |
| metrics 申告 | E2E-REG-2 | mau / revenue_total_yen / revenue_count が従来通り含まれる |

## 3. 移行検証シナリオ
（マイグレーションなし、該当なし）

## 4. 環境要件差分
| 項目 | 前回 | 今回 | 理由 |
|---|---|---|---|
| baseUrl | routeApi のみ使用 | service-info handler にも配線（APP_BASE_URL / host fallback / dev=localhost） | iconUrl 絶対 URL 算出 |

## 6. 更新履歴
| 日付 | 変更概要 | 実行者 |
|---|---|---|
| 2026-06-08 | 初版作成 | /flow:revise |
