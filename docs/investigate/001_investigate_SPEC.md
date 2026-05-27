# investigate 機能仕様書（コア有料ループ）

> **役割**: 問いを AI と一緒に調べる(UC2)。AI 回答は概説/出典注記 + 自分の言葉での要約導線付き。「自分でメモ」も並列。無料枠 → 買い切りクレジット消費。本サービスの差別化(取りこぼし防止 + 蓄積 + 出力後処理)の中核。
> **タグ**: `feature`, `auth-required`, `analytics`(コスト)
> **最終更新**: 2026-05-27
> **入力アーティファクト**: `../concept.md`(§1.1 UC2 / §6 外部 AI / §3.1 SEC / §4.6.2 / §8 論点-001,-002), `../_shared/{ai,billing,db,auth,ui}/001_*`, `../questions/001_*`, `./README.md`

---

## 1. 詳細 UC

### UC2: あとで調べる（concept §1.1 #2 由来、コア有料ループ）
- **トリガー**: 問い詳細の「AI に聞く」 / 「自分でメモ」
- **前提**: 本人の問い(所有者強制)。AI に聞く場合は枠 or クレジットが必要
- **入力**: question_id（+ 任意の userHint）/ 「自分でメモ」は user_summary 直接入力
- **処理(AI に聞く)**:
  1. requireUser → 問い所有確認(SEC-001)
  2. **`billing.consumeForInvestigation(userId)`**(無料枠 → クレジット、両方 0 なら 402 → 買い切り導線、O43)
  3. **`ai.investigate({question})`**(scrub → store=false → 概説/出典注記付与 → コスト積算)。進捗は AiProgress(O45 段階文言)
  4. investigation 記録(prompt scrub 済 / response / disclaimer_shown / tokens / cost)
  5. **自分の言葉での要約導線**(user_summary 入力を促す)
- **処理(自分でメモ)**: AI を使わず user_summary を直接記録(枠消費なし)
- **出力**: AI 回答(「概説です・出典は自分で確認を」明示 + 検索語サジェスト)+ 要約入力 → questions の解決導線へ
- **例外**: 枠/クレジット 0 → 買い切り導線(¥100/10 回明示) / AI 失敗 → 「自分でメモ」へ誘導(フォールバック)

## 2. 入出力
### 2.1 API
| メソッド | パス | 入力 | 出力 | 認証 |
|---|---|---|---|---|
| POST | `/api/questions/:id/investigate` | { userHint? } | { investigation, quota } | 要(所有者) |
| POST | `/api/questions/:id/memo` | { user_summary } | { investigation } | 要(所有者、AI 不使用・枠消費なし) |
| PATCH | `/api/investigations/:id` | { user_summary } | { investigation } | 要(所有者) |
| GET | `/api/billing/quota` | — | { freeRemaining, creditRemaining } | 要(billing 提供) |

### 2.2 副作用
- DB: investigations(ownedRepo)、ai_usage/credits 消費(billing 経由)。
- 外部: AI(_shared/ai 経由のみ、scrub/store=false)。
- レート制限(SEC-004): AI を叩くため厳密(ai 基盤 + investigate エンドポイント)。

## 3. データモデル
新規なし。db の `investigations`(question_id/user_id/prompt(scrub済)/ai_provider/ai_response/disclaimer_shown/user_summary/tokens/cost)。

## 4. バリデーション + エラーケース
| ID | 条件 | 状態 | 表示 |
|---|---|---|---|
| E-01 | 他人の問い | 404(SEC-001) | 「見つかりませんでした」 |
| E-02 | 枠/クレジット 0 | 402 | 「追加回数がありません。**100 円で 10 回** 追加できます」(O43) |
| E-03 | AI 失敗/レート | フォールバック | 「いまうまく調べられませんでした。『自分でメモ』で書き留めておけます」 |
| E-04 | 出力 sanitize | 表示時 | rehype-sanitize(SEC-002) |
| E-05 | 消費後 AI 失敗 | 枠返却 or 非消費保証 | **AI 成功時のみ消費**(consume と investigate の整合、§6) |

