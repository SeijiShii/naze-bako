# investigate 単体テスト計画（まとめドラフト）

> **入力**: 001/002 + 既存 ai/investigate テスト
> **最終更新**: 2026-05-29

---

## 1. 追加テストケース
### 1.1 正常系
| ID | 対象 | 入力(AI text) | 期待 |
|---|---|---|---|
| S1 | investigate パース | "まとめ: 短い要約。\n\n長い解説…" | summaryDraft="短い要約。" / response に解説 + disclaimer |
| S2 | investigate | 全角コロン「まとめ：…」 | 同様に分離 |

### 1.2 異常系/境界
| ID | 対象 | 条件 | 期待 |
|---|---|---|---|
| S3 | マーカー無し AI text | "ただの解説のみ" | summaryDraft="" / response=全文（後方互換） |
| S4 | provider error | throw | 従来通り fallback（summaryDraft 関与なし） |

## 2. 修正テストケース
| ID | 対象 | 修正前 | 修正後 |
|---|---|---|---|
| C1 | 既存 investigate ok テスト | response のみ検証 | summaryDraft フィールド存在も許容（追加） |

## 3. 削除テストケース
- なし

## 4. リグレッション強化
- buildDisclaimer / searchHints 抽出は body に対して不変。
- 消費契約(R3)・PII scrub 不変。

## 5. Mock 方針差分
- mock AiProvider.complete が「まとめ:」付き text を返すケースを追加。

## 6. カバレッジ目標
| 種別 | 目標 |
|---|---|
| 行 | 80%（既存継承）|

## 7. 更新履歴
| 日付 | 変更概要 | 実行者 |
|---|---|---|
| 2026-05-29 | 初版作成 | /flow:revise |
