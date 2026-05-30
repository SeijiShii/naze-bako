# 実装レポート: _shared/service-info (O48 現契約 retrofit)

## 実装日時
2026-05-30 19:11 (JST)

## モード
revise

## 関連ドキュメント
- `./001_REVISE_SPEC.md` / `./002_REVISE_PLAN.md` / `./003_REVISE_UNIT_TEST.md` / `./004_REVISE_E2E_TEST.md`
- 監査: `../../AUDIT_20260530_1853.md` §3.1 (AUDIT-perspective-001)
- AI_LOG: `../../AI_LOG/D20260530_011_revise__shared_service-info_o48-hub-contract.md`

## 注意事項
本レポートのパス・行番号は実装日時時点。

## 変更一覧

### Phase 1: collect retrofit
- `src/services/service-info/collect.ts` を現契約 schema へ:
  - `ServiceInfo = {schemaVersion:1, service, status:'ok'|'degraded', version?, metrics: Metric[], generatedAt}`、`Metric={key,value,unit?}`。
  - **MAU** 追加: 直近30日に questions 作成 or investigation 実行した distinct userId 数 (`activeUserIds` を両テーブルで groupBy → JS Set で distinct 合算)。`(userId,createdAt desc)` index を利用。
  - 既存集計を metrics[] 化 (`users_total`/`users_verified`/`questions_total`/`investigations_24h`/`errors_24h`/`uptime_sec`)。
  - 集計失敗時 try/catch で `status:'degraded'` + `metrics:[]` (200、PII/秘密非含)。

### Phase 2: route 配線 + 認証
- `src/services/service-info/route.ts` (新規): `handleHubServiceInfo({method,path,authHeader,db,expectedSecret,cacheMs?,now?})` を export。
  - `GET /api/hub/service-info` (`SERVICE_INFO_PATH`) のみ処理、他は null。
  - 認証 = `Authorization: Bearer <HUB_SERVICE_INFO_SECRET>`。不一致/欠落/expected 未設定 → 401 (fail-safe)。
  - 値キャッシュをモジュールレベルに保持 (db を捕捉しない → prod の per-request db でも stale 化しない)。`__resetServiceInfoCache()` をテスト用に export。
- `src/services/service-info/handler.ts`: **削除** (旧 `createServiceInfoHandler` は db をコンストラクタ捕捉して prod で stale 化するため。auth+cache を route.ts へ移管)。

### Phase 3: entrypoint 配線 + env
- `api/[...path].ts` (prod): Clerk 認証解決の**前**に `/api/hub/service-info` を `handleHubServiceInfo` で処理 (ユーザー ctx 非依存)。`HUB_SERVICE_INFO_SECRET` を env から。
- `src/dev-api/server.ts` (dev): `handleApi` に `authHeader?` 引数追加 + 同分岐。dev は env 未設定時 `"dev-hub-secret"` 既定で疎通可能。
- `vite.config.ts`: dev middleware が `req.headers.authorization` を `handleApi` へ渡す。
- `.env.example`: `SERVICE_INFO_TOKEN` → `HUB_SERVICE_INFO_SECRET`。

## 実装計画からの差分

| 項目 | 内容 |
|------|------|
| 計画にない追加変更 | route-api.ts は**変更せず**、共有関数 `route.ts` を両 entrypoint が呼ぶ方式に変更 (PLAN は routeApi 分岐を想定したが、routeApi はリクエストヘッダを持たず service-info は user ctx 非依存のため、entrypoint で共有関数を呼ぶ方が drift-safe かつ簡潔)。`handler.ts` は修正でなく削除 (db 捕捉の stale 化回避) |
| 計画から省略した変更 | route-api.ts の RouteDeps 拡張は不要に |
| 想定外の問題と対処 | 旧 handler の cache が db を捕捉 → prod で stale。値キャッシュを route.ts モジュールレベルへ移し db を呼び出し毎に渡すことで解消 |

## PR Description

### タイトル
_shared/service-info: O48 現契約 retrofit (配線 + HUB 共通シークレット + MAU)

### 概要
release-pre 監査 (AUDIT-perspective-001 High) が検出した O48 未配線 + 契約 drift を解消。service-info を実際に `/api/hub/service-info` で公開し、現契約 (共通シークレット + metrics[] + MAU 自己申告) へ追従。

### 変更内容
- collect: 現契約 schema + MAU (30日 distinct active user)
- route.ts 新規: HUB 共通シークレット認証ルート (dev/prod 共有、drift-safe)
- handler.ts 削除 (stale db 捕捉回避)
- prod/dev entrypoint 配線 + .env キー名更新

### テスト
- service-info unit 12 (collect 6 + route 6)、full unit **177 passed** (170→177)
- typecheck 0 / build clean
- required_signals (`HUB_SERVICE_INFO_SECRET` + `/api/hub/service-info`) grep 両ヒット
