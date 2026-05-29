# investigate 変更計画書（AI 短いまとめドラフト prefill）

> **入力**: 001_REVISE_SPEC / 既存実装
> **最終更新**: 2026-05-29

---

## 1. 既存ファイル変更一覧
| ファイル | 変更内容 | リスク |
|---|---|---|
| `src/services/ai/investigate.ts` | プロンプトラッパ（まとめ+解説指示）+ 応答パース（short/body 分離）+ `summaryDraft` を InvestigateOk に追加 | 中 |
| `src/features/investigate/api.ts` | InvestigateApiResult(ok) に `summaryDraft` 追加・返却 | 低 |
| `src/features/investigate/InvestigatePanel.tsx` | AnswerView に `summaryDraft` 渡す | 低 |
| `src/features/investigate/AnswerView.tsx` | `summaryDraft?` prop → 要約 textarea の初期値（編集可） | 低 |
| `src/dev-api/server.ts` | stub AI 応答を「まとめ: …\n\n解説…」形式に（dev/E2E で prefill 確認） | 低 |

## 2. 新規ファイル一覧
| ファイル | 責務 | LOC |
|---|---|---|
| （なし。既存に内包） | — | — |

## 3. 削除ファイル一覧
- なし

## 4. マイグレーション要否
- DB スキーマ変更: ❌ / データ変換: ❌ / 設定変更: ❌（不要）

## 5. 実装 Phase 分割
### Phase 1: AI 層（プロンプト + パース + summaryDraft）
- investigate.ts + ai test（パース正常/マーカー無しフォールバック）
### Phase 2: API + UI prefill
- api.ts summaryDraft 返却 + AnswerView 初期値 + InvestigatePanel 配線 + stub 更新

## 6. 依存関係順序
AI 層（型 + パース）→ api 返却 → UI prefill

## 7. ロールアウト計画
| ステップ | 内容 | 検証 |
|---|---|---|
| 1 | unit/typecheck/build green | npm test |
| 2 | prebuilt deploy | 本番 investigate で summaryDraft 返却 + 実機で要約欄に下書き |

## 8. リスク・注意点
- AI がフォーマットに従わない場合 → summaryDraft='' フォールバック（UX は従来=空欄）。実害なし。
- プロンプト変更で解説内容が変わりうるが品質は維持（短い要約 + 解説）。

## 9. 完了の定義 (DoD)
- [ ] investigate が summaryDraft を返す（マーカーパース）
- [ ] 要約欄に下書き prefill + 編集可
- [ ] マーカー無しで従来挙動（空欄）に安全フォールバック
- [ ] unit/E2E green

## 10. 更新履歴
| 日付 | 変更概要 | 実行者 |
|---|---|---|
| 2026-05-29 | 初版作成 | /flow:revise |
