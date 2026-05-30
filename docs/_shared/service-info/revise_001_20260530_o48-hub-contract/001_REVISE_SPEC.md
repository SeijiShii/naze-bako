# _shared/service-info 変更仕様書 (O48 現契約 retrofit)

> **改修種別**: 契約変更 (リファクタ + 配線) — drift retrofit
> **issue / slug**: 001 / o48-hub-contract
> **基準 SPEC**: `../001_service-info_SPEC.md`
> **最終更新**: 2026-05-30
> **タグ**: `cross-cutting`, `analytics`

---

## 1. 変更概要

O48 service-info を **現契約へ追従 + 実際に配線**する。現状は handler/collect が実装済だが (1) どのルートにも繋がっておらず到達不能 (404)、(2) 旧契約 (`SERVICE_INFO_TOKEN` per-service 秘密 / 旧 path / 旧スキーマ) のまま。本改修で `GET /api/hub/service-info` を共有ルータに配線し、共通シークレット `HUB_SERVICE_INFO_SECRET` 認証 + `metrics[]` (MAU 自己申告含む) 形式へ移行する。

## 2. 変更前 vs 変更後

### 2.1 UC 変更
| UC ID | 変更前 | 変更後 | 理由 |
|---|---|---|---|
| HUB pull | `GET /api/service-info` (未配線=404) | `GET /api/hub/service-info` (配線済、200/401) | 現契約 path + 到達可能化 |

### 2.2 入出力変更
| 対象 | 変更前 | 変更後 | 互換性 |
|---|---|---|---|
| path | `/api/service-info` (concept §6 記載、未配線) | `/api/hub/service-info` | 非互換だが**既存コンシューマ無し** (元々 404)。clean cutover |
| 認証 | `SERVICE_INFO_TOKEN` (per-service、handler.expectedToken) | `HUB_SERVICE_INFO_SECRET` (全サービス共通秘密)。リクエストヘッダ `Authorization: Bearer <secret>` で検証 | 旧 env 廃止 |
| レスポンス schema | `{service,status,uptimeSec,users{total,verified},questions{total},investigations{last24h},errors{last24h},generatedAt}` | `{schemaVersion:1, service, status, version?, metrics: Metric[], generatedAt}` 現契約。`Metric={key,value,unit?}` | 形式変更。HUB は metrics[] を読む |

`Metric[]` (自己申告、PII 非含・集計値のみ SEC-003):
```
{ key: "mau",                value: <直近30日アクティブ user 数> }     # ★ 必須 (HUB が MAU として採用、[D20528-002])
{ key: "users_total",        value: <users 総数> }
{ key: "users_verified",     value: <verified user 数> }
{ key: "questions_total",    value: <questions 総数> }
{ key: "investigations_24h", value: <直近24h investigation 数> }
{ key: "errors_24h",         value: <直近24h エラー数 (MVP 0)> }
{ key: "uptime_sec",         value: <uptimeSec> }
```
- **MAU 定義**: 直近 30 日に questions 作成 **または** investigation 実行した **distinct userId 数** (両テーブルの `(userId, createdAt desc)` index を利用、PII 非含)。
- `status`: 集計成功=`ok` / 集計失敗=`degraded`。
- `schemaVersion`/`service`/`generatedAt`/任意 `version`(アプリ版) はトップレベル。

### 2.3 データモデル変更
| エンティティ | 変更内容 | マイグレーション要否 |
|---|---|---|
| (なし) | 集計 read のみ。MAU は既存 questions/investigations の createdAt index で算出 | **不要** |

### 2.4 バリデーション・エラー変更
| 対象 | 変更前 | 変更後 |
|---|---|---|
| 認証不一致 | 401 (ServiceInfoUnauthorized) | 同左 (秘密源が HUB_SERVICE_INFO_SECRET に変わるのみ) |
| 秘密未設定 | 常に 401 | 同左 (fail-safe 維持) |
| 高頻度 pull | 60s キャッシュ | 同左 |

## 3. 影響範囲

| 対象 | 影響度 | 説明 |
|---|---|---|
| _shared/service-info (collect/handler) | 高 | スキーマ + 秘密源の変更 |
| src/server/route-api.ts | 高 | `/api/hub/service-info` 分岐 + RouteDeps 拡張 |
| api/[...path].ts (prod) | 中 | HUB 秘密ヘッダ抽出 → deps 注入 (ユーザー認証経路の外) |
| src/dev-api/server.ts (dev) | 中 | 同上 (dev parity、drift 防止) |
| .env.example / 本番 env | 中 | `SERVICE_INFO_TOKEN` → `HUB_SERVICE_INFO_SECRET` |
| concept §6 / §1.1 | 低 | path 表記を `/api/hub/service-info` に更新 (別途 bookkeeping) |

## 4. 後方互換性

- **互換維持**: ❌ (path/秘密/schema 変更) だが **既存コンシューマ不在** (旧 path は未配線で誰も叩けていない)。実質 clean cutover で破壊なし。
- 影響を受けるクライアント: HUB のみ (seiji が HUB admin で endpoint を `/api/hub/service-info` + 共通秘密に設定)。サービス側から HUB への登録呼び出しは不要 ([D20528-001])。

## 5. ロールバック方針

- **コード revert で戻せる**: ✅ (git tracked、DB 変更なし)。
- DB マイグレーション無 → rollback 不要。
- フラグ不要 (新エンドポイント追加 + 旧未配線の置換、ユーザー影響なし)。

## 6. リリース戦略

- **方式**: 一括 (新エンドポイント、ユーザー無影響)。
- リリース時: `HUB_SERVICE_INFO_SECRET` を本番 env (vercel) に設定 (現 `SERVICE_INFO_TOKEN` 値を流用可、Class C/B = release 工程)。redeploy で反映。HUB 側 endpoint 設定は seiji。

## 7. 詳細仕様 (新仕様)

### 7.1 詳細 UC
- HUB が定期的に `GET /api/hub/service-info` を `Authorization: Bearer <HUB_SERVICE_INFO_SECRET>` 付きで pull → 200 + `{schemaVersion,service,status,metrics[],generatedAt}`。秘密不一致/欠落 → 401。

### 7.2 入出力
- 上記 §2.2。ヘッダ抽出は entrypoint (api/dev-api) で行い、`deps.hubProvidedSecret` として routeApi へ渡す。`deps.hubServiceInfoSecret` (expected) は env から。

### 7.3 データモデル
- 変更なし (集計 read)。

### 7.4 バリデーション・エラー
- §2.4。collect 失敗時は status=`degraded` で 200 (HUB が判定) — 既存 handler の挙動を踏襲しつつ try/catch で degraded fallback を追加。

### 7.5 機能固有 NFR + 連携
- PII 非含 (集計値のみ、SEC-003)。MAU も件数のみ。
- 軽量 (60s キャッシュ + index 利用集計)。
- 契約整合: perspectives O48 `required_signals=["HUB_SERVICE_INFO_SECRET","/api/hub/service-info"]` を両方満たす。

## 8. タグ別追加項目
- analytics: metrics[] は PII 非含、generatedAt 明示。

## 9. 未決事項
- 現時点で論点なし (2026-05-30)。MAU 定義 (questions∪investigations の30日distinct) は妥当な自己申告として確定。HUB 側が将来別 metric を要求したら追って metrics[] に追加 (拡張は破壊なし)。

## 10. 更新履歴
| 日付 | 変更概要 | 実行者 |
|---|---|---|
| 2026-05-30 | 初版 (O48 現契約 retrofit: path/秘密/schema/MAU/配線) | /flow:revise |
