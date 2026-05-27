# 単体テストレポート: questions

## 実施日時
2026-05-27 13:30 (JST) / Vitest 2.1.9 / pglite(api) + jsdom(UI)

## テスト結果
| # | テストケース | 結果 |
|---|---|---|
| create-1 | タイトルのみで作成 status=unexplored | ✓ |
| create-2 | 空タイトル 400 | ✓ |
| create-3 | タグ11個 400 | ✓ |
| list-1 | 自分の問いのみ・新しい順 | ✓ |
| upd-1 | resolved で resolved_at セット(不変条件) | ✓ |
| upd-2 | resolved→unexplored で resolved_at クリア | ✓ |
| sec-1 | 他人の update は 404 | ✓ |
| sec-2 | 他人の delete は 404 / 本人成功 | ✓ |
| opt-1..3 | 楽観 reducer add/confirm/rollback | ✓ |
| cs-1 | CaptureSheet 入力で送信 | ✓ |
| cs-2 | 空タイトル alert・送信しない | ✓ |
| ql-1 | 0 件は空状態(煽りなし) | ✓ |
| ql-2 | 一覧表示(問い文 h2) | ✓ |

## サマリー
| 項目 | 値 |
|---|---|
| 合計 | 15 / 成功 15 / 失敗 0 / 成功率 100% |
| SEC-001 他人404 + SEC-002 検証 | 100% |
