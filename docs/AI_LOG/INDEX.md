# AI_LOG インデックス — naze-bako (なんで?の貯金箱)

**最終更新**: 2026-06-12
**総セッション数**: 45+（D20260530_010〜D20260617_027 の下表 backfill は次回 standard 監査時。最新セッション = D20260617_027 audit full 鮮度再監査）
**総 decision 数**: 187+（D20260612-001〜024 を含む後続分は backfill 待ち）

> このフォルダは AI 主導の自走 / 後追いトレースを目的とする詳細ログ。
> セッションごとに 1 ファイル、append-only、過去ファイルは削除・編集禁止。
> 人間向けサマリは `../concept.md` §7 決定事項ログ を参照。

<!-- auto-generated-start -->

## セッション一覧（新しい順）

| ファイル | 実行日 | コマンド | 対象 | decision 範囲 | 状態 |
|---|---|---|---|---|---|
| [D20260618_032_release_nazebako.md](./D20260618_032_release_nazebako.md) | 2026-06-18 | /flow:release | 5回目本番デプロイ (dpl_28MfZmH5y3、O48 v3 summary + O62 back-link、smoke green) | D20260618-032-01〜06 | 完了 |
| [D20260618_031_secure_deps.md](./D20260618_031_secure_deps.md) | 2026-06-18 | /flow:secure | deps release-pre (本番出荷物 CVE 0 / dev-only 21 非ブロッカー、lockfile 2026-05-27 以降不変) | D20260618-031-01〜04 | 完了 |
| [D20260618_030_audit_full.md](./D20260618_030_audit_full.md) | 2026-06-18 | /flow:audit | full release-pre 必須監査 (HEAD=31370ee、C0/H1=O56 PWA concept判断のみ・code-actionable 0、HT-006/007 解消確認、env-coverage reconciled) | D20260618-030-01〜06 | 完了 |
| [D20260618_029_resume_continuous.md](./D20260618_029_resume_continuous.md) | 2026-06-18 | /flow:auto | unscoped continuous (audit full→secure deps→release 5回目デプロイ、P4.7 通過で停止) | — | 完了 |
| [D20260618_028_resume_continuous.md](./D20260618_028_resume_continuous.md) | 2026-06-18 | /flow:auto | hub A1 scoped (HT-006 O48 v3 summary + HT-007 O62 back-link 実装、207 green、commit 322e6b5) | — | 完了 |
| [D20260617_027_audit_full.md](./D20260617_027_audit_full.md) | 2026-06-17 | /flow:audit | full 鮮度再監査 (C0/H2+O56/M3/L1。O48 summary v3 + O62 backlink drift、O22 churn・O64 は PASS) | D20260617-027-01〜09 | 完了 |
| [D20260612_026_release_nazebako.md](./D20260612_026_release_nazebako.md) | 2026-06-12 | /flow:release | naze-bako 4回目本番デプロイ (webhook fix C20260612-001, dpl_22oNgUr5z, smoke green) | D20260612-019〜024 | 完了 |
| [D20260612_025_tdd__shared_billing_fix_C20260612-001.md](./D20260612_025_tdd__shared_billing_fix_C20260612-001.md) | 2026-06-12 | /flow:tdd | _shared/billing fix C20260612-001 実装 (verifyWebhook 3 状態化, 205/205 green) | D20260612-015〜018 | 完了 |
| [D20260612_024_fix__shared_billing_C20260612-001.md](./D20260612_024_fix__shared_billing_C20260612-001.md) | 2026-06-12 | /flow:fix | _shared/billing C20260612-001 (webhook 無関係イベント 400 → discriminated union 3 状態化, high+Postmortem) | D20260612-008〜014 | 完了 |
| [D20260612_023_claim__shared_billing_C20260612-001.md](./D20260612_023_claim__shared_billing_C20260612-001.md) | 2026-06-12 | /flow:claim | _shared/billing C20260612-001 (webhook 400 = 無関係イベント畳み込みバグ判定 → fix 分岐) | D20260612-001〜007 | 完了 |
| [D20260530_009_release_nazebako.md](./D20260530_009_release_nazebako.md) | 2026-05-30 | /flow:release | live判定(Clerk live/Stripe未設定) + account-linking Phase4 keyed配線 | D20260530-026〜029 | 進行中 |
| [D20260530_008_secure_product-wide.md](./D20260530_008_secure_product-wide.md) | 2026-05-30 | /flow:secure | release-pre(deps 本番0/dev18 accepted・新 endpoint L1 準拠) | D20260530-023〜025 | 完了 |
| [D20260530_007_audit_full.md](./D20260530_007_audit_full.md) | 2026-05-30 | /flow:audit | full(release-pre 必須監査、全 clean C/H/M/L 0) | D20260530-020〜022 | 完了 |
| [D20260530_006_scenario_update.md](./D20260530_006_scenario_update.md) | 2026-05-30 | /flow:scenario | §5→Phase 5 公開後運用(鮮度 drift reconcile) | D20260530-019 | 完了 |
| [D20260530_005_audit_standard.md](./D20260530_005_audit_standard.md) | 2026-05-30 | /flow:audit | standard(C/H 0・M1 SCENARIO 鮮度) | — | 完了 |
| [D20260530_004_e2e__shared_auth.md](./D20260530_004_e2e__shared_auth.md) | 2026-05-30 | /flow:e2e | _shared/auth revise_002 (E2E 8/8 keyless mock) | — | 完了 |
| [D20260530_003_tdd__shared_auth_account-linking.md](./D20260530_003_tdd__shared_auth_account-linking.md) | 2026-05-30 | /flow:tdd | _shared/auth account-linking (新規 18, 全 170 green) | — | 完了 |
| [D20260530_002_spec-review__shared_auth.md](./D20260530_002_spec-review__shared_auth.md) | 2026-05-30 | /flow:spec-review | _shared/auth (revise_002 account-linking) | R1〜R8 + D-AUTH-004 | 完了 |
| [D20260530_001_revise__shared_auth_account-linking.md](./D20260530_001_revise__shared_auth_account-linking.md) | 2026-05-30 | /flow:revise | _shared/auth (アカウント連携 + 連携解除＝全削除 + プラポリ是正) | — | 完了 |
| [D20260527_042_release_wiring.md](./D20260527_042_release_wiring.md) | 2026-05-27 | /flow:release→build | 本番 api/+実アダプタ+フロント認証(no-key build) | D20260527-180〜183 | 完了 |
| [D20260527_041_audit_full.md](./D20260527_041_audit_full.md) | 2026-05-27 | /flow:audit | full(Release gate 前、C/H 0・M1・L3) | D20260527-177〜179 | 完了 |
| [D20260527_040_wording_all.md](./D20260527_040_wording_all.md) | 2026-05-27 | /flow:wording | UI 文言校正(3 点)P4.45 gate 通過 | D20260527-176 | 完了 |
| [D20260527_039_legal_paywall_e2e.md](./D20260527_039_legal_paywall_e2e.md) | 2026-05-27 | /flow:e2e | legal ページ(7/7)+ paywall(4/4)+ dev-api 分離 | D20260527-173〜175 | 完了 |
| [D20260527_038_uc3_status_wiring.md](./D20260527_038_uc3_status_wiring.md) | 2026-05-27 | /flow:e2e | questions UC3 状態遷移(3/3 PASS) | D20260527-172 | 完了 |
| [D20260527_037_e2e_remaining.md](./D20260527_037_e2e_remaining.md) | 2026-05-27 | /flow:e2e | investigate/reflection/feedback/export(15/15 PASS) | D20260527-168〜171 | 完了 |
| [D20260527_036_e2e_questions.md](./D20260527_036_e2e_questions.md) | 2026-05-27 | /flow:e2e | questions(4/4 PASS) | D20260527-166〜167 | 完了 |
| [D20260527_035_design_review_full.md](./D20260527_035_design_review_full.md) | 2026-05-27 | /flow:design | review-only(headless GREEN) | D20260527-165 | 完了 |
| [D20260527_034_audit_light.md](./D20260527_034_audit_light.md) | 2026-05-27 | /flow:audit | light(drift reconcile) | D20260527-162〜164 | 完了 |
| [D20260527_033_secure_deps.md](./D20260527_033_secure_deps.md) | 2026-05-27 | /flow:secure | deps(High×1 修正) | D20260527-159〜161 | 完了 |
| [D20260527_032_design_review.md](./D20260527_032_design_review.md) | 2026-05-27 | /flow:design | review-only(部分) | D20260527-157〜158 | 完了 |
| [D20260527_031_tdd_export.md](./D20260527_031_tdd_export.md) | 2026-05-27 | /flow:tdd | export | D20260527-154〜156 | 完了 |
| [D20260527_030_tdd_reflection.md](./D20260527_030_tdd_reflection.md) | 2026-05-27 | /flow:tdd | reflection | D20260527-152〜153 | 完了 |
| [D20260527_029_tdd_investigate.md](./D20260527_029_tdd_investigate.md) | 2026-05-27 | /flow:tdd | investigate | D20260527-149〜151 | 完了 |
| [D20260527_028_tdd_feedback.md](./D20260527_028_tdd_feedback.md) | 2026-05-27 | /flow:tdd | feedback | D20260527-146〜148 | 完了 |
| [D20260527_027_tdd_questions.md](./D20260527_027_tdd_questions.md) | 2026-05-27 | /flow:tdd | questions | D20260527-141〜145 | 完了 |
| [D20260527_026_tdd__shared_service-info.md](./D20260527_026_tdd__shared_service-info.md) | 2026-05-27 | /flow:tdd | _shared/service-info | D20260527-139〜140 | 完了 |
| [D20260527_025_tdd__shared_legal.md](./D20260527_025_tdd__shared_legal.md) | 2026-05-27 | /flow:tdd | _shared/legal | D20260527-136〜138 | 完了 |
| [D20260527_024_tdd__shared_billing.md](./D20260527_024_tdd__shared_billing.md) | 2026-05-27 | /flow:tdd | _shared/billing | D20260527-132〜135 | 完了 |
| [D20260527_023_tdd__shared_ai.md](./D20260527_023_tdd__shared_ai.md) | 2026-05-27 | /flow:tdd | _shared/ai | D20260527-128〜131 | 完了 |
| [D20260527_022_tdd__shared_auth.md](./D20260527_022_tdd__shared_auth.md) | 2026-05-27 | /flow:tdd | _shared/auth | D20260527-123〜127 | 完了 |
| [D20260527_021_tdd__shared_ui.md](./D20260527_021_tdd__shared_ui.md) | 2026-05-27 | /flow:tdd | _shared/ui | D20260527-119〜122 | 完了 |
| [D20260527_020_tdd__shared_db.md](./D20260527_020_tdd__shared_db.md) | 2026-05-27 | /flow:tdd | _shared/db | D20260527-113〜118 | 完了 |
| [D20260527_019_spec-review_whole.md](./D20260527_019_spec-review_whole.md) | 2026-05-27 | /flow:spec-review | whole (統合整合) | D20260527-108〜112 | 完了 |
| [D20260527_018_estimate_refined.md](./D20260527_018_estimate_refined.md) | 2026-05-27 | /flow:estimate | whole (refined) | D20260527-106〜107 | 完了 |
| [D20260527_017_feature_export.md](./D20260527_017_feature_export.md) | 2026-05-27 | /flow:feature | export | D20260527-100〜105 | 完了 |
| [D20260527_016_feature_reflection.md](./D20260527_016_feature_reflection.md) | 2026-05-27 | /flow:feature | reflection | D20260527-094〜099 | 完了 |
| [D20260527_015_feature_investigate.md](./D20260527_015_feature_investigate.md) | 2026-05-27 | /flow:feature | investigate | D20260527-088〜093 | 完了 |
| [D20260527_014_feature_feedback.md](./D20260527_014_feature_feedback.md) | 2026-05-27 | /flow:feature | feedback | D20260527-082〜087 | 完了 |
| [D20260527_013_feature_questions.md](./D20260527_013_feature_questions.md) | 2026-05-27 | /flow:feature | questions | D20260527-076〜081 | 完了 |
| [D20260527_012_feature__shared_service-info.md](./D20260527_012_feature__shared_service-info.md) | 2026-05-27 | /flow:feature | _shared/service-info | D20260527-070〜075 | 完了 |
| [D20260527_011_feature__shared_legal.md](./D20260527_011_feature__shared_legal.md) | 2026-05-27 | /flow:feature | _shared/legal | D20260527-064〜069 | 完了 |
| [D20260527_010_feature__shared_billing.md](./D20260527_010_feature__shared_billing.md) | 2026-05-27 | /flow:feature | _shared/billing | D20260527-058〜063 | 完了 |
| [D20260527_009_feature__shared_ai.md](./D20260527_009_feature__shared_ai.md) | 2026-05-27 | /flow:feature | _shared/ai | D20260527-052〜057 | 完了 |
| [D20260527_008_feature__shared_auth.md](./D20260527_008_feature__shared_auth.md) | 2026-05-27 | /flow:feature | _shared/auth | D20260527-046〜051 | 完了 |
| [D20260527_007_feature__shared_ui.md](./D20260527_007_feature__shared_ui.md) | 2026-05-27 | /flow:feature | _shared/ui | D20260527-041〜045 | 完了 |
| [D20260527_006_feature__shared_db.md](./D20260527_006_feature__shared_db.md) | 2026-05-27 | /flow:feature | _shared/db | D20260527-035〜040 | 完了 |
| [D20260527_005_design_system.md](./D20260527_005_design_system.md) | 2026-05-27 | /flow:design | design-system (NEW) | D20260527-032〜034 | 完了 |
| [D20260527_004_secure_concept.md](./D20260527_004_secure_concept.md) | 2026-05-27 | /flow:secure | concept (design L1) | D20260527-025〜031 | 完了 |
| [D20260527_002_estimate_whole.md](./D20260527_002_estimate_whole.md) | 2026-05-27 | /flow:estimate | whole (rough) | D20260527-022〜023 | 完了 |
| [D20260527_001_concept_initial.md](./D20260527_001_concept_initial.md) | 2026-05-27 | /flow:concept | initial | D20260527-001〜021 | 完了 |

