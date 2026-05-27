# feedback 機能仕様書

> **役割**: 好き嫌い(👍/👎)と軽量バグ報告ウィジェット(UC7, O40)。運用品質シグナルを集める。MVP は自前 DB + 運用チャンネル通知(中央 feedback-hub は未構築=論点-004)。
> **タグ**: `feature`, `analytics`, `auth-required`(任意=匿名可)
> **最終更新**: 2026-05-27
> **入力アーティファクト**: `../concept.md`(§1.1 UC7 / §3.1 SEC-003 / §5 feedback / §8 論点-004), `../_shared/{db,auth,ui}/001_*`, `./README.md`

---

## 1. 詳細 UC

### UC7: フィードバックを送る（concept §1.1 #7 由来）
- **トリガー**: 常設の軽量フィードバックウィジェット(画面端の控えめなボタン)
- **前提**: ログイン任意(匿名可)。煽らない(常時主張しない)
- **入力**:
  - reaction: 👍 / 👎(1 タップ)
  - bug: 短い自由記述 + 自動コンテキスト(route/version/UA、PII 除外)
- **処理**:
  1. (bug) 入力を Zod 検証(SEC-002) → 2. **payload を PII scrub**(SEC-003/O40) → 3. feedback 行を保存(user_id 任意)→ 4. 運用チャンネルへ即時通知(論点-004 案 A)
- **出力**: 「ありがとうございます」軽いトースト(穏やか、過剰演出なし)
- **例外**: 送信失敗→「うまく送れませんでした。少し待って再度お試しください」

## 2. 入出力
### 2.1 API
| メソッド | パス | 入力 | 出力 | 認証 |
|---|---|---|---|---|
| POST | `/api/feedback` | { type:'reaction'\|'bug', value?, text?, context } | { ok } | 任意(匿名可) |

### 2.2 画面入力
| フィールド | 型 | 必須 | バリデーション |
|---|---|---|---|
| type | enum | ✅ | reaction/bug |
| value(reaction) | 👍/👎 | type=reaction 時 | up/down |
| text(bug) | textarea | type=bug 時 | ≤1000、PII scrub 後保存 |

### 2.3 副作用
- DB: feedback(payload は scrub 済、context は PII 除外)。
- 外部: 運用チャンネル通知(メール or webhook、論点-004)。**通知本文にも PII を含めない**。
- レート制限(SEC-004): 公開エンドポイント(匿名可)のため IP レート制限 + bot 対策(honeypot 等)。

## 3. データモデル
新規なし。db の `feedback`(user_id?/type/payload(scrub済)/context/created_at)。

## 4. バリデーション + エラーケース
| ID | 条件 | 状態 | 表示 |
|---|---|---|---|
| E-01 | text に PII | scrub して保存(SEC-003) | (透過) |
| E-02 | レート超過(連打/bot) | 429 | 「送信が多すぎます。少し待ってください」 |
| E-03 | 送信失敗 | 503 | 「うまく送れませんでした」 |
| E-04 | type 不正 | 400 | — |

## 5. 機能固有 NFR + 連携
### 5.1 NFR
| 項目 | 目標 | 根拠 |
|---|---|---|
| 非侵入 | ウィジェットは控えめ・常時主張しない | charter/穏やか |
| PII 非保持 | payload/通知から PII を除去(SEC-003/O40) | 委託先漏洩防止 |
| 軽量 | 1 タップ reaction、bug も最小入力 | UX |

### 5.2 連携
| 連携先 | 種別 | 内容 |
|---|---|---|
| _shared/db | 参照 | feedback テーブル |
| _shared/auth | 参照 | user_id 任意(getAuthContext、匿名可) |
| _shared/ui | 参照 | フィードバックウィジェット(控えめ) |
| (将来) feedback-hub | 連携保留 | hub 構築後に連携(論点-004 案 A) |

## 6. タグ別追加項目
### 6.1 ログ・分析（analytics）
- reaction 集計(👍/👎 比)・bug 件数。**PII 含めない**。service-info の errors と別管。
### 6.2 認可（auth-required=任意）
- 匿名送信可(user_id nullable)。公開エンドポイントのためレート制限 + bot 対策(SEC-004)。

## 7. スコープ外
- 中央 feedback-hub への連携(未構築、論点-004。MVP は自前 + 運用通知)。
- スクショ添付(テキストのみ)。
- 双方向のサポートスレッド(一方向の収集のみ)。

## 8. 未決事項（論点リスト）

### [論点-FB-001] 運用チャンネル通知の方式（concept §8 論点-004 の実装面）
- **影響範囲**: 通知配信, 運用負荷
- **詰めるべき問い**: 即時通知をメール / Slack 互換 webhook のどちらにするか。bug のみ通知 or reaction も
- **推奨**: bug は即時通知(メール or webhook、PII なし要約)、reaction は集計のみ(通知なし)。hub 連携は hub 構築後(論点-004 案 A)
- **判断期限**: feedback 実装時
- **担当**: seiji

### [論点-FB-002] bot/連打対策の強度
- **影響範囲**: SEC-004, 公開エンドポイント
- **詰めるべき問い**: honeypot のみ / Turnstile まで入れるか(匿名送信のため)
- **推奨**: MVP は IP レート制限 + honeypot。スパムが顕在化したら Turnstile を revise で追加
- **判断期限**: feedback 実装時
- **担当**: seiji

## 9. 更新履歴
| 日付 | 変更概要 | 実行者 |
|---|---|---|
| 2026-05-27 | 初版作成(reaction + bug ウィジェット + PII scrub SEC-003 + レート制限 SEC-004 + 自前 DB/運用通知) | /flow:feature |
