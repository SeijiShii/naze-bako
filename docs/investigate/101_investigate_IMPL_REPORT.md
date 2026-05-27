# 実装レポート: investigate

## 実装日時
2026-05-27 14:25 (JST) / モード: feature (連続実装 対象10, コア有料ループ)

## 変更一覧
- `api.ts`: investigateQuestion(所有者404→getQuota 事前(0 で paywall, AI 非呼出)→ai.investigate→成功時のみ consume+記録 tx, R3)。AI 失敗は非消費フォールバック、稀レースは absorbed(運営負担・非課金)。memoQuestion(AI 不使用・枠不変)。prompt は scrubPII 保存(SEC-003)
- `Paywall.tsx`: O43 価格透明性(「100 円で 10 回」を購入 CTA より前)
- `AnswerView.tsx`: 回答 + 概説注記 + 検索ヒント + 自分の言葉要約導線
- `src/db/repositories/index.ts`: withTx 再エクスポート(features の tx 整合)

## 実装計画からの差分
| 項目 | 内容 |
|---|---|
| 設計判断 | R3 消費契約を実装(getQuota→AI→成功時 consume tx)。稀レースは absorbed source で回答提供・非課金 |
| 省略(委譲) | HTTP handler + 実 AI provider + 実課金は release/統合。InvestigatePanel の全結線・E2E は /flow:e2e(004, AI/Stripe スタブ) |

## PR Description
### タイトル
investigate: コア有料ループ(AI 調査 + 消費整合 R3 + O43/O45)
### 概要
問いを AI と調べる中核。所有者強制・枠/クレジット消費(成功時のみ tx)・概説注記・要約導線・Paywall(価格前出し)・フォールバック。
### テスト
- 10 件 GREEN(api 8 + UI 2)。typecheck ✓ / lint ✓
