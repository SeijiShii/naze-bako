# _shared/service-info 変更計画書 (O48 現契約 retrofit)

> **入力**: `./001_REVISE_SPEC.md`, 既存 `src/services/service-info/{collect,handler}.ts`, `src/server/route-api.ts`, `api/[...path].ts`, `src/dev-api/server.ts`
> **最終更新**: 2026-05-30

---

## 1. 既存ファイル変更一覧

| ファイル | 変更内容 | リスク | 関連 § |
|---|---|---|---|
| `src/services/service-info/collect.ts` | `ServiceInfo` 型を現契約 `{schemaVersion:1,service,status,version?,metrics:Metric[],generatedAt}` へ。`Metric={key,value,unit?}`。`collectServiceInfo` で **MAU** (questions∪investigations の直近30日 distinct userId) + 既存集計を metrics[] に詰める。try/catch で失敗時 status=degraded | 中 (スキーマ変更、消費者は HUB のみ) | §2.2,§7.5 |
| `src/services/service-info/handler.ts` | `expectedToken` の意味を「HUB 共通秘密」に明確化 (コメント `SERVICE_INFO_TOKEN`→`HUB_SERVICE_INFO_SECRET`)。ロジックは不変 (秘密一致 + 60s キャッシュ + degraded fallback は collect 側) | 低 | §2.4 |
| `src/server/route-api.ts` | `RouteDeps` に `hubServiceInfoSecret?: string` (expected) + `hubProvidedSecret?: string` (req ヘッダ値) 追加。`routeApi` 冒頭 (ctx 使用前) に `GET /api/hub/service-info` 分岐: 秘密検証 → `collectServiceInfo(db)` を 200、不一致/未設定 → 401 | 中 (共有ルータ、ctx 非依存で先頭処理) | §3,§7.2 |
| `api/[...path].ts` | Clerk ユーザー認証解決の**前**に、`/api/hub/service-info` 用に `Authorization` ヘッダから Bearer 秘密を抽出し、`hubProvidedSecret` + `hubServiceInfoSecret`(env) を deps に注入して routeApi へ。(guest と同様にユーザー ctx 非依存パス) | 中 | §7.2 |
| `src/dev-api/server.ts` | dev parity: 同様にヘッダ抽出 + deps 注入 (drift 防止)。dev は固定値 `HUB_SERVICE_INFO_SECRET` を .env.local から | 低 | §6 |
| `.env.example` | `SERVICE_INFO_TOKEN` 行を `HUB_SERVICE_INFO_SECRET="xxx"  # service-hub 共通シークレット (全サービス共通)` に置換 | 低 | §2.2 |

## 2. 新規ファイル一覧
| ファイル | 責務 | LOC |
|---|---|---|
| (なし — 既存 retrofit) | metrics 型は collect.ts 内に定義 | - |

## 3. 削除ファイル一覧
| ファイル | 削除理由 | 代替 |
|---|---|---|
| (なし) | 旧 SERVICE_INFO_TOKEN は env 置換のみ | HUB_SERVICE_INFO_SECRET |

## 4. マイグレーション要否
- DB スキーマ変更: ❌ / データ変換: ❌ / 設定変更: ✅ (.env のキー名)。**MIGRATION 文書不要**。

## 5. 実装 Phase 分割

### Phase 1 (collect retrofit, RED→GREEN→IMPROVE)
- 対象: `collect.ts` の `ServiceInfo`/`Metric` 型 + MAU 集計 + metrics[] 化 + degraded fallback。
- ゴール: 新スキーマ + MAU を返す collect。unit green。

### Phase 2 (route 配線 + 認証)
- 対象: `route-api.ts` の `/api/hub/service-info` 分岐 + RouteDeps 拡張、`handler.ts` 秘密源明確化。
- ゴール: routeApi 結合テストで 200 (正秘密) / 401 (誤・欠落秘密)。

### Phase 3 (entrypoint 配線 + env)
- 対象: `api/[...path].ts` + `dev-api/server.ts` のヘッダ抽出 + deps 注入、`.env.example` 更新。
- ゴール: dev/prod 両経路で到達可能。typecheck/build green。

## 6. 依存関係順序
collect (Phase1) → route-api 分岐 (Phase2) → entrypoint 配線 (Phase3)。

## 7. ロールアウト計画
| ステップ | 内容 | 検証 |
|---|---|---|
| 1 | 実装 + unit/結合 green | vitest |
| 2 | release で `HUB_SERVICE_INFO_SECRET` を本番 env 設定 + redeploy | 本番 `curl /api/hub/service-info` 200/401 |
| 3 | seiji が HUB admin で endpoint/secret 設定 | HUB 側 pull 確認 |

## 8. リスク・注意点
- service-info は**ユーザー ctx 非依存**。routeApi 冒頭で処理し、ctx (userId) を参照しないこと (ctx は service-info では未解決でよい)。
- 秘密未設定時は必ず 401 (fail-safe)。秘密をレスポンス/ログに出さない (SEC-003)。

## 9. 完了の定義 (DoD)
- [ ] collect 新スキーマ + MAU、unit green
- [ ] routeApi `/api/hub/service-info` 200/401 結合テスト green
- [ ] dev/prod entrypoint 配線 + typecheck/build green
- [ ] `.env.example` 更新、full unit suite green
- [ ] required_signals (`HUB_SERVICE_INFO_SECRET` + `/api/hub/service-info`) が grep で両方ヒット

## 10. 更新履歴
| 日付 | 変更概要 | 実行者 |
|---|---|---|
| 2026-05-30 | 初版 | /flow:revise |
