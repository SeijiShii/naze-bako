# _shared/legal 実装計画書

> **入力**: `./001_legal_SPEC.md`, `../../concept.md` §9 / §1.4
> **最終更新**: 2026-05-27

---

## 1. 実装対象ファイル一覧

| ファイル | 責務 | 依存 | LOC 見積 |
|---|---|---|---|
| `docs/_shared/legal/drafts/privacy.md` | プラポリ原稿(第三者提供=AI 明示) | — | content |
| `docs/_shared/legal/drafts/terms.md` | 利用規約原稿(AI 免責/禁止事項) | — | content |
| `docs/_shared/legal/drafts/tokushoho.md` | 特商法表記原稿(販売者情報は本人入力) | — | content |
| `src/features/legal/pages/*.tsx`(or routes) | `/legal/*` ページ(原稿をレンダリング) | _shared/ui | ~40×3 |
| `src/features/legal/ConsentGate.tsx` | 課金/サインアップ同意 UI + ゲート | _shared/ui, billing | ~70 |
| `src/components/legal-footer.tsx` | フッタ法務リンク | _shared/ui | ~25 |
| `src/features/legal/consent.ts` | 同意状態(MVP は最小: localStorage or users フラグ) | — | ~40 |

## 2. 実装 Phase 分割

### Phase 1: 法務ページ + フッタ
- 対象: drafts/* + pages + legal-footer
- テスト: 3 ページが公開ルートで表示 / フッタにリンク存在 / AI 第三者提供・返金原則不可の文言が含まれる
- ゴール: 法務文書が公開導線に乗る

### Phase 2: ConsentGate + 公開ゲート
- 対象: ConsentGate + consent.ts
- テスト: 課金前に同意未取得ならブロック / **特商法未整備で有料機能を出さない**(論点-BILL-003 連動) / 同意後に通過
- ゴール: 同意なき課金を防ぐ + 法務未整備での有料公開を防ぐ

> E2E スキップ(cross-cutting)。同意ゲートは billing/investigate の購入 E2E に内包。

## 3. 依存関係順序
```mermaid
graph TD
  D[drafts content] --> P[/legal pages]
  P --> F[legal-footer]
  C[consent.ts] --> CG[ConsentGate]
  CG --> Gate[有料機能 公開ゲート]
```

## 4. 既存ファイルへの影響
| ファイル | 変更 | リスク |
|---|---|---|
| 課金導線(billing/investigate/export) | ConsentGate を前段に挿入 | 低〜中(導線変更) |

## 5. 横断フォルダへの追加・変更
| 横断 | 内容 |
|---|---|
| _shared/billing | 特商法・同意が有料機能公開の前提(ゲート連動) |

## 6. リスク・注意点
- **公開ゲート**: 特商法未整備のまま有料機能を出さない(論点-BILL-003/LEGAL-001)。投げ銭のみ先行は可(運営者情報明示)。
- **販売者情報は本人入力(Class C)**: 住所/連絡先は seiji が提供。AI は雛形まで。
- **正確性優先**: 法務文言は平易化(O38)より正確性を優先。テンプレ + 自前修正(論点-LEGAL-002)。

## 7. 完了の定義（DoD）
- [ ] 3 法務ページ公開 + フッタリンク
- [ ] ConsentGate が同意なき課金をブロック
- [ ] 特商法未整備で有料機能が出ない公開ゲート
- [ ] AI 第三者提供・返金原則不可の明示
- [ ] /flow:spec-review 通過

## 8. 更新履歴
| 日付 | 変更概要 | 実行者 |
|---|---|---|
| 2026-05-27 | 初版作成 | /flow:feature |
