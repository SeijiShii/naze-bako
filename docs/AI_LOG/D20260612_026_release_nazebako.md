# AI_LOG — /flow:release naze-bako (webhook fix C20260612-001 本番反映)

**実行日時**: 2026-06-12 (JST)
**コマンド**: /flow:release
**対象**: naze-bako (4 回目本番デプロイ — webhook 無関係イベント 400 修正)
**実行者**: seiji + Claude
**状態**: 完了 (prod deploy READY, smoke green。署名 valid 無関係→200 の実配信検証のみ user 手番に残)

metrics:
  deploy_target: production
  deployed_url: https://naze-bako.vercel.app
  deployment_id: dpl_22oNgUr5zRkBCFaffJV4WHoNEZfu
  check_result: smoke green (unsigned POST→400, GET→405, 非500)
  paid_confirmed: none (実課金は発生させず、test resend は user 手番)

## 主要決定サマリ
| decision | 内容 | type |
|---|---|---|
| D20260612-019 | live化判定 = ① .env.production.local の CLERK_SECRET_KEY=sk_live / STRIPE_SECRET_KEY=sk_live / STRIPE_WEBHOOK_SECRET=whsec を検出 → live化済 (3rd deploy 済)。test→live swap skip | auto-recommended |
| D20260612-020 | env 不足 0 + 本修正は新 env var なし → Phase 1 FILL 不要、env 再同期不要 (live env は 3rd deploy で Vercel prod に同期済) | auto-recommended |
| D20260612-021 | §1.0c case ii デプロイ先 = **本番 prod 直行** (ユーザー選択)。課金経路改修だが ① 205 green + 専用回帰スイート ② 変更は誤 400→200 ack のみで署名不正を新たに通さない (RT-03/04/07) ③ 進行中の本番配信失敗の時限リスク ④ 真の検証 (他サービス実イベント着信) は本番 EP でしか起きない | explicit-choice |
| D20260612-022 | raw-body 罠確認 = build-vercel.mjs の RAW_BODY_ROUTES に 'api/webhooks/stripe' 維持 → shouldAddHelpers:false 継続。本修正は readRawBody 不変 → 生バイト署名検証は保持 (CF-20260607-001 非回帰) | auto-recommended |
| D20260612-023 | Class B デプロイ実行 = ENV_FILE=.env.production.local bash scripts/deploy-prod.sh (agent 実行、masked)。READY, aliased naze-bako.vercel.app | auto-recommended |
| D20260612-024 | post-deploy smoke = 無署名 POST→400 invalid signature (署名ゲート健在・非500) / GET→405。署名 valid 無関係→200 の実配信検証は Stripe dashboard test resend = user 手番に残置 | auto-recommended |

## 依存関係
- depends_on: D20260612-018 (tdd GREEN 205/205), fix C20260612-001 全工程
- 関連: 3rd deploy (D20260530_009 / dpl_5gJX8), CF-20260607-001 (raw-body, fix_001)

## 生成・更新アーティファクト
- 本番デプロイ dpl_22oNgUr5zRkBCFaffJV4WHoNEZfu (naze-bako.vercel.app)
- docs/AI_LOG/D20260612_026_release_nazebako.md + INDEX
- docs/_shared/billing/fix_C20260612-001_*/INDEX.md (状態→本番反映済)

## 学習・改善
- 課金経路の改修でも「失敗を減らす方向 (誤 400→200) かつ署名検証順序が回帰テスト+レビューで保証され、かつ本番 EP でしか真の検証ができない」場合は prod-direct が合理的。§1.0c の risk ベース推奨は「課金系=一律 preview」ではなく改修の方向性 (失敗を増やすか減らすか) も加味する好例。

## 残タスク (user 手番 = §3.4 #3.6 webhook 実配信検証)
- Stripe dashboard → Webhooks → naze-bako エンドポイント:
  1. 自動無効化されていないか確認 (されていれば re-enable)
  2. `checkout.session.completed` を Send test / 失敗した prayer-list イベントを Resend → **200** (修正前は 400) を確認
  3. 失敗率が下がることを確認
- `git push origin flow/secure-20260527` (or main へ反映) は user 手動

## Decisions
（上記サマリ参照。実キー値は不記録、prefix 判定のみ。デプロイ=Class B はユーザーの prod-direct 選択で承認済み）

- id: D20260612-025
  timestamp: 2026-06-12T00:00:00+09:00
  command: /flow:release (command-feedback)
  phase: command-feedback-loop §0.5 / §2.5
  question: webhook 署名 valid 無関係イベント 4xx バグの flow スイート水平展開
  chosen: perspectives O64 新設 + release §3.4 #3.6 ④ 追加 + inbox CF-20260612-001 applied
  chosen_type: command-feedback
  context: |
    seiji [flow]「同じ問題が bousai-bag でも起きている。他のサービスでも起きるだろう。水平展開して」。
    triage=(c): naze-bako は fix C20260612-001 で対応済 (a)、flow ギャップ (b/c) = この webhook 契約
    バグを検出/予防する観点が無かった。§2.5 cross-service 要件として perspectives O64 (require=有償 +
    detect/required_signals OR-set) を新設 → audit #4 が全 PJ の未配線を検出。release smoke にも反映。
    flow-suite commits: 221b187 / 8459fbf (O64) / 5f753ce (release #3.6) / 0b8469f (inbox)。
    follow-up: bousai-bag-checker は実バグが残存 → 別 repo で /flow:fix (a ルート)。
