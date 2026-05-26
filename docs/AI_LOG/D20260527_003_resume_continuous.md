# D20260527_003 — /flow:auto (continuous)

**状態**: 進行中
**コマンド**: /flow:auto (デフォルト = continuous loop)
**開始**: 2026-05-27
**対象 PJ**: naze-bako (なんで?の貯金箱)

> 薄いルーター。検知 + auto-pick + Skill 自動 invoke + シナリオ完了まで反復。編集は行わない。

---

## 照合結果 (Step 0-2)

- **secure findings (concept §8)**: open Critical/High = 0 件 (secure --phase=design 未実施のため findings 自体まだ無し)
- **L1 中断/進行中セッション**: 0 件 (D20260527_001 concept / D20260527_002 estimate ともに 完了)
- **L2 INDEX 整合性**: 全フォルダ「設計前」、design dir 不在、feature 設計 0 件 — 不整合なし
- **SCENARIO §5 カーソル**: Phase 1 進行中、次推奨 = /flow:secure --phase=design --scope=concept → /flow:design

---

## decision ログ (append-only)

- id: D20260527-024
  question: /flow:auto 反復1 の auto-pick (Phase 1 完了ゲート)
  chosen: /flow:secure --phase=design --scope=concept
  chosen_type: auto-recommended
  context: |
    優先度判定 = P3 (シナリオ進行が止まっている)。
    P1 (SEC open) ✗ / P2 (中断) ✗ → P3。
    SCENARIO §3 Phase 1 完了ゲート「secure §1 Critical/High クローズ」未充足。
    §5 が明示する次推奨コマンドと一致。Class A (AI_LOG tracked、可逆) のため無確認で auto-invoke。
