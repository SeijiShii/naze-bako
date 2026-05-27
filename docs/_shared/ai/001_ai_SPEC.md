# _shared/ai 仕様書（外部 AI 呼び出し基盤・横断）

> **役割**: 外部 AI(OpenAI gpt-4o-mini / Claude Haiku)へのアクセスを server side で一元化。**送信前 PII scrub(SEC-003/O26)**・`store=false`(学習拒否)・**概説/出典注記の強制付与**・**コストログ積算(§4.6.2)**・レート制限(SEC-004)・フォールバックを提供。AI は補助役(出力後処理で「調べて分かった」体験に変換)。
> **タグ**: `cross-cutting`, `analytics`(コスト積算), `auth-required`(枠判定連携)
> **最終更新**: 2026-05-27
> **入力アーティファクト**: `../../concept.md`(§3.1 SEC-002/003/004 / §4.6.2 / §6 外部 AI / §5.1 investigations), `../db/001_db_SPEC.md`, `../auth/001_auth_SPEC.md`, `./README.md`

---

## 1. 提供インターフェース

> 可逆性(O35): プロバイダを `AiProvider` interface に隠蔽。`OpenAiProvider`/`ClaudeProvider` を最終 Phase で inject。テストは mock。プロバイダ切替(第一=gpt-4o-mini / 代替=Claude Haiku)は設定で。

| 提供物 | シグネチャ(例示) | 期待動作 |
|---|---|---|
| `investigate(input)` | `{ questionTitle, questionBody?, userHint? } → { response, disclaimerShown:true, searchHints?, provider, inputTokens, outputTokens, costEstimate }` | (1)プロンプト整形 →(2)**PII scrub** →(3)外部 AI(`store=false`)→(4)**概説/出典注記を強制付与** →(5)**コストログ積算** |
| `scrubPII(text)` | `→ { scrubbed, hitCount }` | メール/電話/住所/数字列等を伏字化(送信前必須、SEC-003)。投稿本文の固有名は best-effort |
| `recordCost(meta)` | `→ void` | token×単価(.env)で cost_estimate を investigations 行へ。**prompt 本文はログに残さない**(SEC-003) |
| `AiProvider`(interface) | `complete(messages, opts) → { text, usage }` | プロバイダ非依存。`store:false` を必ず付与 |
| フォールバック | (API ダウン/レート超過時) | 例外でなく「自分でメモ」誘導フラグを返す(機能停止でなく代替導線) |

## 2. 入出力
### 2.1 API（investigate が呼ぶ横断ロジック。HTTP 公開は investigate feature 側）
| 用途 | 入力 | 出力 | 備考 |
|---|---|---|---|
| 調査実行 | 整形済みプロンプト(scrub 後) | AI 回答 + 注記 + usage | server side のみ。AI キーはブラウザ非露出(O25) |

### 2.2 副作用
- 外部: OpenAI/Claude(`store=false`)。
- DB: investigations への cost/usage 積算(_shared/db 経由)。**prompt は scrub 済みを保存**(SEC-003)。
- レート制限: AI 呼び出し前に SEC-004 のレート制限を通す(コスト爆発防止)。

## 3. データモデル
新規なし。`investigations`(prompt(scrub済)/ai_provider/ai_response/disclaimer_shown/user_summary/input_tokens/output_tokens/cost_estimate)を書き込み(db で定義済)。単価は `.env`(COST_*; §4.6.2、ハードコード禁止)。

## 4. バリデーション + エラーケース
| ID | 条件 | 状態 | 表示 | ログ |
|---|---|---|---|---|
| E-01 | プロンプトに PII 検出 | scrub して送信 | (透過) | hitCount のみ(本文なし) |
| E-02 | AI API タイムアウト/5xx | フォールバック | 「いまうまく調べられませんでした。『自分でメモ』で書き留めておけます」 | error(PII なし) |
| E-03 | レート超過(SEC-004) | 429→フォールバック | 同上 + 少し待つ案内 | info |
| E-04 | 出力が空/不正 | 再試行 1 回→フォールバック | 同上 | warn |
| E-05 | コスト単価 env 未設定 | cost=0 で記録 + 警告 | (透過) | warn(運用通知) |

