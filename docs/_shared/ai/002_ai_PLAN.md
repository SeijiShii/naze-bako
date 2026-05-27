# _shared/ai 実装計画書

> **入力**: `./001_ai_SPEC.md`, `../db/001_db_SPEC.md`, `../../concept.md` §1.4 / §4.3 / §4.6.2 / §6
> **最終更新**: 2026-05-27

---

## 1. 実装対象ファイル一覧

| ファイル | 責務 | 依存 | LOC 見積 |
|---|---|---|---|
| `src/services/ai/ai-provider.ts` | `AiProvider` interface(complete + usage) | — | ~35 |
| `src/services/ai/openai-provider.ts` | gpt-4o-mini 実装(store=false) | openai SDK | ~70 |
| `src/services/ai/claude-provider.ts` | Claude Haiku 実装(代替) | @anthropic-ai/sdk | ~70 |
| `src/lib/pii-scrub.ts` | scrubPII(正規表現 + 既知パターン) | — | ~90 |
| `src/services/ai/investigate.ts` | 整形→scrub→AI→注記付与→コスト積算 | provider, pii-scrub, db | ~120 |
| `src/services/ai/cost.ts` | recordCost(token×.env 単価)、prompt 本文非保持 | db | ~50 |
| `src/services/ai/disclaimer.ts` | 概説/出典注記 + 検索語サジェスト整形 | — | ~40 |
| `src/lib/rate-limit.ts`(共用) | SEC-004 レート制限(AI/公開 EP)。Upstash or Edge | @upstash/ratelimit(候補) | ~60 |

## 2. 実装 Phase 分割

### Phase 1 (RED→GREEN→IMPROVE): pii-scrub + cost
- 対象: `pii-scrub.ts` + `cost.ts`
- テスト: メール/電話/番号列を伏字化(hitCount) / token×単価で cost 計算 / **prompt 本文がログに残らない**(SEC-003)
- ゴール: 送信前後の安全装置が単体で green

### Phase 2: AiProvider interface + investigate(mock provider)
- 対象: `ai-provider.ts`(interface) + `investigate.ts`(mock 注入) + `disclaimer.ts`
- テスト: scrub→complete(mock)→注記付与(disclaimer_shown=true)→usage 返却 / store=false が opts に必ず付く
- ゴール: 実 API なしで調査パイプラインが green

### Phase 3: レート制限 + フォールバック
- 対象: `rate-limit.ts` + investigate のフォールバック分岐
- テスト: レート超過で 429→「自分でメモ」誘導 / タイムアウトで再試行 1 回→フォールバック
- ゴール: SEC-004 + 機能停止しない代替導線

### Phase 4(最終): 実プロバイダ inject
- 対象: `openai-provider.ts`(+ `claude-provider.ts`)inject、`.env.example` に AI/単価キー追記(実キーなし)
- テスト: provider 契約テスト(mock と同 interface)。実キーの正常系は /flow:release Phase 2 で軽く目視
- bootstrap: `openai`/`@anthropic-ai/sdk` install + 配線(O35)

> E2E スキップ(cross-cutting)。investigate feature の E2E では **AI 呼び出しをスタブ**(concept §4.5.6、コスト/レート対策)。

## 3. 依存関係順序
```mermaid
graph TD
  PS[pii-scrub] --> INV[investigate]
  CO[cost] --> INV
  AP[AiProvider interface] --> INV
  DIS[disclaimer] --> INV
  RL[rate-limit] --> INV
  AP --> OAI[OpenAiProvider 実装]
  AP --> CL[ClaudeProvider 実装]
```

## 4. 既存ファイルへの影響
| ファイル | 変更 | リスク |
|---|---|---|
| (新規基盤) | — | 低 |

## 5. 横断フォルダへの追加・変更
| 横断 | 内容 |
|---|---|
| _shared/db | investigations への cost/usage 書き込み利用 |
| _shared/billing | 枠/クレジット残確認 → 消費の連携契約 |
| _shared/auth | isVerified を枠判定に渡す |

## 6. リスク・注意点
- **SEC-003 PII**: scrub を投入し忘れる経路を作らない。investigate.ts が唯一の送信口。cost ログに prompt 本文を残さない(テストで担保)。
- **コスト爆発(SEC-004)**: AI 呼び出し前に必ずレート制限 + 出力トークン上限。無料枠超過アラート(§4.6.2)と二重防御。
- **O25**: AI キーは server only。`store=false` を opts デフォルトに。
- **プロバイダ切替**: gpt-4o-mini / Claude Haiku を同 interface で差し替え可能に。

## 7. 完了の定義（DoD）
- [ ] 全 Phase / カバレッジ 行80 分岐70
- [ ] SEC-003: scrub 必須 + cost ログに prompt 本文なし(テスト green)
- [ ] SEC-004: レート制限 + 出力上限が効く
- [ ] mock provider で全パイプライン green + 実 provider inject 後も契約一致
- [ ] フォールバックで機能停止しない
- [ ] E2E は investigate 004(AI スタブ)でカバー
- [ ] /flow:spec-review 通過

## 8. 更新履歴
| 日付 | 変更概要 | 実行者 |
|---|---|---|
| 2026-05-27 | 初版作成 | /flow:feature |
