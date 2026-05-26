<!-- auto-generated-start -->
# 設計レベル脆弱性レビュー — なんで?の貯金箱(プロダクト全体・concept）

**レビュー日**: 2026-05-27
**レビュー実施者**: Claude (Opus 4.7) + seiji
**対象**: プロダクト全体（concept.md、機能 SPEC 未生成のため concept のみ）
**入力**: docs/concept.md（§1.1 / §1.3 / §3 / §4 / §5 / §6 / §9）
**観点ソース**: ~/.claude/flow-data/perspectives.md（O23-O28）
**phase**: design（L1 のみ。L2 実装前チェックは TDD 着手前 `--phase=pre-impl`、L4 依存スキャンはロックファイル生成後 `--phase=deps`）
**severity-threshold**: medium

## 1. PJ 性質判定

| 軸 | 判定 | 根拠 |
|---|---|---|
| 単一/複数ユーザー | **複数ユーザー** | 「単一ユーザー設計」は協働なし(ソロ前提)の意。実際は各ユーザーが own data(問い/課金)を持つ公開サービス → 認可の観点では複数ユーザー |
| ローカル/公開 | **公開** | `nazebako.<domain>` で一般公開 |
| 無償/有償 | **有償** | 一律 ¥100 の 3 ストリーム(AI 買い切り/PDF/投げ銭) |
| 個人情報 | **あり** | Clerk 経由メール、問いの内容、AI 送信プロンプト |
| AI 利用 | **あり** | 外部 AI(gpt-4o-mini/Claude Haiku、store=false) |
| 国内/グローバル | **国内向け** | 日本(個人情報保護法・特商法)。GDPR は当面対象外 |

## 2. 脆弱性パターン照合結果

### 2.1 サマリ
- Critical: 0 件
- High: 4 件（SEC-001 / SEC-002 / SEC-003 / SEC-004）
- Medium: 0 件
- Low: 0 件
- Info: 1 件（O25 秘密情報管理＝対応済み）
- 法令必須: 1 件（SEC-003 / O26、High・除外不可）
- 適用観点: 5 件（O23-O27、PJ 性質フィルタ後）。O28 依存脆弱性は `--phase=deps`（ロックファイル生成後）で別途実施

> concept §3 が §3.1 を予約し「(a) 認可漏れ・所有者分離 (b) AI 送信前 PII scrub (c) PII ログ漏洩 (d) レート制限・濫用」を要点として先取りしていたため、検出した High は全て **§3.1 NFR に accepted-as-requirement として確定**（外部 dispatch でなく要件化）。

### 2.2 詳細（severity 降順）

#### [SEC-001] 所有者分離・認可（O23_authorization_check, severity=High） {#sec-001}
- **照合結果**: 部分対応（方針は §3 NFR に明示、具体の認可ガードは feature 設計時）
- **該当箇所**: §3 NFR「問いは本人限定／Neon RLS 非対応のためアプリ層で全クエリ所有者強制」、§5 データモデル（全 user スコープテーブルに `user_id`）
- **不在根拠**: Neon に DB レベル RLS の安全網がなく、所有者条件はアプリ層の各クエリ任せ。1 箇所の書き忘れで他人の私的な問いが露出する高リスク。集約強制レイヤと認可マトリクスが未設計
- **PJ 性質との関連**: 複数ユーザー（require）
- **推奨対策**: Drizzle のリポジトリ/クエリヘルパに `user_id = <auth>` を集約強制。feature 設計（questions/investigate/export）で認可マトリクス（エンドポイント × リソース × 操作）を明文化
- **§8 論点**: [論点-006]
- **chosen**: accepted-as-requirement（§3.1 NFR に要件化、auto-dispatch）

#### [SEC-002] 入力検証・出力サニタイズ（O24_input_validation, severity=High） {#sec-002}
- **照合結果**: 未対応（concept に入力検証スキーマ・出力サニタイズの明示なし）
- **該当箇所**: 該当なし（新規要件）
- **不在根拠**: 公開 PJ でユーザー入力多数（title/body/tags/resolution_note/user_summary/AI prompt/feedback）。AI 回答・要約の Markdown 表示で XSS、PDF/CSV 書き出しで CSV インジェクションの恐れ
- **緩和済み**: SQLi は Drizzle のパラメタライズで担保。MVP は外部 URL fetch なし → SSRF 対象外（v2 検索連携で再評価）
- **PJ 性質との関連**: 公開（require）
- **推奨対策**: Zod で API 入力を一元検証。AI 出力/Markdown は rehype-sanitize（`dangerouslySetInnerHTML` 禁止）。エクスポートで `= + - @` 始まりセルをエスケープ
- **§8 論点**: [論点-007]
- **chosen**: accepted-as-requirement（§3.1 NFR に要件化、auto-dispatch）

