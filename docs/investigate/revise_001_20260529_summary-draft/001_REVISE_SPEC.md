# investigate 変更仕様書（AI 短いまとめドラフトの prefill）

> **改修種別**: 機能拡張
> **issue / slug**: 001 / summary-draft
> **基準 SPEC**: `../001_investigate_SPEC.md`
> **最終更新**: 2026-05-29
> **タグ**: auth-required(guest 含む), stateful

---

## 1. 変更概要

AI 調査の回答は長くなりがちで、現状「自分でまとめる（user_summary）」欄は**空欄から記入**する。
1 回の investigate クエリで AI が「**短いまとめ（1〜2 文の要約ドラフト）**」も同時に生成し、
要約入力欄に**下書きとして prefill**、ユーザーが編集して確定する。最終的に残るのは
自分の言葉のまとめ、というコンセプト（O42/自分で要約）は維持しつつ、白紙からの記入負担を下げる。

## 2. 変更前 vs 変更後

### 2.1 UC 変更
| UC ID | 変更前 | 変更後 | 理由 |
|---|---|---|---|
| AI 調査 → まとめ | 長い解説のみ。要約欄は空欄から記入 | 解説 + 短いまとめドラフトを同時取得。要約欄にドラフトを prefill（編集可） | 記入負担↓、自分の言葉化は維持 |

### 2.2 入出力変更
| 対象 | 変更前 | 変更後 | 互換性 |
|---|---|---|---|
| AI プロンプト | 素の問いを送信 | 「短いまとめ→空行→解説」形式を指示するラッパに変更 | 内部のみ |
| InvestigateOk | response/searchHints/... | `summaryDraft: string` を追加 | 追加のみ（後方互換） |
| InvestigateApiResult(ok) | response/searchHints/source/... | `summaryDraft` 追加 | 追加のみ |
| AnswerView props | response/searchHints/onSummarize | `summaryDraft?` 追加（要約欄初期値） | 追加のみ |

### 2.3 データモデル変更
| エンティティ | 変更内容 | マイグレーション要否 |
|---|---|---|
| （なし。summaryDraft は表示用 transient。確定後のユーザー編集値が従来通り resolutionNote/user_summary に入る） | — | 不要 |

### 2.4 バリデーション・エラー変更
| 対象 | 変更前 | 変更後 |
|---|---|---|
| AI 出力パース | 全文を body | 「まとめ:」マーカーで short/body 分離。マーカー無しは summaryDraft='' にフォールバック（後方互換） |

## 3. 影響範囲
| 対象 | 影響度 | 説明 |
|---|---|---|
| investigate | 高 | AI パイプライン + パネル + 要約欄 |
| _shared/ai | 中 | investigate.ts プロンプト + 結果型 |
| dev-api stub | 低 | stub 応答にマーカー付与（dev/E2E で prefill 確認可） |

## 4. 後方互換性
- **互換維持**: ✅（全て追加。マーカー無し AI 応答は summaryDraft='' = 従来挙動）
- 既存 investigation 記録・消費契約（R3）は不変。

## 5. ロールバック方針
- **コード revert で戻せる**: ✅（純コード変更、DB 変更なし）

## 6. リリース戦略
- **方式**: 一括（小規模・フラグ不要）。prebuilt deploy。

## 7. 詳細仕様（新仕様）

### 7.1 詳細 UC
1. ユーザーが「AI に聞く」→ investigate 実行。
2. AI が「まとめ: <1〜2 文>」+ 空行 + 解説 を返す。
3. サーバが short/body に分離。AnswerView が解説を表示し、要約欄に short を prefill。
4. ユーザーが要約欄を編集 → 「まとめを残す」で resolved + resolutionNote（従来通り）。

### 7.2 入出力
- プロンプト（静的指示 + scrub 済み問い）: 「まず1〜2文の短いまとめを『まとめ:』に続けて書き、空行のあと、やさしい解説を続けてください」。
- パース: `/^\s*まとめ[:：]\s*(...)\n\s*\n(...)$/`。マーカー無し→summaryDraft='' / body=全文。
- maxOutputTokens=800 維持（短いまとめ込みでも十分）。コスト微増のみ（追加 API 呼び出しなし、1 クエリで両方）。

### 7.3 データモデル
- 変更なし。

### 7.4 バリデーション・エラー
- AI 失敗時のフォールバックは不変。summaryDraft はパース失敗で空 = 安全。

### 7.5 機能固有 NFR + 連携
- PII scrub は問い側のみ（不変、SEC-003）。

## 8. タグ別追加項目
- auth-required(guest): 変更なし（消費契約・認証は不変）。

## 9. 未決事項
- 現時点で論点なし (2026-05-29)。

## 10. 更新履歴
| 日付 | 変更概要 | 実行者 |
|---|---|---|
| 2026-05-29 | 初版作成 | /flow:revise |
