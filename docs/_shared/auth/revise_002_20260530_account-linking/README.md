# 改修: アカウント連携（マルチデバイス引き継ぎ）+ 連携解除＝全削除 + プラポリ是正

- **issue / slug**: 002 / account-linking
- **実施日**: 2026-05-30
- **対象機能**: ../README.md（_shared/auth）
- **基準 SPEC**: ../001_auth_SPEC.md（+ ../../legal/001_legal_SPEC.md）
- **改修要望**:
  1. アカウント連携すると他デバイスにデータを引き継げる（マルチデバイス）
  2. 連携解除するとデータを全削除する（消去権の行使）
  3. プラポリの「連携された場合は窓口でも開示・訂正・削除に対応」を削除 → 連携ユーザーも**自分でセルフサービス**で行う旨に是正
  - 前提: 全データ削除（消去権）機能は revise_001 で実装済み
- **設計判断（Class C）**: 非破壊「サインアウト」と破壊的「連携解除（＝全削除）」を分ける
- **状態**: 設計完了（実装は /flow:tdd、実 Clerk 配線は /flow:release）

## このフォルダに置くドキュメント

- `001_REVISE_SPEC.md` — 変更仕様書（変更前 vs 変更後）
- `002_REVISE_PLAN.md` — 変更計画書（ファイル変更 + 新規 + 削除）
- `003_REVISE_UNIT_TEST.md` — 単体テスト計画
- `004_REVISE_E2E_TEST.md` — E2E テスト計画
- （`005_REVISE_MIGRATION.md` — スキーマ不変のため不要）
- `101_REVISE_IMPL_REPORT.md` — 実装レポート（`/flow:tdd`）

## 関連

- 過去の改修: ../revise_001_20260529_self-service-delete/
- AI_LOG: ../../../AI_LOG/D20260530_001_revise__shared_auth_account-linking.md
- 高度モデルレビュー: `/flow:spec-review` 推奨
