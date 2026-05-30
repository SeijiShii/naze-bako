# なんで?の貯金箱 開発シナリオ

**最終更新**: 2026-05-27
**生成元**: /flow:concept (初回) / /flow:scenario (更新)
**シナリオ種別**: 新規 MVP 立ち上げ（auto-pick: §1.2 新規 MVP + §4.7 公開予定あり + UI あり）

> 本ファイルは AI が「次に何をすべきか」を判断する際の参照ドキュメント。
> `/flow:auto` および引数空起動された各 flow コマンドが本ファイルを Read する。
> §5 現在地カーソルは flow コマンドが auto-generated 範囲で書き換える。それ以外はユーザー編集可。

---

## 1. ゴール

ふと浮かんだ「なんでだろう?」を 1 タップで貯め、後で AI/自分と調べて「分かったこと」を残す好奇心ノートを、無料枠 + 一律 ¥100 課金(AI 買い切り/PDF/投げ銭)で個人開発・公開する。MVP 1〜2 ヶ月、単一ユーザー。

## 2. 進行フェーズ

1. **Phase 1: 概念設計** — concept.md + SCENARIO.md 確定
2. **Phase 1.5: デザインシステム** — concept からデザイン SoT を導出 + スタイル基盤適用。`/flow:design` (O39)
3. **Phase 2: 機能設計** — concept §1.3 優先度順に SPEC + PLAN + UNIT_TEST + E2E_TEST 生成
4. **Phase 3: 実装** — TDD で各機能を実装。画面実装後に視覚デザインレビュー(Design gate)
5. **Phase 4: 公開準備** — audit + secure(deps) + 法務書類(特商法含む) + PR
6. **Phase 5: 公開後運用** — claim 受付 / fix / revise の循環

## 3. 各フェーズで使う flow コマンド + 期待アーティファクト + 完了ゲート

### Phase 1: 概念設計
- 主コマンド: `/flow:concept` (初回 NEW) ✅ 完了
- セキュア: `/flow:secure --phase=design --scope=concept`
- 見積 (1 回目): `/flow:estimate`
- 完了ゲート: concept.md 全節 / secure §1 Critical/High クローズ / 初回見積生成

### Phase 1.5: デザインシステム (UI を持つため)
- 主コマンド: `/flow:design`
- 期待: `docs/design/design-system.md`(穏やか・知的・好奇心アクセント、§4.9 由来)+ スタイル基盤適用
- 完了ゲート: design-system 生成 + トークン反映

### Phase 2: 機能設計
- 主コマンド: `/flow:feature <target>` (優先度順: db→ui→auth/ai/billing/legal/service-info→questions/feedback→investigate/reflection/export)
- セキュア (各機能): `/flow:secure --phase=design --scope=feature_<target>`
- 見積 (2 回目): 最初の 1 feature 完了直後に再キャリブレ
- 完了ゲート: 全機能 001〜004 生成 / Critical/High 解決

### Phase 3: 実装
- 主コマンド: `/flow:tdd` (連続実装モード)
- セキュア: `/flow:secure --phase=pre-impl` / `--phase=deps`(依存追加時)
- 完了ゲート: 全機能 101/102 生成 / 全テスト通過

### Phase 4: 公開準備
- 主コマンド: `/flow:audit`
- セキュア (最終): `/flow:secure --phase=deps` + `security-review`
- 法務: 特商法表記(有償役務販売)・プラポリ・利用規約を公開前に整備(論点-003)
- PR: `/flow:pr` (or `/dev-pr`)
- 完了ゲート: PR マージ + 本番デプロイ

### Phase 5: 公開後運用 (循環)
- バグ報告 → `/flow:claim` → `/flow:fix` or `/flow:revise` → `/flow:tdd` → PR

## 4. 分岐ルール (発生イベント別)

