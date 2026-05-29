# _shared/auth 変更計画書（セルフサービス全データ削除）

> **入力**: 001_REVISE_SPEC / 既存実装
> **最終更新**: 2026-05-29

---

## 1. 既存ファイル変更一覧
| ファイル | 変更内容 | リスク |
|---|---|---|
| `src/server/route-api.ts` | `DELETE /api/me` → deleteAllUserData(db, ctx.userId) → 204 | 中 |
| `src/lib/api-client.ts` | `clearGuestToken()` を追加（localStorage の guest token 破棄） | 低 |
| `src/App.tsx` | `deleteAllData` ハンドラ（DELETE /api/me → clearGuestToken → reload）+ ExportPanel に配線 | 中 |
| `src/features/export/ExportPanel.tsx` | 「全データを削除」Card + 2 段階確認 → onDeleteAll | 中 |
| `src/lib/messages.ts` | 削除導線/確認の文言（catalog） | 低 |
| `src/features/legal/content.ts` | PRIVACY.body をセルフサービス削除/エクスポート文面へ是正 | 低 |

## 2. 新規ファイル一覧
| ファイル | 責務 | LOC |
|---|---|---|
| `src/services/auth/delete-account.ts` | `deleteAllUserData(db, userId)`: user スコープ全テーブル逐次削除（FK 順）| ~30 |
| `src/services/auth/delete-account.test.ts` | 削除で全データ消失・他人データ不変 | ~40 |

## 3. 削除ファイル一覧
- なし

## 4. マイグレーション要否
- DB スキーマ/データ/設定: いずれも ❌（行削除のみ、スキーマ不変）

## 5. 実装 Phase 分割
### Phase 1: サーバ（削除サービス + API）
- delete-account.ts + test / route-api DELETE /api/me
### Phase 2: フロント + 法務
- clearGuestToken / App ハンドラ / ExportPanel 削除 UI + 確認 / messages / content.ts プラポリ

## 6. 依存関係順序
削除サービス → API → フロント配線 → プラポリ文面

## 7. ロールアウト計画
| ステップ | 内容 | 検証 |
|---|---|---|
| 1 | unit(削除サービス)/typecheck/build green | npm test |
| 2 | prebuilt deploy | 本番: 作成→削除 で一覧が空・guest 再発行、プラポリ文面更新 |

## 8. リスク・注意点
- 破壊的操作 → 2 段階確認必須。FK 順序（investigations→questions→...→users）。
- neon-http は tx 非対応 → 逐次削除（部分失敗時は再実行で残りも消える、冪等的）。

## 9. 完了の定義 (DoD)
- [ ] DELETE /api/me で自分の全データ消失（他人は不変）
- [ ] UI 全データ削除 + 2 段階確認 + 削除後 guest token 破棄
- [ ] プラポリがセルフサービス削除/エクスポート文面に
- [ ] unit/build green

## 10. 更新履歴
| 日付 | 変更概要 | 実行者 |
|---|---|---|
| 2026-05-29 | 初版作成 | /flow:revise |
