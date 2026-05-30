# AI_LOG: D20260530_008 secure product-wide

**状態**: 完了
**コマンド**: /flow:secure（--phase=all 相当、release-pre）
**起動経緯**: /flow:auto §3.0c release-pre 必須監査（CF-20260528-009）— full audit clean に続く secure。P4.7 Release gate 評価前の最終 deps + 新 endpoint L1 再評価
**対象**: なんで?の貯金箱（プロダクト全体）
**開始**: 2026-05-30 12:11
**完了**: 2026-05-30 12:12

## サマリ
- PJ 性質: 複数ユーザー / 公開 / 有償 / 個人情報あり / AI あり / 国内（concept §1 確定済を採用）
- L4 deps: 全ツリー Critical 0/High 6/Moderate 12（2026-05-27 と一致、lockfile 不変）。**本番 runtime（--omit=dev）= 0 件**。High 6 は @vercel/node devDep transitive、accepted 継続
- L1 設計再評価: 新 endpoint POST /api/auth/link は SEC-001 準拠（anon userId ctx 限定 / body 不信頼 / 検証済セッション subject / 401 fallback）。新規 SEC finding なし
- §8: SEC-001〜004（論点-006〜009）全 accepted-as-requirement・実装済。open Critical/High SEC dispatch 0、_pending seed 0
- release-pre secure 判定 = ✅ PASS
- レポート: docs/SECURITY_DEPS_20260530.md

## Decisions

- id: D20260530-023
  question: release-pre secure のスコープ（前回 secure 以降の変更検出）
  chosen: lockfile 不変だが §3.0c release-pre 必須として deps 再スキャン + post-launch 新 endpoint（/api/auth/link）の L1 設計再評価を実行
  chosen_type: auto-recommended
  context: release は最終ゲート、最新コードに対し audit + secure を 1 回通す（CF-20260528-009）

- id: D20260530-024
  question: npm audit High 6 件（dev-only）の扱い
  chosen: accepted 継続。本番出荷物（--omit=dev）= 0 件で攻撃面ゼロ、fix は @vercel/node v4 semver-major で release 直前のビルド不安定化リスク。2026-05-27 の accepted-risk 判断を維持
  chosen_type: auto-recommended
  context: dispatched-to-* でなく accepted（dev-only・非出荷）。lockfile 不変で状況変化なし

- id: D20260530-025
  question: 新 endpoint /api/auth/link の SEC-001 適合
  chosen: 準拠と判定。匿名 userId は ctx.userId のみ、body user_id 不信頼、accountClerkId は検証済セッション(linkVerify)由来、未設定/無効は 401。R5 unique 衝突は no-op 解決。新規 finding なし
  chosen_type: auto-recommended
  context: spec-review R6/R5 と整合、§3.1 SEC-001 NFR 充足

## 生成・更新ファイル
- docs/SECURITY_DEPS_20260530.md（新規）
- docs/AI_LOG/D20260530_008_secure_product-wide.md（本ファイル）
- docs/AI_LOG/INDEX.md（auto-generated 範囲再生成）

## 学習・改善
- 特になし（deps 状況は 2026-05-27 と不変、検出パターン安定）
