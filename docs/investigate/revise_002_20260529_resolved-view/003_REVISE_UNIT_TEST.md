# investigate 単体テスト計画（解決済みビュー）

> **入力**: 001/002 + 既存 investigate-ui テスト
> **最終更新**: 2026-05-29

---

## 1. 追加テストケース
### 1.1 正常系
| ID | 対象 | 入力 | 期待 |
|---|---|---|---|
| R1 | InvestigatePanel status=resolved | resolutionNote="青い理由" | 「まとめノート」+ 本文 + 「もう1回AIに聞く」「まとめを書き換える」ボタン表示（調査開始ボタンは出ない） |
| R2 | 「まとめを書き換える」 | resolutionNote prefill → 編集 → 保存 | onSummarize に編集後テキスト |
| R3 | 「もう1回AIに聞く」 | クリック | onInvestigate 呼び出し（loading→answer） |

### 1.2 異常系/境界
| ID | 対象 | 条件 | 期待 |
|---|---|---|---|
| R4 | status=unexplored | — | 従来 idle（AI に聞く / AIを使わずにまとめる）。resolved ビューは出ない |

## 2. 修正テストケース
- なし（既存 AnswerView/memo テストは不変）

## 3. 削除テストケース
- なし

## 4. リグレッション強化
- 未調査 idle UI（AI に聞く / AIを使わずにまとめる / 一覧に戻る）不変。
- memo（AIを使わずにまとめる）new フローの onMemo 呼び出し不変。

## 5. Mock 方針差分
- InvestigatePanel テストに status/resolutionNote props を渡すケース追加。

## 6. カバレッジ目標
| 種別 | 目標 |
|---|---|
| 行 | 80%（既存継承）|

## 7. 更新履歴
| 日付 | 変更概要 | 実行者 |
|---|---|---|
| 2026-05-29 | 初版作成 | /flow:revise |
