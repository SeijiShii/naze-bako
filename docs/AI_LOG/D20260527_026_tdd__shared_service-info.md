# D20260527_026 — /flow:tdd _shared/service-info（連続実装 対象7）

**状態**: 完了
**コマンド**: /flow:tdd（連続実装モード、P2 _shared/service-info）
**実行日**: 2026-05-27
**対象**: _shared/service-info（cross-cutting, P2）
**decision 範囲**: D20260527-139〜140

## 主要決定サマリ
- collectServiceInfo(users/questions/investigations 集計、PII 非含=集計値のみ SEC-003)
- handler(SERVICE_INFO_TOKEN 認証=未設定は常に 401 安全側、cacheMs キャッシュで高頻度 pull 抑制)
- errors は Sentry(外部)、ここは件数 0 固定。HTTP 配線/レート制限は app-shell
- 73 tests GREEN(累計)。**P1+P2 横断基盤 7/7 完了**

## Decisions
- id: D20260527-139
  command: /flow:tdd
  phase: Step0.3/Phase1
  question: 次対象 + collect
  chosen: _shared/service-info。collectServiceInfo(集計、PII 非含)。errors は Sentry。
  chosen_type: auto-recommended
- id: D20260527-140
  command: /flow:tdd
  phase: Phase2
  question: handler(認証+キャッシュ)
  chosen: トークン認証(未設定は 401 安全側)+ cacheMs キャッシュ。pglite テスト。
  chosen_type: auto-recommended
  depends_on: D20260527-139

## 生成・更新ファイル
- src/services/service-info/{collect,handler}.ts + service-info.test.ts
- docs/_shared/service-info/101 + 102 + INDEX / docs/INDEX / AI_LOG INDEX

## 学習・改善
- なし。集計レスポンスの PII 非含を「JSON に clerk/問い文が現れない」テストで担保。
