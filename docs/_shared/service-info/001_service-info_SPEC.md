# _shared/service-info 仕様書（service-hub 連携エンドポイント・横断）

> **⚠️ 契約更新（2026-05-30）**: 本初版の `GET /api/service-info` + `SERVICE_INFO_TOKEN` + 旧 schema は、**現 O48 契約へ retrofit 済**。最新仕様は `revise_001_20260530_o48-hub-contract/001_REVISE_SPEC.md` を参照（`GET /api/hub/service-info` + 共通秘密 `HUB_SERVICE_INFO_SECRET` + `metrics[]`（MAU 含む））。以下は初版（歴史的記録）。
>
> **役割**: service-hub(O48)が pull するアプリ層指標エンドポイントを提供。MVP は最小指標(稼働/エラー数/ユーザー数程度)。契約スキーマは service-hub 側 SoT に従う。
> **タグ**: `cross-cutting`, `analytics`
> **最終更新**: 2026-05-27
> **入力アーティファクト**: `../../concept.md`(§6 service-hub / §4.6 指標), `../db/001_db_SPEC.md`, `./README.md`

---

## 1. 提供インターフェース
| 提供物 | シグネチャ | 期待動作 |
|---|---|---|
| `GET /api/service-info` | `→ ServiceInfo(JSON)` | アプリ層指標を返す。HUB が定期 pull。**PII を含めない**(集計値のみ、SEC-003) |
| `collectServiceInfo()` | `→ ServiceInfo` | DB 集計(users 数 / 直近エラー数 / 主要 KPI)+ uptime |

`ServiceInfo`(MVP 最小、契約は service-hub に追従):
```
{ service: "nazebako", status: "ok"|"degraded", uptimeSec, users: { total, verified },
  questions: { total }, investigations: { last24h }, errors: { last24h }, generatedAt }
```

## 2. 入出力
| メソッド | パス | 入力 | 出力 | 認証 |
|---|---|---|---|---|
| GET | `/api/service-info` | (なし or HUB 契約のトークン) | ServiceInfo JSON | 契約 SoT=service-hub(§8 論点-005) |

### 2.2 副作用
- DB: 集計 read のみ(書き込みなし)。
- レート制限(SEC-004): 公開エンドポイントとして IP レート制限 + 軽いキャッシュ(集計の頻回実行を避ける)。

## 3. データモデル
新規なし。users/questions/investigations の **集計値のみ**(個別行・PII を返さない)。

## 4. バリデーション + エラーケース
| ID | 条件 | 状態 | 備考 |
|---|---|---|---|
| E-01 | 集計クエリ失敗 | status=degraded + 200(HUB が判定) or 503 | HUB 契約に従う |
| E-02 | 認証契約あり(トークン)不一致 | 401 | 契約 SoT=service-hub |
| E-03 | 高頻度 pull | キャッシュ応答(例 60s) | コスト/負荷回避 |

## 5. 機能固有 NFR + 連携
### 5.1 NFR
| 項目 | 目標 | 根拠 |
|---|---|---|
| PII 非含有 | 集計値のみ(SEC-003) | プライバシー |
| 軽量 | キャッシュ + 軽集計、Functions コスト最小 | 無料枠 |
| 契約整合 | service-hub のスキーマに追従 | O48 |

### 5.2 連携
| 連携先 | 種別 | 内容 |
|---|---|---|
| service-hub | 提供(pull される) | 契約 SoT は service-hub。本サービスは最小実装で先行可 |
| _shared/db | 参照 | 集計 read |

## 6. タグ別追加項目
### 6.1 ログ・分析（analytics）
- 返す指標に PII を含めない。生成時刻・集計範囲を明示。

## 7. スコープ外
- HUB への push(本サービスは pull される側)。
- 詳細ダッシュボード(HUB 側の責務)。
- リアルタイムストリーム(定期 pull で十分)。

## 8. 未決事項（論点リスト）

### [論点-SVC-001] service-info 契約スキーマ + 認証（concept §8 論点-005 の確定）
- **影響範囲**: ServiceInfo 形, /api/service-info 認証
- **詰めるべき問い**: service-hub 側の確定スキーマ(フィールド/認証方式: 公開 or トークン)に合わせる。HUB が未確定なら MVP 最小で先行し、確定後に整合
- **推奨**: concept 論点-005 推奨どおり、service-hub の concept/SPEC を参照して契約確定後に整合。MVP は最小(status/users/questions/errors)で先行。認証はトークン(共有秘密)を既定の安全側に
- **判断期限**: service-hub 契約確定時(または本実装着手時に暫定確定)
- **担当**: seiji

## 9. 更新履歴
| 日付 | 変更概要 | 実行者 |
|---|---|---|
| 2026-05-27 | 初版作成(最小 ServiceInfo + pull + PII 非含有 + レート制限/キャッシュ。契約は service-hub 追従) | /flow:feature |
