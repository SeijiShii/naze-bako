# feedback 実装計画書

> **入力**: `./001_feedback_SPEC.md`, `../_shared/{db,auth,ui}/001_*`, `../concept.md` §1.4
> **最終更新**: 2026-05-27

---

## 1. 実装対象ファイル一覧（src/features/feedback/）
| ファイル | 責務 | 依存 | LOC 見積 |
|---|---|---|---|
| `schema.ts` | Zod(reaction/bug、SEC-002) | zod | ~35 |
| `api.ts` | POST /feedback(scrub + 保存 + 通知)+ レート制限 | db, ai(scrubPII 再利用), rate-limit | ~80 |
| `notify.ts` | 運用チャンネル通知(PII なし要約、論点-FB-001) | — | ~45 |
| `FeedbackWidget.tsx` | 控えめウィジェット(reaction + bug パネル) | ui | ~90 |

## 2. 実装 Phase 分割

### Phase 1: API + scrub + 保存
- 対象: `schema.ts` + `api.ts`
- テスト: Zod / **payload PII scrub**(SEC-003)/ user_id 任意(匿名保存)/ レート制限(SEC-004)
- ゴール: 安全に収集できる

### Phase 2: 通知 + ウィジェット
- 対象: `notify.ts` + `FeedbackWidget.tsx`
- テスト: bug は通知(PII なし)/ reaction は集計のみ / ウィジェットが控えめ(常時主張しない)/ honeypot
- ゴール: 1 タップ reaction + bug 報告 UI

> scrubPII は _shared/ai の実装を再利用(重複実装しない)。

## 3. 依存関係順序
```mermaid
graph TD
  Z[schema] --> A[api]
  A --> N[notify]
  A --> W[FeedbackWidget]
```

## 4. 既存ファイルへの影響
| ファイル | 変更 | リスク |
|---|---|---|
| AppShell | FeedbackWidget を常設配置 | 低 |

## 5. 横断フォルダへの追加・変更
| 横断 | 内容 |
|---|---|
| _shared/db | feedback テーブル |
| _shared/ai | scrubPII 再利用 |
| _shared/auth | getAuthContext(匿名可) |

## 6. リスク・注意点
- **SEC-003**: payload と通知本文の両方から PII を除去(テスト必須)。
- **SEC-004**: 匿名公開エンドポイント → IP レート制限 + honeypot(論点-FB-002)。
- **非侵入**: ウィジェットは控えめ。煽らない(charter)。

## 7. 完了の定義（DoD）
- [ ] 全 Phase / カバレッジ 行80 分岐70
- [ ] PII scrub(payload + 通知)green
- [ ] 匿名送信 + レート制限 green
- [ ] E2E(004)green(reaction + bug 送信)
- [ ] 画面実装後 /flow:design --review-only
- [ ] /flow:spec-review 通過

## 8. 更新履歴
| 日付 | 変更概要 | 実行者 |
|---|---|---|
| 2026-05-27 | 初版作成 | /flow:feature |
