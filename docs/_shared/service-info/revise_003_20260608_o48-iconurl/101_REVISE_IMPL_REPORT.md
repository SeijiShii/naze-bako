# 実装レポート: _shared/service-info revise_003 (O48 v2 iconUrl)

## 実装日時
2026-06-08 14:21 (JST)

## モード
revise

## 関連ドキュメント
- 001_REVISE_SPEC.md / 002_REVISE_PLAN.md / 003_REVISE_UNIT_TEST.md / 004_REVISE_E2E_TEST.md
- AI_LOG: ../../AI_LOG/D20260608_020_tdd__shared_service-info_revise_003.md
- 監査: ../../AUDIT_20260608_1412.md#audit-perspective-001

## 変更一覧

### Phase 1: iconUrl 露出（軽・メイン直接）
- `src/services/service-info/collect.ts`:
  - `ServiceInfo` に `iconUrl?: string` 追加
  - `collectServiceInfo` opts に `baseUrl?: string`
  - `iconUrl = baseUrl ? \`${baseUrl.replace(/\/$/,"")}/favicon.svg\` : undefined`、ok/degraded 両 return に条件付き spread
- `src/services/service-info/route.ts`: `handleHubServiceInfo` opts に `baseUrl?`、`collectServiceInfo(db, { baseUrl })` で委譲
- `api/[...path].ts`: service-info 呼び出しに `baseUrl: APP_BASE_URL ?? https://<host>`
- `src/dev-api/server.ts`: `baseUrl: APP_BASE_URL ?? http://localhost`
- `src/services/service-info/service-info.test.ts`: iconUrl テスト 5 件追加

## 実装計画からの差分
| 項目 | 内容 |
|---|---|
| 計画にない追加変更 | なし |
| 計画から省略した変更 | なし（テストファイル名は既存 service-info.test.ts に追記、新規 collect.test.ts は作らず） |
| 想定外の問題と対処 | なし |

## PR Description
### タイトル
service-info: O48 v2 favicon-projection — iconUrl を producer 契約に露出
### 概要
service-hub 契約 v2 (CF-20260528-019) で必須化された `iconUrl` を producer が露出。HUB が naze-bako の favicon を pull して一覧表示できる。追加フィールドのみ=後方互換、マイグレーション不要。
### 変更内容
- ServiceInfo に iconUrl?、baseUrl を collect へ委譲、両 entrypoint で baseUrl 配線
### テスト
- service-info 21 / 全 194 GREEN（追加 5 件）
