# reflection 実装計画書

> **入力**: `./001_reflection_SPEC.md`, `../questions/001_*`, `../_shared/{db,auth,ui}/001_*`, `../concept.md` §1.4
> **最終更新**: 2026-05-27

---

## 1. 実装対象ファイル一覧（src/features/reflection/）
| ファイル | 責務 | 依存 | LOC 見積 |
|---|---|---|---|
| `aggregate.ts` | 集計クエリ(totals/resolveRate/themes/timeline、user_id 強制) | db | ~90 |
| `api.ts` | GET /reflection(requireUser + aggregate) | auth, aggregate | ~50 |
| `use-reflection.ts` | 期間切替 + データ取得 | api client | ~50 |
| `ReflectionDashboard.tsx` | ダッシュボード(穏やかな可視化) | ui | ~110 |
| `charts/*.tsx` | 自作 SVG/CSS バー(timeline/themes、論点-REF-002) | ui(トークン) | ~40×2 |

## 2. 実装 Phase 分割

### Phase 1 (RED→GREEN→IMPROVE): 集計
- 対象: `aggregate.ts` + `api.ts`
- テスト: totals/resolveRate/themes/timeline が正しい / **user_id 強制で自分のみ集計**(SEC-001)/ period(month/year)
- ゴール: 正確で安全な集計

### Phase 2: ダッシュボード + 可視化
- 対象: `use-reflection.ts` + `ReflectionDashboard.tsx` + charts
- テスト: 期間切替 / 空状態(咎めない)/ **競争/煽り要素なし** / トークン追従の可視化
- ゴール: 穏やかな振り返り体験

> E2E(004): read-only のため軽量(表示 + 空状態 + 視覚 L1/L2)。

## 3. 依存関係順序
```mermaid
graph TD
  AG[aggregate] --> A[api]
  A --> H[use-reflection]
  H --> D[ReflectionDashboard]
  CH[charts] --> D
```

## 4. 既存ファイルへの影響
| ファイル | 変更 | リスク |
|---|---|---|
| ナビ/AppShell | 振り返りタブ追加 | 低 |

## 5. 横断フォルダへの追加・変更
| 横断 | 内容 |
|---|---|
| _shared/db | questions 集計 read(user_id 強制ヘルパ) |

## 6. リスク・注意点
- **SEC-001**: 集計クエリも user_id 強制(他人データ混入ゼロ、テスト必須)。
- **穏やかさ**: 競争/ランキング/「溜まってます」を出さない(charter)。空状態も咎めない。
- **可視化**: MVP は自作 SVG/CSS(トークン追従、軽量・世界観統一、論点-REF-002)。

## 7. 完了の定義（DoD）
- [ ] 全 Phase / カバレッジ 行80 分岐70
- [ ] SEC-001 自分のみ集計 green
- [ ] 空状態が咎めない / 煽り要素なし
- [ ] E2E(004)green(表示 + 空状態 + 視覚 L1/L2)
- [ ] 画面実装後 /flow:design --review-only
- [ ] /flow:spec-review 通過

## 8. 更新履歴
| 日付 | 変更概要 | 実行者 |
|---|---|---|
| 2026-05-27 | 初版作成 | /flow:feature |
