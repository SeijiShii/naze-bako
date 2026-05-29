# investigate 変更計画書（解決済みビュー + 編集メニュー）

> **入力**: 001_REVISE_SPEC / 既存実装
> **最終更新**: 2026-05-29

---

## 1. 既存ファイル変更一覧
| ファイル | 変更内容 | リスク |
|---|---|---|
| `src/features/investigate/InvestigatePanel.tsx` | `status?`/`resolutionNote?` prop 追加 / 初期 view を status で分岐 / "resolved" ビュー（まとめノート + もう1回AIに聞く + まとめを書き換える + 一覧に戻る）/ memo を mode('new'\|'edit') 化（edit=onSummarize で再 resolve、new=onMemo）/ 戻る先を status で判定 | 中 |
| `src/App.tsx` | InvestigatePanel に `key={investigatingQ.id}` `status` `resolutionNote` を渡す | 低 |

## 2. 新規ファイル一覧
- なし（既存に内包）

## 3. 削除ファイル一覧
- なし

## 4. マイグレーション要否
- DB スキーマ/データ/設定: いずれも ❌（不要）

## 5. 実装 Phase 分割
### Phase 1: InvestigatePanel resolved ビュー + memo mode
- status 分岐 + resolved ビュー + 書き換え（edit→onSummarize）+ もう1回AIに聞く（ask）
### Phase 2: App 配線 + key remount
- status/resolutionNote/key を渡す

## 6. 依存関係順序
Panel（UI ロジック）→ App（配線）

## 7. ロールアウト計画
| ステップ | 内容 | 検証 |
|---|---|---|
| 1 | unit(panel)/typecheck/build green | npm test |
| 2 | prebuilt deploy | 実機: 解決済みを開く→まとめノート+編集メニュー / 書き換え保存 / もう1回AIに聞く |

## 8. リスク・注意点
- panel state が問い切替で混ざらないよう `key={q.id}` で remount（必須）。
- 「もう1回AIに聞く」は枠消費（R3）。残数表示が減ることを許容（再調査は実 AI 呼び出し）。

## 9. 完了の定義 (DoD)
- [ ] 解決済みを開くとまとめノート + 編集メニュー
- [ ] 「まとめを書き換える」で resolutionNote 更新（prefill 編集）
- [ ] 「もう1回AIに聞く」で再調査 → 再要約で上書き
- [ ] 未調査は従来 idle（リグレッションなし）
- [ ] unit/build green

## 10. 更新履歴
| 日付 | 変更概要 | 実行者 |
|---|---|---|
| 2026-05-29 | 初版作成 | /flow:revise |
