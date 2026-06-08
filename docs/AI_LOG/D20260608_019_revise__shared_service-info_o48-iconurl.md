# AI_LOG — /flow:revise _shared/service-info o48-iconurl

**実行日時**: 2026-06-08 (JST)
**コマンド**: /flow:revise
**対象**: _shared/service-info / 003 o48-iconurl
**状態**: 完了（設計、実装待ち）
**トリガ**: AUDIT-perspective-001 (High 契約 drift) の §3.0c drift シューティング

## 主要決定サマリ
| decision | 内容 | type |
|---|---|---|
| D20260608-014 | O48 v2 retrofit: ServiceInfo に iconUrl?: string 追加（絶対 URL <baseUrl>/favicon.svg） | auto-recommended |
| D20260608-015 | 後方互換=維持（追加フィールドのみ、baseUrl 無→undefined）、マイグレーション不要 | auto-recommended |
| D20260608-016 | baseUrl を handleHubServiceInfo→collect へ委譲。entrypoint は APP_BASE_URL/host fallback、dev=localhost | auto-recommended |
| D20260608-017 | degraded ブランチでも iconUrl 露出（favicon は集計非依存の静的アセット） | auto-recommended |

## 依存関係
- depends_on: service-info feature（O48 producer）, revise_001（o48-hub-contract 初回配線）, AUDIT_20260608_1412
- 関連: perspectives O48 required_signals v2（HUB_SERVICE_INFO_SECRET / /api/hub/service-info / iconUrl）, O56 favicon

## 生成・更新アーティファクト
- docs/_shared/service-info/revise_003_20260608_o48-iconurl/{README,INDEX,001-004}.md