> 注: D20260527_003_resume_continuous.md は /flow:auto(continuous loop)のルーターセッション(D20260527-024)。append-only で進行中、loop 完了時に確定。

## decision_id 索引（grep 用、新しい順）

| ID | command | phase | chosen (短縮) | type | ファイル |
|---|---|---|---|---|---|
| D20260527-183 | build | 決済導線+寄付UI | checkout 結線+寄付 CTA で AUDIT-monetization-001 解消、実 Stripe は release | auto-recommended | D20260527_042_release_wiring.md |
| D20260527-182 | build | フロント認証 | apiFetch トークン付与+keyed/keyless ガード、keyless で E2E green 維持 | auto-recommended | D20260527_042_release_wiring.md |
| D20260527-181 | build | 本番 HTTP 層 | route-api 共通化+実アダプタ4+api/2関数+vercel.json+SDK、O51 バンドル/import 検証 | auto-recommended | D20260527_042_release_wiring.md |
| D20260527-180 | /flow:release→build | 本番配線判断 | 未実装の本番バックエンドを今 no-key でビルド（§4.5.1#0、共通ルーター方式） | explicit-choice | D20260527_042_release_wiring.md |
| D20260527-179 | /flow:audit | drift シュート | Class-A 2 件 reconcile、Medium 寄付UI/Low Upstash は release 委譲、C/H 0 で gate 通過 | auto-recommended | D20260527_041_audit_full.md |
| D20260527-178 | /flow:audit | カテゴリ検査 | full 検出 C0/H0/M1/L3、構造・依存・論点・観点・法務・テスト健全、トレンド改善 | auto-recommended | D20260527_041_audit_full.md |
| D20260527-177 | /flow:audit | 入力収集 | full scope、過去 AUDIT 1件、抑制なし、AI_LOG 40 ファイル | auto-recommended | D20260527_041_audit_full.md |
| D20260527-176 | /flow:wording | 対話校正 | UI 文言 3 点を穏やかに(placeholder×2 + 振り返り集計 reframe、解決率%除去)、EN は単言語 MVP で先送り | explicit-choice | D20260527_040_wording_all.md |
| D20260527-175 | /flow:e2e | テスト基盤 | dev 専用 /api/__reset で共有 pglite の run 間汚染を断つ、全 8 本冪等 | auto-recommended | D20260527_039_legal_paywall_e2e.md |
| D20260527-174 | /flow:e2e | E2E(収益) | 枠消尽→paywall 表示 + O43 価格 CTA 前、実購入は release | auto-recommended | D20260527_039_legal_paywall_e2e.md |
| D20260527-173 | /flow:e2e | ルーティング統合 | main.tsx 軽量ルーティング + LegalPage で /legal/* 表示(宙吊り解消)、E2E 7/7 | auto-recommended | D20260527_039_legal_paywall_e2e.md |
| D20260527-172 | /flow:e2e | HTTP 統合(UC3) | UC3 状態遷移 UI 結線(resolved/mulling)+E2E 3/3、no-key core 取り切り | auto-recommended | D20260527_038_uc3_status_wiring.md |
| D20260527-171 | /flow:e2e | E2E(export) | export 4/4(O43 価格透明性/CSV・JSON DL)、PDF は release | auto-recommended | D20260527_037_e2e_remaining.md |
| D20260527-170 | /flow:e2e | E2E(reflection/feedback) | reflection 3/3(サーバ集計)/ feedback 4/4(匿名) | auto-recommended | D20260527_037_e2e_remaining.md |
| D20260527-169 | /flow:e2e | E2E(investigate) | investigate 4/4(stub AI で無料枠ループ)、paywall は release | auto-recommended | D20260527_037_e2e_remaining.md |
| D20260527-168 | /flow:e2e | HTTP 統合拡張 | dev-api 5 ルート + stub AiProvider + frontend 結線(残り 4 feature) | auto-recommended | D20260527_037_e2e_remaining.md |
| D20260527-118 | /flow:tdd | Phase4 | db SEC-001 eslint ガード(発火確認) | auto-recommended | D20260527_020_tdd__shared_db.md |
| D20260527-117 | /flow:tdd | Phase3 | db consumeFree/credits 原子操作・冪等 | auto-recommended | D20260527_020_tdd__shared_db.md |
| D20260527-116 | /flow:tdd | Phase2 | db ownedRepo/ownedAggregate 所有者強制 | auto-recommended | D20260527_020_tdd__shared_db.md |
| D20260527-115 | /flow:tdd | Phase1 | db client ドライバ非依存 DB 型(Neon/pglite) | auto-recommended | D20260527_020_tdd__shared_db.md |
| D20260527-114 | /flow:tdd | Phase0 | db scaffold(R1 前倒し) | auto-recommended | D20260527_020_tdd__shared_db.md |
| D20260527-113 | /flow:tdd | Step0-2 | 対象1=db + テスト環境 pglite(no-key) | auto-recommended | D20260527_020_tdd__shared_db.md |
| D20260527-112 | /flow:spec-review | Step 5 | R4 rate-limit 共有+master/905×5 生成 | auto-recommended | D20260527_019_spec-review_whole.md |
| D20260527-111 | /flow:spec-review | Step 4 | R3 消費契約 getQuota→AI→成功時 consume(tx,P9) | auto-recommended | D20260527_019_spec-review_whole.md |
| D20260527-110 | /flow:spec-review | Step 4 | R2 db ownedAggregate 追加(P17) | auto-recommended | D20260527_019_spec-review_whole.md |
| D20260527-109 | /flow:spec-review | Step 4 | R1 bootstrap 分割(db Phase0/questions UI shell) | auto-recommended | D20260527_019_spec-review_whole.md |
| D20260527-108 | /flow:spec-review | Step 0-1 | greenfield 統合整合主眼+P1-28 適用 | auto-recommended | D20260527_019_spec-review_whole.md |
| D20260527-107 | /flow:estimate | Step 10.5 | キャリブレ=デフォルト(実績なし)、band ±80% | auto-recommended | D20260527_018_estimate_refined.md |
| D20260527-106 | /flow:estimate | Step 6/11 | refined: Std 171f/10,900 行/14h/1.8M(+118% 行) | auto-recommended | D20260527_018_estimate_refined.md |
| D20260527-105 | /flow:feature | Step 6 | export E2E PDF購入→生成→DL+データ書出+O43 | auto-recommended | D20260527_017_feature_export.md |
| D20260527-104 | /flow:feature | Step 5 | export UNIT_TEST CSV エスケープ+所有者 100% | auto-recommended | D20260527_017_feature_export.md |
| D20260527-103 | /flow:feature | Step 4 | export PLAN 可搬性→PDF生成→画面 3 Phase | auto-recommended | D20260527_017_feature_export.md |
| D20260527-102 | /flow:feature | Step 3 | export SPEC PDF¥100+CSV/JSON+O43+非消費 | auto-recommended | D20260527_017_feature_export.md |
| D20260527-101 | /flow:feature | Step 2 | export タグ feature/auth-required/stateful | auto-recommended | D20260527_017_feature_export.md |
| D20260527-100 | /flow:feature | Step 0 | 連続設計 対象12=export(P4 最後) | auto-recommended | D20260527_017_feature_export.md |
| D20260527-099 | /flow:feature | Step 6 | reflection E2E 表示/period/空状態+L1/L2 | auto-recommended | D20260527_016_feature_reflection.md |
| D20260527-098 | /flow:feature | Step 5 | reflection UNIT_TEST 自分のみ集計 100% | auto-recommended | D20260527_016_feature_reflection.md |
| D20260527-097 | /flow:feature | Step 4 | reflection PLAN aggregate→dashboard 2 Phase | auto-recommended | D20260527_016_feature_reflection.md |
| D20260527-096 | /flow:feature | Step 3 | reflection SPEC 集計+好奇心の地図+煽らない | auto-recommended | D20260527_016_feature_reflection.md |
| D20260527-095 | /flow:feature | Step 2 | reflection タグ feature/auth-required/analytics | auto-recommended | D20260527_016_feature_reflection.md |
| D20260527-094 | /flow:feature | Step 0 | 連続設計 対象11=reflection(P4) | auto-recommended | D20260527_016_feature_reflection.md |
| D20260527-093 | /flow:feature | Step 6 | investigate E2E 調査/memo/paywall(O43)/fallback | auto-recommended | D20260527_015_feature_investigate.md |
| D20260527-092 | /flow:feature | Step 5 | investigate UNIT_TEST 消費整合 100% | auto-recommended | D20260527_015_feature_investigate.md |
| D20260527-091 | /flow:feature | Step 4 | investigate PLAN API+消費→UI→Paywall 3 Phase | auto-recommended | D20260527_015_feature_investigate.md |
| D20260527-090 | /flow:feature | Step 3 | investigate SPEC UC2+消費整合+注記+fallback | auto-recommended | D20260527_015_feature_investigate.md |
| D20260527-089 | /flow:feature | Step 2 | investigate タグ feature/auth-required/analytics | auto-recommended | D20260527_015_feature_investigate.md |
| D20260527-088 | /flow:feature | Step 0 | 連続設計 対象10=investigate(P4 コア有料) | auto-recommended | D20260527_015_feature_investigate.md |
| D20260527-087 | /flow:feature | Step 6 | feedback E2E reaction/bug+視覚 L1/L2 | auto-recommended | D20260527_014_feature_feedback.md |
| D20260527-086 | /flow:feature | Step 5 | feedback UNIT_TEST PII scrub 100%+匿名+レート | auto-recommended | D20260527_014_feature_feedback.md |
| D20260527-085 | /flow:feature | Step 4 | feedback PLAN API+scrub→通知+widget 2 Phase | auto-recommended | D20260527_014_feature_feedback.md |
| D20260527-084 | /flow:feature | Step 3 | feedback SPEC reaction/bug+PII 非保持+自前通知 | auto-recommended | D20260527_014_feature_feedback.md |
| D20260527-083 | /flow:feature | Step 2 | feedback タグ feature/analytics/auth-required | auto-recommended | D20260527_014_feature_feedback.md |
| D20260527-082 | /flow:feature | Step 0 | 連続設計 対象9=feedback(P3) | auto-recommended | D20260527_014_feature_feedback.md |
| D20260527-081 | /flow:feature | Step 6 | questions E2E CRUD+状態+データ引き継ぎ owner+L1/L2 | auto-recommended | D20260527_013_feature_questions.md |
| D20260527-080 | /flow:feature | Step 5 | questions UNIT_TEST 所有者/検証/sanitize/楽観 100% | auto-recommended | D20260527_013_feature_questions.md |
| D20260527-079 | /flow:feature | Step 4 | questions PLAN API→一覧→詳細+Phase3.5 bootstrap | auto-recommended | D20260527_013_feature_questions.md |
| D20260527-078 | /flow:feature | Step 3 | questions SPEC CRUD+状態+楽観 UI+SEC | auto-recommended | D20260527_013_feature_questions.md |
| D20260527-077 | /flow:feature | Step 2 | questions タグ feature/auth-required/stateful | auto-recommended | D20260527_013_feature_questions.md |
| D20260527-076 | /flow:feature | Step 0 | 連続設計 対象8=questions(P3 基盤) | auto-recommended | D20260527_013_feature_questions.md |
| D20260527-075 | /flow:feature | Step 6 | service-info E2E スキップ→契約テスト | auto-recommended | D20260527_012_feature__shared_service-info.md |
| D20260527-074 | /flow:feature | Step 5 | service-info UNIT_TEST 集計+PII 非含有 100% | auto-recommended | D20260527_012_feature__shared_service-info.md |
| D20260527-073 | /flow:feature | Step 4 | service-info PLAN collect→endpoint 2 Phase | auto-recommended | D20260527_012_feature__shared_service-info.md |
| D20260527-072 | /flow:feature | Step 3 | service-info SPEC 最小+PII 非含有+トークン | auto-recommended | D20260527_012_feature__shared_service-info.md |
| D20260527-071 | /flow:feature | Step 2 | service-info タグ cross-cutting/analytics | auto-recommended | D20260527_012_feature__shared_service-info.md |
| D20260527-070 | /flow:feature | Step 0 | 連続設計 対象7=_shared/service-info(P2) | auto-recommended | D20260527_012_feature__shared_service-info.md |
| D20260527-069 | /flow:feature | Step 6 | legal E2E スキップ→購入 E2E に内包 | auto-recommended | D20260527_011_feature__shared_legal.md |
| D20260527-068 | /flow:feature | Step 5 | legal UNIT_TEST 文言+ゲート分岐 100% | auto-recommended | D20260527_011_feature__shared_legal.md |
| D20260527-067 | /flow:feature | Step 4 | legal PLAN ページ+フッタ→ConsentGate 2 Phase | auto-recommended | D20260527_011_feature__shared_legal.md |
| D20260527-066 | /flow:feature | Step 3 | legal SPEC 3書類+同意+公開ゲート | auto-recommended | D20260527_011_feature__shared_legal.md |
| D20260527-065 | /flow:feature | Step 2 | legal タグ cross-cutting(content) | auto-recommended | D20260527_011_feature__shared_legal.md |
| D20260527-064 | /flow:feature | Step 0 | 連続設計 対象6=_shared/legal(P2) | auto-recommended | D20260527_011_feature__shared_legal.md |
| D20260527-063 | /flow:feature | Step 6 | billing E2E スキップ→investigate/export 004 Stripe スタブ | auto-recommended | D20260527_010_feature__shared_billing.md |
| D20260527-062 | /flow:feature | Step 5 | billing UNIT_TEST 実 DB 冪等/超過売りなし 100% | auto-recommended | D20260527_010_feature__shared_billing.md |
| D20260527-061 | /flow:feature | Step 4 | billing PLAN quota→checkout→webhook→inject | auto-recommended | D20260527_010_feature__shared_billing.md |
| D20260527-060 | /flow:feature | Step 3 | billing SPEC 3ストリーム+webhook 冪等+消費順+O43 | auto-recommended | D20260527_010_feature__shared_billing.md |
| D20260527-059 | /flow:feature | Step 2 | billing タグ cross-cutting/auth-required/stateful | auto-recommended | D20260527_010_feature__shared_billing.md |
| D20260527-058 | /flow:feature | Step 0 | 連続設計 対象5=_shared/billing(P2) | auto-recommended | D20260527_010_feature__shared_billing.md |
| D20260527-057 | /flow:feature | Step 6 | ai E2E スキップ→investigate 004 で AI スタブ | auto-recommended | D20260527_009_feature__shared_ai.md |
| D20260527-056 | /flow:feature | Step 5 | ai UNIT_TEST provider mock/SEC-003 100% | auto-recommended | D20260527_009_feature__shared_ai.md |
| D20260527-055 | /flow:feature | Step 4 | ai PLAN scrub/cost→investigate→rate→inject 4 Phase | auto-recommended | D20260527_009_feature__shared_ai.md |
| D20260527-054 | /flow:feature | Step 3 | ai SPEC AiProvider+scrub(SEC-003)+store=false+コスト | auto-recommended | D20260527_009_feature__shared_ai.md |
| D20260527-053 | /flow:feature | Step 2 | ai タグ cross-cutting/analytics/auth-required | auto-recommended | D20260527_009_feature__shared_ai.md |
| D20260527-052 | /flow:feature | Step 0 | 連続設計 対象4=_shared/ai(P2) | auto-recommended | D20260527_009_feature__shared_ai.md |
| D20260527-051 | /flow:feature | Step 6 | auth E2E スキップ→data-handoff は questions 004 | auto-recommended | D20260527_008_feature__shared_auth.md |
| D20260527-050 | /flow:feature | Step 5 | auth UNIT_TEST provider mock+実 DB tx | auto-recommended | D20260527_008_feature__shared_auth.md |
| D20260527-049 | /flow:feature | Step 4 | auth PLAN interface→resolver→guard→link→inject | auto-recommended | D20260527_008_feature__shared_auth.md |
| D20260527-048 | /flow:feature | Step 3 | auth SPEC O22 段階認証+userId 出所(SEC-001) | auto-recommended | D20260527_008_feature__shared_auth.md |
| D20260527-047 | /flow:feature | Step 2 | auth タグ cross-cutting/auth-required/stateful | auto-recommended | D20260527_008_feature__shared_auth.md |
| D20260527-046 | /flow:feature | Step 0 | 連続設計 対象3=_shared/auth(P2) | auto-recommended | D20260527_008_feature__shared_auth.md |
| D20260527-045 | /flow:feature | Step 5 | ui UNIT_TEST role/aria/トークン+E2E スキップ | auto-recommended | D20260527_007_feature__shared_ui.md |
| D20260527-044 | /flow:feature | Step 4 | ui PLAN tokens→primitives→composites 3 Phase | auto-recommended | D20260527_007_feature__shared_ui.md |
| D20260527-043 | /flow:feature | Step 3 | ui SPEC design-system→コンポーネント/O41/O45 | auto-recommended | D20260527_007_feature__shared_ui.md |
| D20260527-042 | /flow:feature | Step 2 | ui タグ=cross-cutting(JA 単言語) | auto-recommended | D20260527_007_feature__shared_ui.md |
| D20260527-041 | /flow:feature | Step 0 | 連続設計 対象2=_shared/ui(P1 基盤) | auto-recommended | D20260527_007_feature__shared_ui.md |
| D20260527-040 | /flow:feature | Step 6 | _shared/db E2E スキップ(cross-cutting) | auto-recommended | D20260527_006_feature__shared_db.md |
| D20260527-039 | /flow:feature | Step 5 | db UNIT_TEST 実 Postgres 基本/所有者強制100% | auto-recommended | D20260527_006_feature__shared_db.md |
| D20260527-038 | /flow:feature | Step 4 | db PLAN schema/owned-repo/4 Phase+lint ガード | auto-recommended | D20260527_006_feature__shared_db.md |
| D20260527-037 | /flow:feature | Step 3 | db SPEC 8 テーブル + ownedRepo(SEC-001) | auto-recommended | D20260527_006_feature__shared_db.md |
| D20260527-036 | /flow:feature | Step 2 | db タグ=cross-cutting/auth-required/stateful | auto-recommended | D20260527_006_feature__shared_db.md |
| D20260527-035 | /flow:feature | Step 0 | 連続設計 対象1=_shared/db(P1 基盤) | auto-recommended | D20260527_006_feature__shared_db.md |
| D20260527-034 | /flow:design | Step 5 | 適用/視覚レビューを実装後へ + SCENARIO Phase2 前進 | auto-recommended | D20260527_005_design_system.md |
| D20260527-033 | /flow:design | Step 2 | design-system.md SoT 生成(トークン/ボイス/レビュー基準) | auto-recommended | D20260527_005_design_system.md |
| D20260527-032 | /flow:design | Step 1 | デザイン方向=A 藍×蜂蜜×生成り(seiji 承認) | explicit-choice | D20260527_005_design_system.md |
| D20260527-031 | /flow:secure | Step 4 | §3.1 NFR 要件化 + 論点-006〜009 + L1 レポート | auto-recommended | D20260527_004_secure_concept.md |
| D20260527-030 | /flow:secure | Step 2.2 | O25 秘密情報=対応済み(注記のみ)+VITE_ 注意 | auto-recommended | D20260527_004_secure_concept.md |
| D20260527-029 | /flow:secure | Step 2.2 | SEC-004 O27 レート制限 High→accepted-as-req | auto-recommended | D20260527_004_secure_concept.md |
| D20260527-028 | /flow:secure | Step 2.2 | SEC-003 O26 PII ログ High(法令)→accepted-as-req | auto-recommended | D20260527_004_secure_concept.md |
| D20260527-027 | /flow:secure | Step 2.2 | SEC-002 O24 入力検証 High→accepted-as-req | auto-recommended | D20260527_004_secure_concept.md |
| D20260527-026 | /flow:secure | Step 2.2 | SEC-001 O23 認可 High→accepted-as-req | auto-recommended | D20260527_004_secure_concept.md |
| D20260527-025 | /flow:secure | Step 0-1 | 入力収集 + PJ 性質=複数/公開/有償/PII/AI/国内 | auto-recommended | D20260527_004_secure_concept.md |
| D20260527-024 | /flow:auto | Step 3 | 反復1 auto-pick=P3 /flow:secure design | auto-recommended | D20260527_003_resume_continuous.md |
| D20260527-023 | /flow:estimate | Step 5/8/9 | NFR 0.5x / Std ~118f ~5K行 ~18h ~1.3M tok | auto-recommended | D20260527_002_estimate_whole.md |
| D20260527-022 | /flow:estimate | Step 10.5 | キャリブレ デフォルト(実績なし) | auto-recommended | D20260527_002_estimate_whole.md |
| D20260527-021 | /flow:concept | Step 7.7 / Git | git init + 初期コミット(main) | auto-recommended | D20260527_001_concept_initial.md |
| D20260527-020 | /flow:concept | Step 7.5 / preferences | すべて更新(Neon 採用+1 等) | auto-recommended | D20260527_001_concept_initial.md |
| D20260527-019 | /flow:concept | Step 5.5 / wants | クリア(履歴コメント残す) | auto-recommended | D20260527_001_concept_initial.md |
| D20260527-018 | /flow:concept | Step 3 / 論点 | (open) service-info スキーマ | open | D20260527_001_concept_initial.md |
| D20260527-017 | /flow:concept | Step 3 / 論点 | (open) feedback-hub 未構築 | open | D20260527_001_concept_initial.md |
| D20260527-016 | /flow:concept | Step 3 / 論点 | (open) 特商法該当範囲 | open | D20260527_001_concept_initial.md |
| D20260527-015 | /flow:concept | Step 3 / 論点 | (open) 匿名生涯枠の具体値 | open | D20260527_001_concept_initial.md |
| D20260527-014 | /flow:concept | Step 3 / 論点 | (open) AI 出典付与方針 | open | D20260527_001_concept_initial.md |
| D20260527-013 | /flow:concept | Step 2 / 公開 | サブドメ + Vercel 完結 | auto-recommended | D20260527_001_concept_initial.md |
| D20260527-012 | /flow:concept | Step 2 / Git | GitHub private / trunk-based | auto-recommended | D20260527_001_concept_initial.md |
| D20260527-011 | /flow:concept | Step 2 / Q12.6 | Sentry + 自前コストログのみ | auto-recommended | D20260527_001_concept_initial.md |
| D20260527-010 | /flow:concept | Step 2 / 無料枠 | 検証済月20/匿名生涯、買い切りゲスト可 | auto-recommended | D20260527_001_concept_initial.md |
| D20260527-009 | /flow:concept | Step 2 / 課金仕様 | 買い切り無期限 | auto-recommended | D20260527_001_concept_initial.md |
| D20260527-008 | /flow:concept | Step 2 / 収益 | 一律 ¥100 の 3 ストリーム | auto-recommended | D20260527_001_concept_initial.md |
| D20260527-007 | /flow:concept | Step 2 / 優先度 | topological sort 結果 | auto-recommended | D20260527_001_concept_initial.md |
| D20260527-006 | /flow:concept | Step 2 / 横断 | _shared 7 フォルダ(ai 追加) | auto-recommended | D20260527_001_concept_initial.md |
| D20260527-005 | /flow:concept | Step 2 / 機能 | questions/investigate/reflection/export/feedback | auto-recommended | D20260527_001_concept_initial.md |
| D20260527-004 | /flow:concept | Step 2 / Q12.5 | 外部 AI を使う | auto-recommended | D20260527_001_concept_initial.md |
| D20260527-003 | /flow:concept | Step 2 / スコープ | 単一ユーザー | auto-recommended | D20260527_001_concept_initial.md |
| D20260527-002 | /flow:concept | Step 2 / Q1-Q10 | wants 確認採用(Neon) | auto-recommended | D20260527_001_concept_initial.md |
| D20260527-001 | /flow:concept | Step 1.7 | preferences 読込(Neon 選好) | auto-recommended | D20260527_001_concept_initial.md |

## Open 論点（chosen_type=open、全期間横断）

| ID | 論点タイトル | 採番セッション | 関連 decision |
|---|---|---|---|
| D20260527-014 | [論点-001] AI 回答の出典・根拠付与の実装方針 | D20260527_001 | depends_on D20260527-004 |
| D20260527-015 | [論点-002] 匿名ゲストの生涯有限枠の具体値 | D20260527_001 | depends_on D20260527-010 |
| D20260527-016 | [論点-003] 特商法表記の該当範囲 | D20260527_001 | depends_on D20260527-008 |
| D20260527-017 | [論点-004] feedback-hub が未構築 | D20260527_001 | — |
| D20260527-018 | [論点-005] service-info スキーマ | D20260527_001 | — |

## Superseded chain（旧 Open → 新解決）

| 旧 ID | 新 ID | 解決日 | 解決セッション |
|---|---|---|---|
| (まだなし) | | | |

<!-- auto-generated-end -->

<!-- user-edit-start -->
(ユーザーが手動で追記したい注記。自動更新で保護される)
<!-- user-edit-end -->
