# investigate E2E テスト計画

> **入力**: `./001_investigate_SPEC.md`, `../concept.md` §1.1 UC2
> **最終更新**: 2026-05-27
> **実行**: `/flow:e2e investigate`（Playwright headless = Class A）。**AI/Stripe はスタブ**。

---

## 1. ユーザージャーニー
| シナリオ ID | 前提 | 操作 | 期待 |
|---|---|---|---|
| INV-S1 (happy) | 枠あり・問いあり | 「AI に聞く」 | AiProgress 段階表示 → 回答(概説注記+サジェスト)→ 要約入力 → 解決導線 |
| INV-S2 (memo) | — | 「自分でメモ」 | AI 不使用で要約記録、枠不変 |
| INV-S3 (paywall) | 枠0 | 「AI に聞く」 | **「100 円で 10 回」を CTA 前に明示**(O43)→ 購入(スタブ)→ 再開 |
| INV-S4 (fallback) | AI スタブ失敗 | 「AI に聞く」 | 「自分でメモ」へ誘導、**枠が減らない**(消費整合) |

## 2. 環境要件
| 項目 | 要件 |
|---|---|
| ブラウザ | Chromium / WebKit |
| 認証 | テストアカウント(枠あり/0 を seed で制御) |
| 外部 | AI=スタブ応答 / Stripe=スタブ webhook(購入後 credit 付与) |

## 3. データセットアップ
- Seed: 問い数件、枠状態(あり/0)、クレジット(0/あり)。
- Cleanup: investigations / ai_usage / credits truncate。

## 4. タグ別追加シナリオ
- analytics: investigation に cost/tokens が積算される(値は固定 mock)。

## 5. レイアウト・ビジュアル検証（O34、O43/O45 重点）
### 5.1 Level 1
| シナリオ | スクショ |
|---|---|
| 調査回答画面 | `investigate-answer.png` |
| Paywall | `investigate-paywall.png` |
| AI 進捗中 | `investigate-progress.png` |
### 5.2 Level 2
| # | 要件 | アサーション |
|---|---|---|
| L2-1 | **価格透明性(O43)**: 「100 円で 10 回」が購入 CTA より前・ファーストビュー内 | 価格要素の y < CTA の y |
| L2-2 | **進捗体験(O45)**: 段階文言要素が表示(素のスピナーでない) | progress に phase ラベル存在 |
| L2-3 | 概説/出典注記が回答に併記 | disclaimer 要素存在 |
### 5.3 Level 3: AI Vision
- Paywall は課金勧奨画面のため、`/flow:design --review-only`(O43 チェック、Class A)で視覚確認。Vision API(B-4)は使わない。
### 5.4 採用 Level: L1 ✅ / L2 ✅(O43/O45 重点)/ L3 ❌(design レビュー代替)

## 6. 期待 KPI
| 指標 | 目標 |
|---|---|
| シナリオ成功率 | 100% |
| O43 価格前出し | pass |
| 消費整合(失敗で減らない) | pass |

## 7. 更新履歴
| 日付 | 変更概要 | 実行者 |
|---|---|---|
| 2026-05-27 | 初版作成(調査+memo+paywall O43+fallback、視覚 L1/L2 O43/O45) | /flow:feature |
