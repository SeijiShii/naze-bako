# _shared/service-info 変更計画書（O48 v2 iconUrl 露出）

> **入力**: `./001_REVISE_SPEC.md`, Step 2 で読んだ collect.ts / route.ts / api/[...path].ts / dev-api/server.ts
> **最終更新**: 2026-06-08

---

## 1. 既存ファイル変更一覧

| ファイル | 変更内容（概要） | リスク | 関連 SPEC § |
|---|---|---|---|
| `src/services/service-info/collect.ts` | `ServiceInfo` に `iconUrl?: string` 追加。opts に `baseUrl?: string`。`iconUrl` を ok/degraded 両 return に含める（baseUrl 無→undefined） | 低 | §2.2, §7.2 |
| `src/services/service-info/route.ts` | `handleHubServiceInfo` opts に `baseUrl?: string` 追加。`collectServiceInfo(opts.db, { baseUrl: opts.baseUrl })` で委譲 | 低（cache は baseUrl 安定で問題なし） | §2.2 |
| `api/[...path].ts` | service-info 呼び出しに `baseUrl: process.env.APP_BASE_URL ?? \`https://${req.headers.host ?? ""}\`` を追加 | 低 | §3 |
| `src/dev-api/server.ts` | service-info 呼び出しに `baseUrl: "http://localhost"` を追加 | 低 | §3 |

## 2. 新規ファイル一覧
（なし）

## 3. 削除ファイル一覧
（なし）

## 4. マイグレーション要否
- DB スキーマ変更: ❌ / 既存データ変換: ❌ / 設定変更: ❌ / ストレージ: ❌ → **MIGRATION 不要**（追加フィールドのみ、後方互換）

## 5. 実装 Phase 分割

### Phase 1 (RED→GREEN→IMPROVE)
- 対象: collect.ts（型 + iconUrl 算出）, route.ts（baseUrl 委譲）, 両 entrypoint（baseUrl 配線）
- ゴール: baseUrl 指定時 `iconUrl=<baseUrl>/favicon.svg` が ok/degraded 両方で露出。未指定時は undefined（後方互換）。全 unit GREEN。

## 6. 依存関係順序
collect.ts（基盤）→ route.ts（委譲）→ entrypoints（配線）

## 7. ロールアウト計画
| ステップ | 内容 | 期日 | 検証方法 |
|---|---|---|---|
| 1 | unit GREEN | 2026-06-08 | collect.test / route.test |
| 2 | 本番デプロイ同梱（次回 release） | - | prod `GET /api/hub/service-info` で iconUrl 確認 |

## 8. リスク・注意点
- module-level cache: baseUrl はデプロイ単位で安定なので cache 値に baseUrl 由来 iconUrl が固定されても問題なし。

## 9. 完了の定義 (DoD)
- [ ] collect/route の追加テスト GREEN
- [ ] 既存 service-info テスト全維持（リグレッション）
- [ ] full unit GREEN
- [ ] required_signals AND マッチ（HUB_SERVICE_INFO_SECRET / /api/hub/service-info / iconUrl）が audit #4 で PASS

## 10. 更新履歴
| 日付 | 変更概要 | 実行者 |
|---|---|---|
| 2026-06-08 | 初版作成 | /flow:revise |