## 5. 機能固有 NFR + 連携
### 5.1 NFR
| 項目 | 目標 | 根拠 |
|---|---|---|
| 進捗体験 | AiProgress 段階文言(O45)、嘘進捗なし | 体感遅延 |
| 消費整合 | **AI 成功時のみ枠/クレジット消費**(失敗で減らさない) | 課金公正 |
| 出力品質 | 概説/出典注記 + 要約導線を必須(disclaimer_shown=true) | ハルシネーション緩和 |
| コスト可視化 | 1 調査の cost を積算(§4.6.2、粗利確認) | 継続判断 |

### 5.2 連携
| 連携先 | 種別 | 内容 |
|---|---|---|
| questions | 参照 | question_id、調査後の解決導線 |
| _shared/ai | 参照 | investigate パイプライン(scrub/注記/コスト) |
| _shared/billing | 参照 | consumeForInvestigation / getQuota / 買い切り導線 |
| _shared/db | 参照 | investigations ownedRepo |
| _shared/ui | 参照 | AiProgress / 価格透明性(O43)勧奨 UI |

## 6. タグ別追加項目
### 6.1 認可（auth-required）
- 所有者強制(SEC-001)。枠消費は userId 紐付け。
### 6.2 消費と AI 実行の整合（重要）
- **順序**: 枠/クレジットを「予約」せず、**AI 成功後に確定消費**。または consume → 失敗時に補償(返却)。MVP は「AI 成功時のみ consume」を基本(tx で investigation 記録 + consume を原子化)。
<!-- spec-review R3: billing との消費契約を明確化(P9 トランザクション境界) -->
- **billing との契約(R3)**: フローは **(1) `billing.getQuota` で事前チェック**(残 0 なら Paywall、AI 呼ばない)→ **(2) `ai.investigate`** → **(3) 成功時のみ `billing.consumeForInvestigation` を investigation 記録と同一 tx で実行**。`consumeForInvestigation` は条件付き UPDATE(`remaining>0`)で並行安全。
- **稀な並行レース**: 事前チェック通過後・consume 前に他リクエストが残を 0 にした場合、AI コストは発生済だが consume が 402 になり得る。この時 **ユーザーには課金しない**(枠を減らさない)= 運営側が極小の AI コストを負担(許容)。予約方式は MVP では採らない(複雑さ回避)。
### 6.3 ログ・分析（analytics）
- ai_investigation イベント(provider/tokens/cost/success)。PII/prompt 本文なし(ai 基盤が担保)。

## 7. スコープ外
- Web 検索 API による出典 URL 自動添付(v2、concept §1.2/§8 論点-001)。
- 複数 AI の比較表示(単一回答 + 要約導線)。
- 会話継続(1 問 1 調査。深掘りは新しい問いとして貯める)。

## 8. 未決事項（論点リスト）

### [論点-INV-001] 概説/出典注記 + 検索語サジェストの表示（concept §8 論点-001 / 論点-AI-001 の確定）
- **影響範囲**: AI 回答 UI, ボイス(O38)
- **詰めるべき問い**: 注記の固定文言、検索語サジェストの併載有無/表示
- **推奨**: concept 論点-001/論点-AI-001 推奨に従う(概説+確認喚起+自分の言葉要約必須 + 低コスト検索語サジェスト)。文言は /flow:wording
- **判断期限**: investigate 実装時
- **担当**: seiji

### [論点-INV-002] 消費タイミング（予約消費 vs 成功時消費）
- **影響範囲**: billing 連携, 課金公正, E-05
- **詰めるべき問い**: AI 呼び出し前に消費(失敗時返却)か、成功時のみ消費か
- **推奨**: **成功時のみ消費**(tx で investigation 記録 + consume)。理由: 失敗で枠が減る不公平を回避。並行性は billing の条件付き UPDATE で担保
- **判断期限**: investigate 実装時(billing と連動)
- **担当**: seiji

## 9. 更新履歴
| 日付 | 変更概要 | 実行者 |
|---|---|---|
| 2026-05-27 | 初版作成(AI 調査 + 自分でメモ + 無料枠/クレジット消費 + 概説注記 + 要約導線 + O43/O45) | /flow:feature |
