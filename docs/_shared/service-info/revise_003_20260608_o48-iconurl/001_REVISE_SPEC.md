# _shared/service-info 変更仕様書（O48 v2 favicon-projection — iconUrl 露出）

> **改修種別**: 拡張（契約 retrofit）
> **issue / slug**: 003 / o48-iconurl
> **基準 SPEC**: `../../001__shared_service-info_SPEC.md`
> **最終更新**: 2026-06-08
> **タグ**: integration-contract（HUB 連携、ユーザー ctx 非依存、PII 非含）

---

## 1. 変更概要

O48 service-info 契約 v2（favicon-projection、2026-05-28 改訂 CF-20260528-019）で `iconUrl` が producer 必須露出フィールドになった。naze-bako は O56 favicon (`public/favicon.svg`) 配置済のため、producer `ServiceInfo` に **絶対 URL の `iconUrl` を追加**し、service-hub が一覧アイコンを pull できるようにする。追加フィールドのみ = 後方互換維持・マイグレーション不要。

## 2. 変更前 vs 変更後

### 2.2 入出力変更
| 対象 | 変更前 | 変更後 | 互換性 |
|---|---|---|---|
| `GET /api/hub/service-info` レスポンス body | `{schemaVersion, service, status, version?, metrics[], generatedAt}` | 同左 + `iconUrl?: string`（絶対 URL `<baseUrl>/favicon.svg`） | 維持（追加フィールド、consumer は未知フィールド無視可） |
| `ServiceInfo` 型 (collect.ts) | iconUrl なし | `iconUrl?: string` 追加 | 維持 |
| `collectServiceInfo(db, opts)` opts | `{uptimeSec?, now?, errorsLast24h?, version?}` | + `baseUrl?: string` | 維持（任意） |
| `handleHubServiceInfo(opts)` opts | baseUrl なし | + `baseUrl?: string`（collect へ委譲） | 維持（任意） |

### 2.3 データモデル変更
| エンティティ | 変更内容 | マイグレーション要否 |
|---|---|---|
| （なし） | DB 変更なし。favicon は静的アセット由来、集計 0 | 不要 |

## 3. 影響範囲

| 対象 | 影響度 | 説明 |
|---|---|---|
| `src/services/service-info/collect.ts` | 高 | iconUrl 算出 + 型追加（ok/degraded 両ブランチ） |
| `src/services/service-info/route.ts` | 中 | baseUrl を collect へ委譲 |
| `api/[...path].ts` | 中 | handleHubServiceInfo 呼び出しに baseUrl を渡す |
| `src/dev-api/server.ts` | 低 | dev 呼び出しに baseUrl 追加 |
| service-hub（外部 consumer） | 低 | iconUrl を受領しアイコン表示（HUB 側は追従不要、pull 時に新フィールド取得） |

## 4. 後方互換性
- **互換維持**: ✅。追加フィールドのみ。`iconUrl` は任意（baseUrl 不明時は undefined = 従来と同一 body）。consumer は未知フィールドを無視できる。

## 5. ロールバック方針
- **コード revert で戻せる**: ✅。DB 変更なし、フィーチャーフラグ不要。フィールド追加のみのため revert で即時復帰。

## 6. リリース戦略
- **方式**: 一括（次回本番デプロイに同梱）。リスク極小（公開静的アセット URL の露出のみ、秘密・PII 非含）。

## 7. 詳細仕様（新仕様）

### 7.2 入出力（新仕様）
- `iconUrl` = `baseUrl` が与えられた場合のみ `${baseUrl.replace(/\/$/, '')}/favicon.svg`。
  - prod: `APP_BASE_URL` = `https://naze-bako.givers.work` → `https://naze-bako.givers.work/favicon.svg`
  - prod で APP_BASE_URL 未設定時は `https://<req.host>` fallback（既存 routeApi の baseUrl 算出と同方式）
  - dev: `http://localhost` → `http://localhost/favicon.svg`
- `degraded`（集計失敗）ブランチでも `iconUrl` は露出する（favicon は集計に依存しない静的アセット）。

### 7.5 機能固有 NFR + 既存連携（新仕様）
- SEC-003（PII 非含）維持: iconUrl は公開静的アセット URL、秘密・個人情報を含まない。
- 認証（HUB_SERVICE_INFO_SECRET）・キャッシュ（モジュールレベル 60s）の挙動は不変。

## 9. 未決事項
- 現時点で論点なし (2026-06-08)。`iconUrl` は `/favicon.svg`（SVG、O56 配置済）で確定。apple-touch-icon は HUB 契約対象外（HUB は単一 iconUrl を想定）。

## 10. 更新履歴
| 日付 | 変更概要 | 実行者 |
|---|---|---|
| 2026-06-08 | 初版作成（AUDIT-perspective-001 retrofit） | /flow:revise |
