# export 実装計画書

> **入力**: `./001_export_SPEC.md`, `../_shared/{billing,db,auth,ui}/001_*`, `../questions/001_*`, `../concept.md` §1.4 / §4.7.5
> **最終更新**: 2026-05-27

---

## 1. 実装対象ファイル一覧（src/features/export/）
| ファイル | 責務 | 依存 | LOC 見積 |
|---|---|---|---|
| `data-export.ts` | CSV/JSON 出力(**CSV インジェクションエスケープ**、SEC-002) | db | ~70 |
| `pdf-builder.ts` | 問い/答え → PDF(世界観テンプレ、論点-EXP-001) | (PDF レンダラ) | ~110 |
| `api.ts` | pdf/checkout・pdf/:id・data(requireUser + 所有 + billing) | auth, db, billing | ~100 |
| `ExportPanel.tsx` | エクスポート画面(PDF 購入導線 O43 + データ書き出し) | ui | ~90 |
| `pdf-purchase-handler.ts` | webhook 後の生成トリガ(billing 連携) | billing webhook | ~50 |

## 2. 実装 Phase 分割

### Phase 1 (RED→GREEN→IMPROVE): データ可搬性 + 安全出力
- 対象: `data-export.ts`
- テスト: CSV/JSON 出力 / **CSV インジェクション(`= + - @`)エスケープ**(SEC-002)/ 自分のデータのみ(SEC-001)
- ゴール: 安全な無料データ持ち出し(ロックインしない)

### Phase 2: PDF 生成 + 購入連携
- 対象: `pdf-builder.ts` + `pdf-purchase-handler.ts` + `api.ts`
- テスト: 未購入で 402(O43 導線)/ webhook 後に generated + export_url / **生成失敗で購入消費しない**(再生成可)/ 所有者のみ取得(SEC-001)
- ゴール: 課金公正な PDF 書き出し

### Phase 3: エクスポート画面(O43)
- 対象: `ExportPanel.tsx`
- テスト: 「¥100 で好奇心ノート」を CTA 前に明示(O43)/ データ書き出しボタン / 生成待ち表示
- ゴール: 透明な購入 + 可搬性 UI

> E2E(004): Stripe スタブ。実課金は /flow:release(B-4)。PDF 生成はローカルで検証。

## 3. 依存関係順序
```mermaid
graph TD
  DE[data-export] --> A[api]
  PB[pdf-builder] --> PH[pdf-purchase-handler]
  PH --> A
  A --> EP[ExportPanel]
```

## 4. 既存ファイルへの影響
| ファイル | 変更 | リスク |
|---|---|---|
| billing webhook | pdf 種別で生成トリガ | 中(連携) |

## 5. 横断フォルダへの追加・変更
| 横断 | 内容 |
|---|---|
| _shared/billing | PDF 購入 checkout/webhook/pdf_purchase |
| _shared/db | pdf_purchases/questions(ownedRepo) |

## 6. リスク・注意点
- **SEC-002**: CSV エスケープ + PDF へのユーザーコンテンツ安全埋め込み(テスト必須)。
- **課金公正**: 生成失敗で購入を無駄にしない(generated まで再試行、論点と整合)。
- **Functions 制約**: PDF 生成が重い場合は非同期 + 通知(論点-EXP-001)。
- **プライバシー**: 署名付き URL + 期限 + 所有者のみ(論点-EXP-002、SEC-001)。

## 7. 完了の定義（DoD）
- [ ] 全 Phase / カバレッジ 行80 分岐70
- [ ] CSV エスケープ(SEC-002)+ 自分のみ出力(SEC-001)green
- [ ] 未購入402 + 生成失敗で非消費 + 所有者のみ取得 green
- [ ] O43 早期価格表示 green
- [ ] E2E(004)green(PDF 購入(スタブ)→生成→DL + データ書き出し)
- [ ] 画面実装後 /flow:design --review-only(O43 含む)
- [ ] /flow:spec-review 通過

## 8. 更新履歴
| 日付 | 変更概要 | 実行者 |
|---|---|---|
| 2026-05-27 | 初版作成 | /flow:feature |