| イベント | 切替先コマンド | 戻り先 |
|---|---|---|
| Critical/High SEC finding 検知 | `/flow:revise` or `/flow:fix` | 元の Phase に復帰 |
| ユーザークレーム受領 | `/flow:claim` で判定 | 判定結果のコマンド |
| 設計 drift 検知 (audit) | `/flow:revise` | 元の Phase に復帰 |
| 依存ライブラリ Critical CVE | `/flow:fix` | 元の Phase に復帰 |
| AI コストが想定超過 | §4.6.7 縮退(無料枠回数↓/安価モデル固定) | 通常運用 |

## 5. 現在地カーソル

<!-- AUTO-GENERATED:BEGIN scenario-cursor -->
- 現在フェーズ: **Phase 5 (公開後運用)** — 一度本番デプロイ済(naze-bako.vercel.app、commit 1782efc)+ O22 ゲスト認証実装で本番 401 解消済。以降は claim/fix/revise の改修循環フェーズ
- 進行中ターゲット: なし（直近の改修 _shared/auth account-linking が unit+E2E green まで完了）
- 最終更新セッション: D20260530_005_audit_standard（§3.0c 鮮度監査）+ D20260530_003/004（account-linking tdd/e2e）
- 最終更新時刻: 2026-05-30
- 完了フェーズ: [Phase 1 概念設計, Phase 1.5 デザインシステム, Phase 2 機能設計, Phase 3 実装(unit+E2E+視覚), **Phase 4 公開準備(audit/secure/法務/本番配線)**, **Phase 4 初回本番デプロイ**]
  - 初期構築: 全 12 対象 unit(122 tests)+ E2E gate(8 本 33 チェック)+ 視覚レビュー green + 本番配線(route-api 共有/実アダプタ/api ハンドラ/vercel.json)+ O37 CI/dependabot。初回 prod デプロイ + O22 ゲスト認証 + neon-http tx degrade で本番ハッピーパス通過
  - **Phase 5 post-launch 改修波 (2026-05-29〜30、すべて landed)**:
    - billing payment-ux: 残り調査回数の常時表示 + 応援(donation)削除（revise_001、実装+デプロイ済）
    - investigate: AI 短いまとめ prefill / 「AIを使わずにまとめる」+ 入力UI / 解決済みに「まとめノート」表示+編集 / 「もやもや」状態廃止（2 状態化）
    - feedback: 「ご意見」に閉じる導線 + お礼トースト（claim C20260529-001）
    - _shared/auth self-service-delete: セルフサービス全データ削除(消去権) + プラポリ是正（revise_001）
    - **_shared/auth account-linking（revise_002、本波の最新）**: 連携解除＝全削除 service / link R5 unique衝突ガード / POST /api/auth/link(SEC-001) / 連携・サインアウト・連携解除 UI + App 配線シーム。**unit(新規18, 全170 green)+ E2E(8/8, keyless mock account)** 完了
  - 鮮度: AUDIT_20260530_0940（standard）= Critical/High 0、検出は本 §5 の鮮度ドリフト 1 のみ（本更新で解消）。require 観点 O22/O48/O56/legal/SEC 実装済
