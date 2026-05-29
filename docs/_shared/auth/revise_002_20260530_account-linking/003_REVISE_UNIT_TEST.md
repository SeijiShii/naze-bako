# _shared/auth 単体テスト計画（アカウント連携・連携解除＝全削除・プラポリ是正）

> **入力**: `./001_REVISE_SPEC.md`, `./002_REVISE_PLAN.md`, Step 2 で読んだ既存テスト（delete-account.test / auth.test / guest-token.test / legal.test）
> **最終更新**: 2026-05-30

---

## 1. 追加テストケース

### 1.1 正常系
| ID | 対象 | 入力 | 期待出力 |
|---|---|---|---|
| L1 | `linkAnonymousToAccount`（既存・再確認） | 匿名 userId + clerkAccountId | 同一 users.id を昇格（is_verified=true, clerk_user_id 差し替え）、子データ user_id 不変、mergedUserId 返却 |
| L2 | マルチデバイス resolve | 連携済 clerk subject で別セッション resolve | 同一 users.id を解決＝同一データ参照（引き継ぎ成立） |
| L3 | `POST /api/auth/link` | 認証後 subject + 解決済み匿名 userId | linkAnonymousToAccount を起動、ボディ user_id は無視（SEC-001） |
| U1 | `unlinkAccount`（連携解除＝全削除） | 連携済 ctx.userId | `deleteAllUserData(ctx.userId)` が呼ばれ全子データ + users 行削除 → ローカル破棄シグナル |
| S1 | サインアウト（非破壊） | 連携済セッション | Clerk `signOut()` 呼び出し + ローカルトークン破棄、**deleteAllUserData は呼ばれない**（データ保持） |
| P1 | プラポリ文言 | PRIVACY.body | 「窓口でも…対応します」を含まない / 「セルフサービス」「連携解除」を含む |

### 1.2 異常系
| ID | 対象 | 失敗条件 | 期待振る舞い |
|---|---|---|---|
| U2 | unlinkAccount | 未認証（ctx.userId なし） | 401、削除実行されない |
| U3 | unlinkAccount | DELETE 失敗（DB エラー） | エラー伝播、ローカル破棄/サインアウトに進まない（中途半端な状態回避） |
| S2 | サインアウト | Clerk signOut 失敗 | エラー表示、ローカル状態は維持（破壊しない） |
| L4 | POST /api/auth/link | 未認証 | 401、昇格されない |

### 1.3 境界値
| ID | 対象 | 境界 | 期待振る舞い |
|---|---|---|---|
| U4 | unlinkAccount 冪等 | データ 0 件のユーザーで再実行 | 0 行削除でも成功（既存 deleteAllUserData の冪等性継承） |
| L5 | 連携の冪等 | 既に同一アカウント連携済ユーザーで再連携 | alreadyLinked=true の no-op（既存 linkAnonymousToAccount 冪等） |

## 2. 修正テストケース
| ID | 対象 | 修正前 | 修正後 | 理由 |
|---|---|---|---|---|
| LG1 | `legal.test.tsx` プラポリ文言 | 「連携された場合は窓口で対応」を許容/アサート | 当該文が**無い**ことをアサート + セルフサービス文言の存在 | §2.2 プラポリ是正 |

## 3. 削除テストケース
| ID | 対象 | 削除理由 |
|---|---|---|
| （なし） | — | 既存 delete-account D1-D4 / auth resolve / guest-token は全維持 |

## 4. リグレッション強化
- 既存 `delete-account.test`（D1-D4: 自分の全データ消去・他人不変・FK 順序・SEC-001）を**全維持**。unlinkAccount は内部で deleteAllUserData を呼ぶため D1-D4 を間接的に再保証。
- 既存 `auth.test`（resolve 3 + context/requireUser 4 + handoff 2）維持。
- サインアウトが deleteAllUserData を**呼ばない**ことを明示テスト（破壊/非破壊の混同を防ぐ回帰ガード）。

## 5. Mock 方針差分
| 対象 | 前回 | 今回 | 理由 |
|---|---|---|---|
| AuthProvider | mock 注入（O35） | 継続。signOut/unlink も mock provider 経由でテスト | 実 Clerk 非依存でロジック検証 |
| api-client（DELETE /api/me） | 実呼び出し or mock | unlink テストでは deleteAllUserData/DELETE を spy | 全削除呼び出しの検証 |

## 6. カバレッジ目標
| 種別 | 目標 | 根拠 |
|---|---|---|
| 行 | 80% | 既存継承 |
| 分岐 | 70% | 既存継承（破壊/非破壊分岐を必ずカバー） |

## 7. 更新履歴
| 日付 | 変更概要 | 実行者 |
|---|---|---|
| 2026-05-30 | 初版作成 | /flow:revise |
