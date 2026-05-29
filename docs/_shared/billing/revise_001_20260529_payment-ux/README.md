# 改修: 課金 UX 整理（残り回数表示 + 応援削除）

- **issue / slug**: 001 / payment-ux
- **実施日**: 2026-05-29
- **対象機能**: ../README.md (_shared/billing)
- **基準 SPEC**: ../001_billing_SPEC.md
- **改修要望**: 本番(naze-bako)実機確認で判明した 2 件。
  1. 残り AI 調査回数（無料枠 + 買い切り）が画面で確認できない → 常時表示する。
  2. 課金パスが複数（AI回数買い切り / PDF / 応援）で煩雑 → 「応援」(donation) を削除する。
- **状態**: 設計中

## このフォルダのドキュメント
- `001_REVISE_SPEC.md` — 変更仕様（before/after）
- `002_REVISE_PLAN.md` — 変更計画（変更/新規/削除ファイル）
- `003_REVISE_UNIT_TEST.md` — 単体テスト計画
- `004_REVISE_E2E_TEST.md` — E2E テスト計画
- `005_REVISE_MIGRATION.md` — donations テーブル削除（空・安全）

## 関連
- 高度レビュー: `/flow:spec-review` 任意
- 実装: `/flow:tdd`
