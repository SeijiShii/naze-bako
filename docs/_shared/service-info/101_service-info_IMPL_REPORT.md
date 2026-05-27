# 実装レポート: _shared/service-info

## 実装日時
2026-05-27 12:50 (JST) / モード: feature (cross-cutting, 連続実装 対象7)

## 変更一覧
- `src/services/service-info/collect.ts`: collectServiceInfo(users.total/verified, questions.total, investigations.last24h, errors=0)。PII 非含(集計値のみ、SEC-003)
- `src/services/service-info/handler.ts`: createServiceInfoHandler(SERVICE_INFO_TOKEN 認証=未設定は常に 401、cacheMs キャッシュ)

## 実装計画からの差分
| 項目 | 内容 |
|---|---|
| 設計判断 | errors は Sentry(外部)に委ね件数 0 固定。トークン未設定時は安全側で 401 |
| 省略(委譲) | HTTP 配線(api/service-info)・レート制限適用は app-shell。契約 schema は service-hub 確定時に整合(論点-SVC-001) |

## PR Description
### タイトル
_shared/service-info: HUB pull エンドポイント(最小・PII 非含)
### 概要
service-hub が pull するアプリ層指標。集計値のみ(PII 非含)、トークン認証 + キャッシュ。
### テスト
- 5 件 GREEN(集計 2 + handler 3)。typecheck ✓ / lint ✓
