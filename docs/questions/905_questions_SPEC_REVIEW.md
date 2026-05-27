<!-- auto-generated-start -->
# 設計レビュー — questions

**レビュー日**: 2026-05-27 / **モード**: auto-pick / **マスター**: `../SPEC_REVIEW_20260527.md`

## サマリー
- 仕様明確性 / 認可(SEC-001 ownedRepo) / 楽観 UI / 状態遷移 / E2E(データ引き継ぎ owner): OK
- **指摘 [R1] (High)**: app/api bootstrap の実装順序。ツール雛形は db Phase 0 へ前倒し、questions は **UI app shell に限定**。
  - 反映: `002_PLAN` Phase 3.5 を UI 限定に narrow(`<!-- spec-review R1 -->`)。
- 再利用: ownedRepo(db)を import、二重実装なし(P3/P19 OK)。

## 設計判断ログ
| # | 項目 | 結論 | type |
|---|---|---|---|
| R1 | bootstrap 配置 | ツール=db Phase0 / UI shell=本 feature | auto-recommended |

## 次のステップ
- `/flow:tdd questions`(ただし実装順では db→ui→auth→…→questions)。
<!-- auto-generated-end -->
