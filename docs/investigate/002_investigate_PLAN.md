# investigate 実装計画書

> **入力**: `./001_investigate_SPEC.md`, `../_shared/{ai,billing,db,auth,ui}/001_*`, `../questions/001_*`, `../concept.md` §1.4
> **最終更新**: 2026-05-27

---

## 1. 実装対象ファイル一覧（src/features/investigate/）
| ファイル | 責務 | 依存 | LOC 見積 |
|---|---|---|---|
| `schema.ts` | Zod(investigate/memo/summary、SEC-002) | zod | ~40 |
| `api.ts` | investigate/memo/summary(requireUser + 所有 + consume + ai + 記録) | auth, db, ai, billing | ~140 |
| `use-investigate.ts` | 調査実行 + 進捗状態 + 要約保存 | api client | ~90 |
| `InvestigatePanel.tsx` | 「AI に聞く / 自分でメモ」+ AiProgress + 回答 + 要約入力 | ui(AiProgress) | ~130 |
| `Paywall.tsx` | 枠 0 時の買い切り導線(¥100/10 回・O43 早期価格) | ui, billing | ~70 |
| `AnswerView.tsx` | AI 回答 + 概説/出典注記 + 検索語サジェスト(sanitize) | ui | ~70 |

## 2. 実装 Phase 分割

### Phase 1 (RED→GREEN→IMPROVE): API + 消費整合
- 対象: `schema.ts` + `api.ts`
- テスト: 所有確認(SEC-001)/ **AI 成功時のみ consume**(失敗で枠減らさない、論点-INV-002)/ 枠0で402 / memo は枠消費なし
- ゴール: 課金公正な調査 API(tx)

### Phase 2: 調査 UI + 進捗 + 回答表示
- 対象: `use-investigate.ts` + `InvestigatePanel.tsx` + `AnswerView.tsx`
- テスト: AiProgress 段階文言(O45)/ 概説注記 + サジェスト表示 / 出力 sanitize(SEC-002)/ 要約入力 → questions 解決導線
- ゴール: 調べる体験(嘘進捗なし)+ 出力後処理

### Phase 3: Paywall(O43)+ フォールバック
- 対象: `Paywall.tsx`
- テスト: 枠0 → 「100 円で 10 回」を CTA より前に表示(O43)/ 購入後に再開 / AI 失敗 → 「自分でメモ」誘導
- ゴール: 価格透明性 + 機能停止しない

> E2E(004): AI/Stripe をスタブ。実 AI/実課金は /flow:release(B-4)。

## 3. 依存関係順序
```mermaid
graph TD
  Z[schema] --> A[api]
  A --> H[use-investigate]
  H --> P[InvestigatePanel]
  P --> AV[AnswerView]
  P --> PW[Paywall]
```

## 4. 既存ファイルへの影響
| ファイル | 変更 | リスク |
|---|---|---|
| QuestionDetail(questions) | 「AI に聞く/自分でメモ」導線を追加 | 中 |

## 5. 横断フォルダへの追加・変更
| 横断 | 内容 |
|---|---|
| _shared/ai | investigate パイプライン呼び出し |
| _shared/billing | consumeForInvestigation/getQuota/PRICES |
| _shared/db | investigations ownedRepo |

## 6. リスク・注意点
- **消費整合(論点-INV-002)**: AI 成功時のみ consume(tx で記録+消費)。失敗で枠減少させない。
- **O43**: Paywall は「100 円で 10 回」を CTA 前・ファーストビュー内に明示。後出し禁止。
- **SEC-003/004**: prompt scrub・コスト本文非保持(ai 基盤)、AI エンドポイントは厳密レート制限。
- **フォールバック**: AI 失敗で「自分でメモ」へ。機能停止しない。

## 7. 完了の定義（DoD）
- [ ] 全 Phase / カバレッジ 行80 分岐70
- [ ] AI 成功時のみ消費(tx)+ 枠0で402 green
- [ ] O43 早期価格表示 / O45 進捗体験 green
- [ ] sanitize + 概説注記必須 green
- [ ] E2E(004)green(調査 happy + 枠超過 paywall + フォールバック、AI/Stripe スタブ)
- [ ] 画面実装後 /flow:design --review-only(O43/O45 含む視覚レビュー)
- [ ] /flow:spec-review 通過

## 8. 更新履歴
| 日付 | 変更概要 | 実行者 |
|---|---|---|
| 2026-05-27 | 初版作成 | /flow:feature |
