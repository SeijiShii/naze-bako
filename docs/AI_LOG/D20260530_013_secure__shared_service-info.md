# D20260530_013 — /flow:secure _shared/service-info (O48 retrofit 後の L1 再レビュー)

**状態**: 完了
**コマンド**: /flow:secure _shared/service-info (/flow:auto §3.0c release-pre)
**実行日**: 2026-05-30 19:15
**decision 範囲**: D20260530-041〜
**依存**: D20260530_012 (service-info retrofit 実装) / SECURITY_DEPS_20260530

## サマリ
- 新エンドポイント `GET /api/hub/service-info` の L1 設計レビュー。**Critical 0 / High 0 / Medium 0 / Low 2**。
- O23/O24/O25/O26(legal_required) 対応済み。Low 2 = O27 rate limit 専用なし（認証+キャッシュ+安価401で許容）+ 非定数時間比較（高エントロピー秘密で非現実的）。
- deps 変更なし（package.json/lock 不変）→ L4 再スキャン不要、SECURITY_DEPS_20260530 有効（prod CVE 0）。
- §8 論点登録 0。release-pre security gate 通過。

## Decisions

- id: D20260530-041
  question: 新 endpoint /api/hub/service-info の L1 脆弱性照合
  chosen: Critical/High 0。O23(共通秘密+fail-safe401)/O24(GET無入力)/O25(env非ハードコード)/O26(集計のみPII非含・テスト検証) 対応済
  chosen_type: auto-recommended
  context: O48 retrofit の新認証サーフェス。集計値のみ返却で所有者分離は非該当

- id: D20260530-042
  question: O27 レート制限 + 非定数時間比較の扱い
  chosen: 両者 Low で注記（論点化せず）。緩和=シークレット認証+60sキャッシュ+安価401 / 高エントロピー秘密。release ブロッカーにしない
  chosen_type: auto-recommended
  context: severity Low < threshold medium。将来 revise で IP limit/timingSafeEqual 任意検討

- id: D20260530-043
  question: L4 依存再スキャン要否
  chosen: 不要。retrofit で lockfile 変更なし。SECURITY_DEPS_20260530（prod runtime CVE 0）有効
  chosen_type: auto-recommended
  context: 新規 dep 追加なし

## 生成・更新ファイル
- docs/_shared/service-info/901_service-info_SECURITY_REVIEW.md（新規）
- docs/AI_LOG/D20260530_013_secure__shared_service-info.md（本ファイル）

## 学習・改善
- 新エンドポイント追加時の secure は「認証/入力/秘密/PII/レート」を観点に L1 のみで十分（deps 不変なら L4 skip）。release-pre security gate がこれで fresh 化。
