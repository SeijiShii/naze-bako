# D20260527_039 — 法務ページ結線 + paywall 表示 E2E + dev-api テスト分離

**状態**: 完了
**コマンド**: app 統合(legal routing) + /flow:e2e legal/paywall（§4.5.1#0 no-key 枯渇証明の継続）
**実行日**: 2026-05-27
**対象**: _shared/legal（法務ページ）/ investigate（paywall 表示）/ 横断 dev-api（テスト分離）
**decision 範囲**: D20260527-173〜175

## 主要決定サマリ
- §4.5.1#0 の棚卸しで未結線 no-key UI を 2 件発見・回収:
  1. **法務ページ**: content.ts(privacy/terms/tokushoho)とフッタリンクは在るが SPA ルーティング不在で `/legal/*` が表示されない宙吊り状態 → 公開・有償・国内・PII で必須(O12/O14)。main.tsx に path ベース軽量ルーティング + LegalPage 追加。E2E 7/7
  2. **paywall 表示**: 無料枠 0 → O43 価格透明性導線の実ユーザー状態が未 E2E。枠消尽(20回)→ paywall 表示 + 価格が CTA 前を検証。E2E 4/4(収益モーメント)
- **dev-api テスト分離**: 共有 pglite シングルトンが run 間で**枠消費・行を累積**しテスト汚染（重ねると investigate/status が paywall を引いて落ちる構造）→ dev 専用 `POST /api/__reset`(pglite 作り直し)を追加し全 E2E を clean slate 開始。全 8 本 33 チェックを 2 巡冪等 green
- InfoButton(O41)は app-shell に結線済を確認(対応不要)。ConsentGate は実購入(Stripe)と対で release 判断
- 回帰: unit 122 green / typecheck 0 / lint 0 / build OK

## Decisions
- id: D20260527-173
  command: /flow:e2e(app 統合, legal)
  phase: HTTP/ルーティング統合
  question: 宙吊りの法務ページをどう表示するか
  chosen: main.tsx に path ベース軽量ルーティング(SPA fallback + window.location.pathname)。`/legal/*` は AppShell+LegalPage、それ以外は App。hooks 順序を壊さないため App 上位(Root)で分岐。E2E 7/7
  chosen_type: auto-recommended
  context: SPA に router 無し。販売者情報実値は release Class C(プレースホルダ表示)。
- id: D20260527-174
  command: /flow:e2e(paywall)
  phase: E2E(収益)
  question: 枠 0 → paywall の no-key 検証
  chosen: 枠を API で消尽(20)→ UI で paywall 表示 + O43 価格が CTA 前を検証。実購入(Stripe)は release。4/4
  chosen_type: auto-recommended
  depends_on: D20260527-168
- id: D20260527-175
  command: /flow:e2e(dev-api 分離)
  phase: テスト基盤
  question: 共有 pglite の run 間汚染(枠/行累積)をどう断つか
  chosen: dev 専用 POST /api/__reset(dbPromise=null→getDb 再生成+migrations+seed)。各 E2E 起動前に reset。本番 Functions には存在しない dev-only backdoor。全 8 本冪等 green
  chosen_type: auto-recommended
  depends_on: D20260527-166

## 生成・更新ファイル
- src/main.tsx(Root 軽量ルーティング) + src/features/legal/LegalPage.tsx(新規)
- src/dev-api/server.ts(resetDb + /api/__reset)
- scripts/e2e-legal.mjs / e2e-paywall.mjs(新規) + 既存 6 本に reset 呼び出し追加
- docs/_shared/legal/103_legal_E2E_REPORT.md(新規) / docs/investigate/103(paywall 追記) / AI_LOG INDEX

## 学習・改善
- 共有 in-process DB(pglite シングルトン)で stateful(課金枠/累積行)を扱う E2E は run 間汚染が必然。dev-only reset endpoint + 各 run 冒頭リセットが定石（title 一意化だけでは枠累積を防げない）。
- §4.5.1#0 の no-key 棚卸しは「過去レポートが先送りした core」+「設計上存在するが App 未結線の presentation(grep: 全 .tsx vs App import 差分)」を機械的に洗うと漏れにくい。今回 legal/paywall を回収。残る未結線は ConsentGate(release purchase 対)/capture-fab(design 代替、CaptureSheet で代替済)のみ。
