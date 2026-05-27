# _shared/auth 実装計画書

> **入力**: `./001_auth_SPEC.md`, `../db/001_db_SPEC.md`, `../../concept.md` §1.4 / §4.3 / §6
> **最終更新**: 2026-05-27

---

## 1. 実装対象ファイル一覧

| ファイル | 責務 | 依存 | LOC 見積 |
|---|---|---|---|
| `src/services/auth/auth-provider.ts` | `AuthProvider` interface(検証/解決/連携の抽象) | — | ~40 |
| `src/services/auth/clerk-provider.ts` | 実装版 `ClerkAuthProvider`(最終 Phase で inject) | @clerk/* | ~90 |
| `src/services/auth/user-resolver.ts` | Clerk subject → users.id 解決 + 遅延作成 | db(users repo) | ~70 |
| `src/services/auth/link-account.ts` | `linkAnonymousToAccount`(昇格/引き継ぎ) | db, tx | ~60 |
| `api/_middleware.ts`(or guard util) | リクエスト認証 → req.authContext | clerk-provider | ~50 |
| `src/features/auth/use-auth.ts` | useAuth フック | @clerk/clerk-react | ~50 |
| `src/features/auth/SignInPanel.tsx`,`AccountLink.tsx` | サインイン/連携 UI | _shared/ui | ~80 |

## 2. 実装 Phase 分割

### Phase 1 (RED→GREEN→IMPROVE): AuthProvider interface + user-resolver(mock)
- 対象: `auth-provider.ts`(interface) + `user-resolver.ts`
- テスト: subject→users.id 解決 / 未存在で遅延作成 / mock provider 注入で 401 経路
- ゴール: 実 Clerk なしで userId 解決ロジックが green

### Phase 2: requireUser ガード + 所有者強制連携
- 対象: middleware/guard
- テスト: 無効セッション→401 / ボディ user_id 偽装を無視(解決 userId 優先, SEC-001) / 公開 EP は isAnonymous 許容
- ゴール: SEC-001 の「userId の出所」を一元化

### Phase 3: データ引き継ぎ(linkAnonymousToAccount)
- 対象: `link-account.ts`(tx)
- テスト: 匿名→昇格(論点-AUTH-001 案 A) で子データが保持される / is_verified=true / 冪等
- ゴール: O22 データ引き継ぎが整合的(withTx)

### Phase 4(最終): 実 Clerk inject + UI
- 対象: `clerk-provider.ts` 実装版 inject + SignInPanel/AccountLink + useAuth
- テスト: jsdom + Clerk mock で UI 状態遷移 / 実キーは /flow:release で目視
- bootstrap: `@clerk/*` install + provider 配線(O35)。`.env.example` に CLERK_* 追記(実キーなし)

> E2E スキップ(cross-cutting)。**データ引き継ぎ journey は questions の 004 E2E で owner 検証**(SPEC §5.2)。

## 3. 依存関係順序
```mermaid
graph TD
  I[AuthProvider interface] --> R[user-resolver]
  R --> G[requireUser guard]
  R --> L[link-account]
  I --> CP[ClerkAuthProvider 実装]
  CP --> UI[SignInPanel/AccountLink/useAuth]
```

## 4. 既存ファイルへの影響
| ファイル | 変更 | リスク |
|---|---|---|
| api/* | middleware 適用 | 低(横断ガード) |

## 5. 横断フォルダへの追加・変更
| 横断 | 内容 |
|---|---|
| _shared/db | users repo に「clerk_user_id で検索 / 遅延作成 / 昇格」メソッド利用 |
| _shared/billing,ai | isVerified を無料枠ロジックに渡す契約 |

## 6. リスク・注意点
- **SEC-001**: userId はボディから取らない。middleware 解決のみ。レビュー観点に明記。
- **O25**: CLERK_SECRET_KEY は server only。`VITE_CLERK_PUBLISHABLE_KEY` のみクライアント可。
- **論点-AUTH-001/002**: 実装着手時に確定(データ引き継ぎ方式 / 匿名枠)。

## 7. 完了の定義（DoD）
- [ ] 全 Phase / カバレッジ 行80 分岐70
- [ ] SEC-001: userId 出所一元化テスト green
- [ ] mock provider でロジック検証 + 実 Clerk inject 後も green
- [ ] データ引き継ぎ(昇格)で子データ保持 green
- [ ] E2E は questions 004 が data-handoff を owner 検証
- [ ] /flow:spec-review 通過

## 8. 更新履歴
| 日付 | 変更概要 | 実行者 |
|---|---|---|
| 2026-05-27 | 初版作成 | /flow:feature |