#### [SEC-003] PII ログ漏洩（O26_pii_logging, severity=High・法令必須） {#sec-003}
- **照合結果**: 部分対応（AI 送信前 scrub は明示、ログ/監視のマスクが未確定）
- **該当箇所**: §3 NFR「AI 送信前に PII を scrub」「フィードバック送信前にも scrub」、§6 プライバシー方針
- **不在根拠**: Sentry 等エラー監視への PII 送信マスク（`beforeSend`）と、自前コストログ（§4.6.2）の prompt 本文非保持が未確定。委託先（Sentry/AI プロバイダ）への PII 流出は個人情報保護法上の漏洩扱いになり得る
- **PJ 性質との関連**: 公開 ＋ 個人情報扱い（require）、legal_required=true（除外不可）
- **推奨対策**: Sentry `beforeSend` で PII（メール/問い本文/AI prompt・応答）マスク。エラーメッセージに DB 内容を含めない。コストログはトークン数・コストのみ
- **§8 論点**: [論点-008]
- **chosen**: accepted-as-requirement（§3.1 NFR に要件化、auto-dispatch）

#### [SEC-004] レート制限・濫用対策（O27_rate_limit_scope, severity=High） {#sec-004}
- **照合結果**: 部分対応（無料枠による濫用障壁はあるが req レベルのレート制限が未設計）
- **該当箇所**: §3 NFR 末尾の要点（d）、§4.6.2 無料枠超過アラート（コスト面）、論点-002 匿名生涯枠（O47）
- **不在根拠**: 有料 AI を叩く調査 API はコスト爆発の温床。ログイン不要の投げ銭/フィードバック/service-info も乱用面。無料枠はコスト障壁だが IP/req 単位のレート制限とは別レイヤ
- **PJ 性質との関連**: 公開 ＋ 複数ユーザー（require）
- **推奨対策**: AI 調査・公開エンドポイントに IP+ユーザー単位レート制限（例 Upstash Ratelimit / Vercel Edge）。必要に応じ Turnstile。コスト超過アラート（§4.6.2）と二重防御
- **§8 論点**: [論点-009]
- **chosen**: accepted-as-requirement（§3.1 NFR に要件化、auto-dispatch）

#### [O25] 秘密情報管理（O25_secrets_management, severity=Info＝対応済み）
- **照合結果**: 対応済み（論点化なし、注記のみ）
- **該当箇所**: §4.5.3（`.env.example`/`.env.local`/gitleaks/AI キー server side のみ）、§10.7（`.env*.local` を `.gitignore`）、軽量 grep で `.gitignore` が `.env*` を確実に除外することを確認
- **追加注記（要件化）**: Vite の `VITE_` プレフィックス変数はクライアントバンドルに同梱されるため、Stripe/AI の SECRET 系を絶対に `VITE_` で公開しない（ビルド成果物 grep で検証）。コード scaffold 時に `.env.example`（ダミー値）を作成（現状コード未生成のため未作成は想定どおり）
- **chosen**: 注記のみ（§3.1 に追加要件として明文化）

## 3. §8 未決事項に登録した論点

| 論点 ID | severity | title | status | 期限 |
|---|---|---|---|---|
| [論点-006] | High | SEC-001 所有者分離・認可 | accepted-as-requirement | questions feature 設計前 |
| [論点-007] | High | SEC-002 入力検証・出力サニタイズ | accepted-as-requirement | questions/investigate feature 設計前 |
| [論点-008] | High（法令） | SEC-003 PII ログ漏洩 | accepted-as-requirement | _shared/ai 設計前 |
| [論点-009] | High | SEC-004 レート制限・濫用対策 | accepted-as-requirement | _shared/ai/investigate 設計前 |

## 4. 次のステップ
- High 要件（§3.1 NFR）を各 feature 設計（`/flow:feature`）に展開: 認可マトリクス（SEC-001）/ Zod・sanitize（SEC-002）/ Sentry beforeSend（SEC-003）/ レート制限（SEC-004）
- L2 実装前チェックリスト生成（TDD 着手前に `/flow:secure --phase=pre-impl`）
- L4 依存スキャン（`package-lock.json` 生成後に `/flow:secure --phase=deps`、O28）
- L3 コードレビュー（実装後に Anthropic `security-review` スキル）
- CI に Dependabot / `npm audit` を組み込み（§10.5 で予定済み）
<!-- auto-generated-end -->
