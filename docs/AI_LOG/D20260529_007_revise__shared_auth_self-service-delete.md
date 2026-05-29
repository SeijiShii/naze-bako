# D20260529_007 — /flow:revise _shared/auth self-service-delete（消去権 + プラポリ是正）

**状態**: 完了（設計 + 実装 + デプロイ）
**コマンド**: /flow:revise（CF-20260529-021、O12×O22）
**対象**: _shared/auth（+ _shared/legal プラポリ）/ issue=001 self-service-delete
**実行日**: 2026-05-29

## 改修要望
ゲスト/匿名は運営側で特定不可 → 窓口開示・削除を約束できない。データ主体権利をアプリ内セルフサービスで提供（全データ削除 + 既存エクスポート）。プラポリ文面も是正。

## 主要決定（全 auto-pick、Class A 追加）
| id | 判断 | type |
|---|---|---|
| D20260529-023 | deleteAllUserData(db,userId) を新設し DELETE /api/me で公開（SEC-001、FK 順逐次削除、neon-http tx 非対応に対応） | auto-recommended |
| D20260529-024 | UI は書き出し画面(ExportPanel)に「全データを削除」+2段階確認、削除後 guest token 破棄+reload | auto-recommended |
| D20260529-025 | プラポリ(content.ts)を「ゲストは特定不可→セルフサービス削除/エクスポート、連携後は窓口」へ是正 | auto-recommended |

## 依存
- depends_on: feature _shared/auth（user/guest）/ _shared/legal（privacy）/ revise summary-draft(export 既存)
- CF-20260529-021（O12×O22 ペア）

## 生成・更新
- docs/_shared/auth/revise_001_20260529_self-service-delete/{001..004}.md
- 実装: services/auth/delete-account.ts(+test) / route-api DELETE /api/me / api-client clearGuestToken / App deleteAllData / ExportPanel 削除UI / messages.data / legal content.ts プラポリ
- tests: delete-account D1-D4（152 unit green）

## Decisions
- id: D20260529-023
  command: /flow:revise
  chosen: deleteAllUserData + DELETE /api/me（FK 順逐次、SEC-001）
  chosen_type: auto-recommended
- id: D20260529-024
  command: /flow:revise
  chosen: ExportPanel に全データ削除+2段階確認、削除後 guest token 破棄+reload
  chosen_type: auto-recommended
- id: D20260529-025
  command: /flow:revise(impl)
  chosen: プラポリ是正（窓口削除を約束しない、セルフサービス明記）+ 152 unit green + deploy
  chosen_type: explicit-choice