- **live 化判定（2026-05-30 /flow:release で SoT② 実 read 確定、CF-20260528-011）**: `vercel env pull` の prefix 確認で **Clerk は本番 live 化済**（`CLERK_SECRET_KEY=sk_live_*` / `VITE_CLERK_PUBLISHABLE_KEY=pk_live_*`）+ DATABASE_URL/OPENAI/GUEST_TOKEN_SECRET/SERVICE_INFO_TOKEN 設定済。**Stripe は本番未設定**（`vercel env ls production` に不在）= 一律¥100 課金フローが本番で 500（課金は lazy 化で他 EP に非伝播）。**SCENARIO の旧「Clerk dev instance」記述は stale だったため本更新で訂正**。
- **残作業（リリース工程・Class C/B、人間必須）**:
  1. **account-linking Phase 4（実 Clerk 配線）= コード実装済（333a843、2026-05-30）** + **verified クレーム確定方式（40e183b）**: `clerk-account.tsx`/main.tsx KeyedRoot 配線。`isVerified` 判定は Clerk session token の `{verified:true}` クレーム（email 値は naze-bako で不使用＝PII を JWT に載せない）。**① Clerk dashboard の verified クレーム付与＝ユーザー実施済（2026-05-30）**。残: ② 再デプロイ ③ 実機マルチデバイス引き継ぎ/連携解除目視（004 §4 E2E-LINK-2）
  2. **Stripe 本番設定（課金有効化）**: ユーザー判断で**今回パス**（2026-05-30）。有効化時は Stripe live キー(`sk_live_`/`whsec_`)を `.env.production.local` に FILL → sync → 再デプロイ（実課金 B-4）
  3. ~~**特商法 販売者情報の実値**（論点-003）~~ → **確定済（079b837）**: 販売事業者=四伊清司 / 連絡先=quadii.shii@gmail.com。所在地・電話は請求時開示方式。
  4. ~~**O48 service-info**~~ → **retrofit 済（09eadc1、2026-05-30、AUDIT-perspective-001 シューティング）**: 未配線+旧契約を `GET /api/hub/service-info` + 共通秘密 `HUB_SERVICE_INFO_SECRET` + MAU 自己申告へ。full unit 177 green。**残: 本番 env に `HUB_SERVICE_INFO_SECRET` を設定**（旧 `SERVICE_INFO_TOKEN` 値を流用可、Class C/B = redeploy 時）
  5. **再デプロイ（Class B、残る主作業）**: 本番 1782efc 以降 **約30 commits 未デプロイ**（post-launch 改修波 + account-linking + keyed/verified 配線 + 特商法 + O48 retrofit）。`ENV_FILE=.env.production.local bash scripts/deploy-prod.sh`（Build Output API + esbuild + `--prebuilt`、Class B 明示確認）+ `HUB_SERVICE_INFO_SECRET` を vercel env に追加
- **鮮度（release-pre 必須監査 2026-05-30 通過、CF-20260528-009）**: **AUDIT_20260530_1917（full、C/H/M/L 0、現 HEAD、O48 シューティング後 clean）** + service-info 901 SECURITY_REVIEW（C/H 0）+ SECURITY_DEPS_20260530（本番出荷物 CVE 0、deps 不変）。audit+secure 両者 fresh → P4.7 Release gate 進行可
- セキュリティ: SEC-001〜004 実装済(unit)。SEC-003 Sentry beforeSend / SEC-004 Upstash アダプタは release 配線
- 各 feature の未決論点: concept §8 論点-001〜005 resolved/partial、006〜009 accepted-as-requirement。論点-003(特商法販売者情報)=**確定済(2026-05-30)**。release 待ち=論点-AUTH-004(連携解除時 Clerk 本体破棄)
<!-- AUTO-GENERATED:END scenario-cursor -->

## 6. 変更履歴

- 2026-05-27: /flow:concept で初回生成(新規 MVP 立ち上げシナリオ、auto-pick)
- 2026-05-27: /flow:secure design L1 完了(High×4 を §3.1 NFR 要件化)→ Phase 1 ゲート充足
- 2026-05-27: /flow:design で design-system.md 生成(方向A 藍×蜂蜜)→ Phase 1.5 完了、カーソルを Phase 2 へ前進
- 2026-05-27: /flow:feature 連続設計モードで全 12 対象(横断7+機能5)の設計 4 文書を生成 → Phase 2 完了、カーソルを Phase 3 へ前進
- 2026-05-27: /flow:tdd 連続実装で全 12 対象 unit 完了(122 tests)+ secure deps(drizzle High 修正)+ audit light(drift reconcile)→ §5 を Phase 3 unit 完了へ更新
- 2026-05-30: /flow:scenario --update で §5 を **Phase 5 公開後運用** へ reconcile（AUDIT_20260530_0940 検出の鮮度ドリフトをシュート）。初回本番デプロイ済 + post-launch 改修波(payment-ux/investigate×4/feedback/self-service-delete/account-linking)を反映。account-linking は unit+E2E green、Phase4 実 Clerk 配線 + 特商法販売者情報 + live キー確認が release 残作業（decision_id=D20260530-019）