> 入力検証(SEC-002): プロンプト元の問い文は investigate feature が Zod 検証。本基盤は scrub + 長さ上限(トークン上限)を担保。

## 5. 機能固有 NFR + 連携
### 5.1 NFR
| 項目 | 目標 | 根拠 |
|---|---|---|
| 応答 | ローディング表示で数秒許容(concept §3)。AiProgress(O45)で段階文言 | UX |
| コスト可視化 | 1 調査ごとに token/cost を積算(§4.6.2)。買い切り単価 ¥10/調査 との粗利確認 | 継続判断 |
| 出力トークン上限 | 既定上限を設け暴走コストを防ぐ(縮退時さらに下げる, §4.6.7) | コスト |
| 秘密管理 | AI キーは server only(O25)。`store=false` 既定 | プライバシー |

### 5.2 連携
| 連携先 | 種別 | 内容 |
|---|---|---|
| _shared/db | 参照 | investigations への cost/usage 書き込み |
| _shared/auth | 参照 | isVerified を枠判定(monthly/lifetime)に渡す(枠の消費判断は billing/investigate) |
| _shared/billing | 連携 | 無料枠/買い切りクレジットの残確認 → 消費後に investigate 実行 |
| investigate | 提供される側 | investigate feature が本基盤を呼ぶ。**AI 呼び出しは E2E でスタブ**(concept §4.5.6) |

## 6. タグ別追加項目
### 6.1 ログ・分析（analytics = コスト積算）
- イベント: `ai_investigation`(provider/input_tokens/output_tokens/cost_estimate/success)。**PII・prompt 本文は含めない**(SEC-003)。
- 無料枠 80/100/120% でアラート(§4.6.2、メール)。

### 6.2 認可連携（auth-required）
- 枠の消費は認証済み userId に紐づく。匿名は lifetime 枠(論点-002)。実行は requireUser/getAuthContext 後。

## 7. スコープ外
- Web 検索 API 連携による出典 URL 自動添付(v2、concept §1.2)。MVP は LLM 知識ベース + 「出典は自分で確認」明示。
- 自前モデル/ファインチューニング(外部 API のみ)。
- 画像/Vision(テキストのみ、SSRF 回避にも資する)。

## 8. 未決事項（論点リスト）

### [論点-AI-001] 概説/出典注記 + 検索語サジェストの粒度（concept §8 論点-001 の実装面）
- **影響範囲**: investigate, AI 出力後処理, ボイス&コピー(O38)
- **詰めるべき問い**: MVP の「根拠らしさ」をどこまで出すか。注記文言の固定化 + 「確認に使える検索語/分野」併載(案 B)の有無と表示
- **推奨**: concept 論点-001 推奨に従い「概説+確認喚起+自分の言葉要約必須」をベースに、低コストで検索語サジェストを併載。注記は固定テンプレ(disclaimer_shown=true)。最終文言は /flow:wording
- **判断期限**: investigate feature 設計/実装時
- **担当**: seiji

### [論点-AI-002] PII scrub の検出範囲と方式
- **影響範囲**: SEC-003, scrubPII, プライバシーポリシー(§9.1)
- **詰めるべき問い**: 正規表現(メール/電話/番号列)中心で始めるか、固有名詞まで踏むか(過剰 scrub は調査品質低下)
- **候補案**: 案 A: 正規表現 + 既知パターン(メール/電話/住所番地/長い数字)で軽量 / 案 B: 加えて NER で固有名(コスト/誤検知増)
- **推奨**: 案 A(MVP)。理由: 機微情報(連絡先/番号)を確実に伏字、固有名は best-effort + 利用規約で「機微情報は書かない」注意喚起。NER は v2
- **判断期限**: ai 実装着手時(/flow:tdd)
- **担当**: seiji

## 9. 更新履歴
| 日付 | 変更概要 | 実行者 |
|---|---|---|
| 2026-05-27 | 初版作成(AiProvider interface + PII scrub SEC-003 + store=false + 概説注記 + コスト積算 §4.6.2 + レート制限 SEC-004 + フォールバック) | /flow:feature |
