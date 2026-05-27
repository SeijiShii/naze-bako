# _shared/auth 仕様書（認証基盤・段階的認証・横断）

> **役割**: Clerk による段階的認証(O22)を提供。ゲスト(匿名)で即開始 → アカウント連携でデータ引き継ぎ。匿名 vs 検証済(`is_verified`)を区別し無料枠ロジックへ渡す。API の `userId` 解決(SEC-001 の所有者強制の出所)を担う。
> **タグ**: `cross-cutting`, `auth-required`, `stateful`(匿名→検証済の昇格)
> **最終更新**: 2026-05-27
> **入力アーティファクト**: `../../concept.md`(§1.2 / §3.1 SEC-001 / §5.1 users / §6 Clerk), `../db/001_db_SPEC.md`, `./README.md`

---

## 1. 提供インターフェース

> 可逆性(O35): Clerk への直接依存を `AuthProvider` interface に隠蔽し、テストは mock を注入。実装版 `ClerkAuthProvider` は最終 Phase で inject。

| 提供物 | シグネチャ(例示) | 期待動作 |
|---|---|---|
| `getAuthContext(req)` | `→ { userId, isVerified, isAnonymous }` | Clerk セッション(匿名含む)を検証し、対応する `users.id` を解決(なければ遅延作成、論点-DB-002) |
| `requireUser(req)` | `→ userId \| throw 401` | 認証必須 API のガード。**ボディの user_id は信頼せず**ここで解決した userId のみ使用(SEC-001) |
| `linkAnonymousToAccount(anonUserId, clerkAccountId)` | `→ { mergedUserId }` | 匿名で作ったデータを連携先アカウントへ引き継ぎ(O22)。`is_verified=true` に昇格 |
| `useAuth()`(React) | `→ { isSignedIn, isVerified, signIn, signUp, signOut }` | クライアントの認証状態 |
| `<SignInPanel/>`,`<AccountLink/>` | UI コンポーネント | サインイン/アカウント連携導線(_shared/ui のトークン使用) |

## 2. 入出力
### 2.1 API（提供する横断ミドルウェア）
| メソッド | パス/用途 | 入力 | 出力 | 認証 |
|---|---|---|---|---|
| middleware | 全 `/api/*`(公開除く) | Clerk セッション Cookie/JWT | req.authContext を付与 | Clerk |
| POST | `/api/auth/link`(連携時) | 匿名→アカウントの引き継ぎ要求 | mergedUserId | 連携前後セッション |

### 2.2 副作用
- DB: 初回操作で `users` 行を遅延作成 / 連携時に匿名行のデータを昇格(`is_verified=true`)。
- 外部: Clerk(セッション検証・匿名ユーザー発行・アカウント作成)。

## 3. データモデル
新規なし。`users`(db で定義: id / clerk_user_id / is_verified / created_at)を読み書き。連携時に匿名 users 行の子データ(questions/investigations/ai_usage 等)の user_id を付け替える or 匿名行を verified に昇格(下記 §6.2)。

## 4. バリデーション + エラーケース
| ID | 条件 | 状態 | 表示 |
|---|---|---|---|
| E-01 | セッション無効/期限切れ | 401 | 「もう一度サインインが必要です」(穏やか、技術詳細なし) |
| E-02 | 連携先アカウントが既存(別データ保有) | 409/マージ方針 | §8 論点-AUTH-001 |
| E-03 | Clerk ダウン | 503 | 「いまサインインできません。少し待って再度お試しください」 |
| E-04 | ボディに user_id 偽装 | 無視(解決済み userId のみ使用) | — (SEC-001) |

## 5. 機能固有 NFR + 連携
### 5.1 NFR
| 項目 | 目標 | 根拠 |
|---|---|---|
| ゲスト開始の摩擦 | サインアップ不要で即操作可(匿名) | concept §1.2 / O22 |
| userId 解決 | middleware で 1 回、リクエスト毎に確定 | SEC-001 |
| 秘密管理 | Clerk SECRET は server side のみ(VITE_ で公開しない、O25) | SEC/§3.1 |

