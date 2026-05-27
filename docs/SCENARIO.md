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
- 現在フェーズ: Phase 2 (機能設計) 完了 → Phase 3 (実装) 着手前
- 進行中ターゲット: なし（全 12 対象 001〜004 設計済。横断7 + 機能5）
- 最終更新セッション: D20260527_017_feature_export
- 最終更新時刻: 2026-05-27
- 完了フェーズ: [Phase 1 概念設計, Phase 1.5 デザインシステム, Phase 2 機能設計]
  - Phase 1 ゲート: concept 全節 ✅ / secure design L1(High×4 §3.1 NFR)✅ / 初回見積 ✅
  - Phase 1.5 ゲート: design-system.md 生成 ✅ / トークン反映は実装後
  - Phase 2 ゲート: 全 12 対象 設計 4 文書生成 ✅(cross-cutting は E2E スキップ)
- 次の推奨コマンド: /flow:estimate(refined 再校正) → /flow:spec-review(各 feature 設計レビュー、P3.7) → /flow:tdd(Phase 3 連続実装)
- 見積: initial(rough) 済 → 全設計完了につき refined へ再校正(SCENARIO §3、estimate 2 回目)
- セキュリティ要件展開済: SEC-001 ownedRepo 所有者強制 / SEC-002 Zod+sanitize+CSV エスケープ / SEC-003 PII scrub+ログ非保持 / SEC-004 レート制限（各 SPEC に反映）
- 各 feature の未決論点: 各 SPEC §8 に登録(Q/INV/EXP/REF/AUTH/BILL/AI/LEGAL/SVC/DB/UI-系)。実装着手時に確定
<!-- AUTO-GENERATED:END scenario-cursor -->

## 6. 変更履歴

- 2026-05-27: /flow:concept で初回生成(新規 MVP 立ち上げシナリオ、auto-pick)
- 2026-05-27: /flow:secure design L1 完了(High×4 を §3.1 NFR 要件化)→ Phase 1 ゲート充足
- 2026-05-27: /flow:design で design-system.md 生成(方向A 藍×蜂蜜)→ Phase 1.5 完了、カーソルを Phase 2 へ前進
- 2026-05-27: /flow:feature 連続設計モードで全 12 対象(横断7+機能5)の設計 4 文書を生成 → Phase 2 完了、カーソルを Phase 3 へ前進
