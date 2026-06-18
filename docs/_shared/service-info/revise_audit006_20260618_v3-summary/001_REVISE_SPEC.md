# 001 REVISE SPEC — service-info O48 v3 summary 追従

## 背景 / 問題
AUDIT_20260617_1528 (#4 require 観点) が O48 service-info 契約 drift を検出:
`src/services/service-info/collect.ts` が `schemaVersion: 1` のまま、O48 v3 (2026-06-10, CF-20260610-004) で必須化された `summary` フィールドを露出していない。showcase (givers.work) のサービス一覧は producer 自己申告の `summary` を read して「名称だけでなく何のサービスか」を表示するため、未露出だと naze-bako は名称のみ表示になる。

## 変更仕様
1. `ServiceInfo` 契約を v3 へ:
   - `schemaVersion: 1` → `schemaVersion: 3`
   - `summary?: string` を追加 (1-2 文・~120 字・O38 一般向け・技術用語なし)
2. `summary` 値 = concept §1 主要ユースケースから導出した固定文（集計成否に依存しない静的値ゆえ ok / degraded 両経路で露出）:
   > ふと浮かんだ「なんで?」を1タップで貯めて、落ち着いたら自分やAIと一緒に調べ、「分かったこと」を一言で残す好奇心ノートです。
3. `route.ts` (handleHubServiceInfo) は `collectServiceInfo` の戻り値を verbatim 返すため配線変更不要 (summary は自動で body に流れる)。

## 非対象 (out of scope)
- consumer 側 (service-hub `/api/public/status` の summary サブセット配信 + showcase 一覧 UI) の追従 = O63 / service-hub PJ の責務 (本 PJ は producer のみ、O48 は HUB を skip_if)。

## 後方互換
HUB/showcase は v1/v2 (summary 無し) を完全許容。schemaVersion 変更は additive で破壊なし。