### 5.2 連携
| 連携先 | 種別 | 内容 |
|---|---|---|
| _shared/db | 参照 | users 行の作成/解決/昇格、子データの所有者付け替え |
| _shared/billing, _shared/ai | 提供 | `isVerified` を無料枠ロジック(monthly vs lifetime)へ渡す |
| questions, investigate, feedback | 提供 | requireUser / getAuthContext で userId 提供 |
| **E2E(データ引き継ぎ journey)** | 委譲 | 「ゲスト投稿 → アカウント連携 → データ保持」は **questions の E2E(004)で owner として検証**(最初にデータを作る feature) |

## 6. タグ別追加項目
### 6.1 認可（auth-required）
- userId の唯一の出所 = middleware が検証した Clerk subject → `users.id`。全 feature はこれを使う(SEC-001)。
- 公開エンドポイント(投げ銭/feedback/service-info)は認証任意 → `getAuthContext` で `isAnonymous` を許容しつつレート制限(SEC-004)。

### 6.2 状態遷移（匿名→検証済）
```mermaid
stateDiagram-v2
  [*] --> anonymous: ゲスト開始(Clerk Anonymous)
  anonymous --> verified: アカウント連携(linkAnonymousToAccount)
  verified --> verified: 別端末サインイン
```
- 昇格時のデータ引き継ぎ方針(付け替え vs 昇格)は §8 論点-AUTH-001。

## 7. スコープ外
- 複数アカウントの統合(マージ)高度ケース(MVP は単純引き継ぎ)。
- ソーシャルログインの網羅(Clerk 既定に委譲)。
- ロール/権限(単一ロール=本人のみ。admin 機能なし)。

## 8. 未決事項（論点リスト）

### [論点-AUTH-001] 匿名→アカウント連携時のデータ引き継ぎ方式
- **影響範囲**: users, questions/investigations/ai_usage/credits の user_id、§4 E-02
- **詰めるべき問い**: (a) 匿名 users 行を `is_verified=true` に昇格(同一行を使い続け、clerk_user_id を差し替え) か、(b) 新 verified 行を作り子データの user_id を付け替えるか。連携先が既存データを持つ場合のマージ
- **候補案**: 案 A: 匿名行を昇格(clerk_user_id 差し替え、子データ不変=シンプル) / 案 B: 付け替え(既存アカウントへ統合できる)
- **推奨**: 案 A(新規アカウント連携時)。理由: 子データの user_id 不変で所有者強制が壊れにくい。既存アカウントへの連携(両方にデータ)は MVP では非対応 or 単純合算とし、複雑マージは v2
- **判断期限**: auth 実装着手時(/flow:tdd)、論点-DB-002 と同時
- **担当**: seiji

### [論点-AUTH-002] 匿名セッションの永続性（端末/ブラウザ跨ぎ）
- **影響範囲**: 匿名 lifetime 無料枠(論点-002)、濫用耐性(O47)
- **詰めるべき問い**: Clerk Anonymous がブラウザを変えると別ユーザーになる前提で、lifetime 枠の濫用(クリア→再取得)をどこまで許容するか
- **推奨**: MVP は「ブラウザ単位の匿名」を許容し、lifetime 枠は小さめ(論点-002 の N、目安 5)+ 買い切り決済を自然な障壁とする(O46/O47)。厳密なデバイス指紋は導入しない(プライバシー/コスト)
- **判断期限**: _shared/billing 設計と同時
- **担当**: seiji

## 9. 更新履歴
| 日付 | 変更概要 | 実行者 |
|---|---|---|
| 2026-05-27 | 初版作成(段階的認証 O22 + userId 解決 SEC-001 + データ引き継ぎ。Clerk を AuthProvider interface に隠蔽) | /flow:feature |
