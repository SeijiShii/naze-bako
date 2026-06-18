# AI_LOG — /flow:release naze-bako (5回目本番デプロイ)

**実行日時**: 2026-06-18 14:24 (JST)
**コマンド**: /flow:release (prod-direct、microservice fleet model)
**対象**: naze-bako (HT-006 O48 v3 summary + HT-007 O62 showcase back-link の本番反映)
**実行者**: seiji + Claude (opus-4-8[1m])
**状態**: 完了

metrics:
  deploy_target: production
  deployed_url: https://naze-bako.givers.work
  deployment_id: dpl_28MfZmH5y3pcuHr2JKMtkR34PVoo
  deploy_count: 5
  collected_vars: 0  # 新規 env var なし (live keys 同期済)
  functions: 2  # api/catchall + api/webhooks/stripe (Hobby 12 上限内)
  check_result: smoke green (frontend 200 / service-info 401 gate / guest auth 200 / bundle O62 back-link 確認)
  paid_confirmed: n/a  # 課金 flow 変更なし (v3 summary 静的文字列 + footer リンクのみ)

## 主要決定サマリ
| decision | 内容 | type |
|---|---|---|
| D20260618-032-01 | §1.0 live判定 = **live 化済** (.env.production.local: CLERK/STRIPE sk_live_* + pk_live_* + whsec_*)。test→live swap skip | auto-recommended |
| D20260618-032-02 | §1.0c prod-direct 既定 (fleet model)。HT-006/007 = service-info contract field + footer back-link = 低リスク表示/契約改修 (課金/認証/データ flow 非該当) → preview 挟まず本番直行 | auto-recommended |
| D20260618-032-03 | Phase 1 FILL = 0 件 (新規 env var なし、prod env 同期済)。ENV_FILE=.env.production.local で live VITE_* を static build に焼込 | auto-recommended |
| D20260618-032-04 | prebuild green (tsc OK / vite build / Build Output 2 functions <= Hobby 12) → §3.3 Class B gate でユーザー明示承認 (YES) → vercel deploy --prebuilt --prod | explicit-choice (Class B) |
| D20260618-032-05 | deploy READY dpl_28MfZmH5y3。post-deploy smoke 全 green (frontend 200 / service-info 401 gate / guest auth 200 / 配信 bundle に givers.work+ほかのアプリ = O62 live) | detection |
| D20260618-032-06 | ticket-status: HT-006 revise_audit006 → shipped / HT-007 revise_audit007 → shipped (O62 part、O56 PWA manifest は concept判断 inbox 残置) | auto-recommended |

## 依存関係
- depends_on: D20260618_030_audit_full (release-pre full), D20260618_031_secure_deps (release-pre secure), D20260618_028 (HT-006/007 実装)
- 関連: O48 v3 (HT-006), O62 (HT-007), O51 (Build Output --prebuilt), O22 (guest auth smoke)

## 生成・更新アーティファクト
- 本番デプロイ dpl_28MfZmH5y3pcuHr2JKMtkR34PVoo (production, READY)
- docs/_shared/service-info/revise_audit006_*/INDEX.md (ticket-status → shipped)
- docs/_shared/ui/revise_audit007_*/INDEX.md (ticket-status → shipped, O62 part)
- docs/SCENARIO.md §5 (5回目デプロイ反映)
- docs/AI_LOG/D20260618_032_release_nazebako.md (本ファイル)
- docs/AI_LOG/INDEX.md

## 学習・改善
- live 化済 PJ の改修デプロイ = prod-direct (fleet model) で audit→secure→release を 1 連続 loop で完遂。release-pre 必須監査 (§3.0c) が HEAD ≠ 最新 AUDIT を検知して fresh 監査を挟んだ後に安全にデプロイ。
- promote 再生成不要: 告知 URL (naze-bako.givers.work) 不変 + v3 summary/O62 は内部契約/ナビ改善で再 launch ではない (D20260531_010 promote 済)。
