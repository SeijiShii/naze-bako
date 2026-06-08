# AI_LOG — /flow:release なんで?の貯金箱

**実行日時**: 2026-06-08 (JST)
**コマンド**: /flow:release
**状態**: 進行中（Class B デプロイ確認待ち）
**トリガ**: /flow:auto P4.7 Release gate（no-key/Class-A 枯渇）

## 主要決定サマリ
| decision | 内容 | type |
|---|---|---|
| D20260608-024 | §1.0 live 化判定 = live 済（CLERK/STRIPE/VITE_CLERK すべて *_live_*）。test→live swap skip | auto-recommended |
| D20260608-025 | env FILL 不要（9 キー設定済）。iconUrl は APP_BASE_URL/host fallback で canonical 解決＝env 変更なし | auto-recommended |
| D20260608-026 | Class A pre-deploy 検証 PASS: build clean / 2 functions(<12) / stripe shouldAddHelpers=false / iconUrl in bundle | auto-recommended |

## Decisions

- id: D20260608-027
  command: /flow:release
  phase: Phase 3 Class B deploy
  question: 本番デプロイ実行可否 (Class B)
  chosen: yes (seiji 明示承認) → deploy-prod.sh 実行
  chosen_type: explicit-choice
  context: dpl_5gJX8Wn6R4GvYK9wQmgGZyQhV8bP READY, target=production, aliased naze-bako.givers.work
- id: D20260608-028
  command: /flow:release
  phase: Phase 3.4 post-deploy smoke
  question: 本番スモーク
  chosen: 全 green
  chosen_type: auto-recommended
  context: frontend 200 / favicon 200(svg) / service-info 401→200+iconUrl=https://naze-bako.givers.work/favicon.svg / revenue metrics live / webhook 400 fail-safe(raw-body fix) / guest 200(JWT)

## metrics
- deploy_target: production
- deployed_url: https://naze-bako.givers.work
- deployment_id: dpl_5gJX8Wn6R4GvYK9wQmgGZyQhV8bP
- check_result: smoke all green (O48 v2 iconUrl LIVE)

## 状態: 完了
