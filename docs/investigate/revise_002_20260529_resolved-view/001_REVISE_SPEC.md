# investigate 変更仕様書（解決済みの問いに「まとめノート」表示 + 編集メニュー）

> **改修種別**: 機能拡張
> **issue / slug**: 002 / resolved-view
> **基準 SPEC**: `../001_investigate_SPEC.md`
> **最終更新**: 2026-05-29
> **タグ**: stateful, auth-required(guest 含む)

---

## 1. 変更概要

解決済み（status=resolved）の問いを開いても未解決と同じ調査開始 UI（AI に聞く / AIを使わずにまとめる / 一覧に戻る）が出る。解決済みは保存済みの**まとめノート（resolutionNote）を表示**し、編集メニュー（**もう1回AIに聞く** / **まとめを書き換える**）を出す。InvestigatePanel を status で分岐。

## 2. 変更前 vs 変更後

### 2.1 UC 変更
| UC ID | 変更前 | 変更後 | 理由 |
|---|---|---|---|
| 解決済みの問いを開く | 未調査と同じ調査開始 UI | まとめノート表示 + 編集メニュー（もう1回AIに聞く / まとめを書き換える / 一覧に戻る） | 既に答えがあるのに再調査 UI は不自然 |

### 2.2 入出力変更
| 対象 | 変更前 | 変更後 | 互換性 |
|---|---|---|---|
| InvestigatePanel props | questionTitle/onInvestigate/onMemo/onPurchase/onSummarize/onBack | `status?` `resolutionNote?` を追加（resolved 分岐用） | 追加のみ（後方互換、未指定=従来 idle） |
| まとめ書き換え保存 | — | onSummarize(newNote) で resolutionNote 更新（再 resolve） | 既存 onSummarize 再利用 |

### 2.3 データモデル変更
| エンティティ | 変更内容 | マイグレーション要否 |
|---|---|---|
| なし（resolutionNote/status は既存） | — | 不要 |

### 2.4 バリデーション・エラー変更
- なし（既存 update バリデーションを再利用）。

## 3. 影響範囲
| 対象 | 影響度 | 説明 |
|---|---|---|
| investigate(InvestigatePanel) | 高 | resolved ビュー + 編集メニュー追加 |
| App.tsx | 中 | status/resolutionNote を渡す + key で問いごと remount |

## 4. 後方互換性
- **互換維持**: ✅（props 追加のみ。status 未指定=従来 idle 挙動）。

## 5. ロールバック方針
- **コード revert で戻せる**: ✅（純フロント、DB 変更なし）。

## 6. リリース戦略
- 一括（小規模）。prebuilt deploy。

## 7. 詳細仕様（新仕様）

### 7.1 詳細 UC
- 解決済みを開く → **resolved ビュー**: 「まとめノート」見出し + resolutionNote 本文（空なら控えめ表記）+ ボタン:
  - **もう1回AIに聞く** → AI 調査フロー（ask）。回答後に再要約 → resolutionNote 上書き更新。
  - **まとめを書き換える** → 要約入力欄を resolutionNote で prefill → 保存（onSummarize で再 resolve、resolutionNote 更新）。
  - **一覧に戻る** → onBack。
- 未調査を開く → 従来の idle UI（変更なし）。

### 7.2 入出力
- App: `<InvestigatePanel key={q.id} status={q.status} resolutionNote={q.resolutionNote} ... />`。
- 「まとめを書き換える」保存 = onSummarize(text)（resolutionNote 更新 + status=resolved 維持）。
- 「もう1回AIに聞く」= 既存 onInvestigate（枠消費・R3 は通常通り）。

### 7.3 データモデル
- 変更なし。

### 7.4 バリデーション・エラー
- 既存 update（resolutionNote）バリデーション再利用。AI 再調査失敗時は既存フォールバック。

### 7.5 機能固有 NFR + 連携
- 「もう1回AIに聞く」は通常の investigate と同じく無料枠/クレジットを消費（R3）。残数表示も更新。

## 8. タグ別追加項目
- stateful: panel state は問いごとに `key` で remount しリセット（解決済み↔未調査の切替で状態が混ざらない）。

## 9. 未決事項
- 現時点で論点なし (2026-05-29)。

## 10. 更新履歴
| 日付 | 変更概要 | 実行者 |
|---|---|---|
| 2026-05-29 | 初版作成 | /flow:revise |
