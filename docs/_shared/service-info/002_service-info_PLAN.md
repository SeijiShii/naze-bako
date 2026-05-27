# _shared/service-info 実装計画書

> **入力**: `./001_service-info_SPEC.md`, `../db/001_db_SPEC.md`, `../../concept.md` §6
> **最終更新**: 2026-05-27

---

## 1. 実装対象ファイル一覧
| ファイル | 責務 | 依存 | LOC 見積 |
|---|---|---|---|
| `src/services/service-info/collect.ts` | 集計(users/questions/investigations/errors)+ uptime | db | ~70 |
| `api/service-info.ts` | GET ハンドラ(契約トークン検証 + キャッシュ + レート制限) | collect, rate-limit | ~50 |
| `src/types/service-info.ts` | ServiceInfo 型(service-hub 契約に追従) | — | ~25 |

## 2. 実装 Phase 分割

### Phase 1: collect 集計
- 対象: `collect.ts` + 型
- テスト: 集計値が正しい / **PII を含まない**(集計のみ) / status 判定
- ゴール: ServiceInfo を組み立てられる

### Phase 2: エンドポイント + 認証 + キャッシュ + レート制限
- 対象: `api/service-info.ts`
- テスト: トークン不一致 401 / キャッシュ応答(60s) / レート制限 / 高頻度 pull で過負荷なし
- ゴール: HUB が安全に pull できる

> E2E スキップ(cross-cutting)。契約整合は HUB 側 or 軽い契約テストで担保。

## 3. 依存関係順序
```mermaid
graph TD
  C[collect] --> API[/api/service-info]
  T[type] --> C
```

## 4. 既存ファイルへの影響
| ファイル | 変更 | リスク |
|---|---|---|
| (新規) | — | 低 |

## 5. 横断フォルダへの追加・変更
| 横断 | 内容 |
|---|---|
| _shared/db | 集計 read 利用 |

## 6. リスク・注意点
- **PII 非含有(SEC-003)**: 集計値のみ。個別レコードを返さない(テストで担保)。
- **契約 drift**: service-hub のスキーマ確定後に整合(論点-SVC-001)。MVP 最小で先行。
- **コスト**: キャッシュ + 軽集計で Functions コストを抑制。

## 7. 完了の定義（DoD）
- [ ] collect が PII なし集計を返す
- [ ] 認証(トークン)+ キャッシュ + レート制限が効く
- [ ] service-hub 契約に追従(暫定でも型明示)
- [ ] /flow:spec-review 通過

## 8. 更新履歴
| 日付 | 変更概要 | 実行者 |
|---|---|---|
| 2026-05-27 | 初版作成 | /flow:feature |
