<!-- auto-generated-start -->
# 設計レビューレポート（プロダクト全体・統合整合） — なんで?の貯金箱

**レビュー日**: 2026-05-27
**レビュー実施者**: Claude (Opus 4.7) + seiji
**対象**: 全 12 対象（横断 7 + 機能 5）の設計 4 文書
**入力**: 各 001-004 + concept.md + design-system.md + SECURITY_REVIEW
**観点ソース**: 組み込みチェックリスト + ~/.claude/review-perspectives.md (P1-P28)
**モード**: auto-pick
**severity-threshold**: low
**特記**: 全対象を 1 セッションで連続設計したため、本レビューは「実コード drift」でなく **設計間の統合整合**（インターフェース接続 / 責務境界 / 再利用 / 実装順序）を主眼とする（greenfield、src/ 未生成）。

## 1. レビューサマリー

| 観点 | 評価 | 備考 |
|---|---|---|
| 仕様の明確性 | OK | 各 SPEC は UC/IF/データ/エラー/NFR を網羅 |
| 既存パターンとの一貫性 | OK | greenfield。設計内で SEC/interface パターンが一貫 |
| インターフェース接続整合 | 要確認→是正 | ownedRepo 集計メソッド不足(R2)、消費契約(R3) |
| 実装順序・bootstrap | 要確認→是正 | ツール雛形の配置順(R1) |
| 責務逸脱 | OK | 各対象の責務は分離。scrubPII/rate-limit/PRICES は共有元が単一 |
| 既存実装の再利用 (P3/P19) | OK | scrubPII(ai)/ownedRepo(db)/PRICES(billing)/rate-limit(共有)を各 feature が再利用、二重実装なし |
| トランザクション境界 (P9) | 要確認→是正 | investigate↔billing 消費 tx を明示(R3) |
| 集計 null 契約 (P17) | 要確認→是正 | reflection 集計は代替値返却に統一(R2) |
| 権限・認可 | OK | SEC-001 を全 user スコープで ownedRepo に集約 |
| テストカバレッジ | OK | 各 003/004 が正常/異常/境界 + SEC 100% を規定 |

## 2. 指摘事項 (severity 降順)

### [R1] プロジェクトツール雛形の実装順序 (severity=High)
- **対象**: questions/002_PLAN(Phase 3.5) → db/002_PLAN
- **現状**: app/api bootstrap(package.json/tsconfig/vite/vercel/CI/dev.sh + UI shell)が questions(P3)の Phase 3.5 に一括。
- **問題**: db/ui/auth/ai/billing(P1/P2)は questions より先に実装される。コードが動く土台(package.json 等)が無いと P1/P2 を実装・テストできない。
- **推奨**: ツール雛形を **db Phase 0**(最初の実装対象)に前倒し。UI app shell(ルーティング/AppShell/auth 配線)は questions に残す。
- **種別**: 指摘事項(自動反映)
- **chosen**: bootstrap を分割（ツール土台=db Phase 0 / UI shell=questions Phase 3.5）
- **反映先**: db/002_PLAN(Phase 0 新設)、questions/002_PLAN(Phase 3.5 を UI 限定に narrow)

### [R3] investigate↔billing の消費契約・トランザクション境界 (severity=Medium, P9)
- **対象**: investigate/001_SPEC §6.2、billing/001_SPEC consumeForInvestigation
- **現状**: investigate は「AI 成功時のみ消費」(論点-INV-002)、billing は即時条件付き減算。両者の順序契約が曖昧。
- **問題**: 消費タイミング・並行レース・AI 失敗時の扱いがコマンド間で未確定だと実装で齟齬。
- **推奨**: (1)getQuota 事前チェック(0 なら Paywall)→(2)ai.investigate→(3)成功時のみ consumeForInvestigation を investigation 記録と同一 tx。条件付き UPDATE で並行安全。稀な「事前 OK→consume 402」は AI コストのみ運営負担(ユーザー非課金)。
- **種別**: 設計判断項目(auto-pick)
- **chosen**: 上記フローを契約として明文化(予約方式は不採用)
- **反映先**: investigate/001_SPEC §6.2(billing との契約 + レース注記)

### [R2] reflection の所有者強制集計メソッド (severity=Medium, P17)
- **対象**: db/001_SPEC §1.1、reflection/001_SPEC §6.1
- **現状**: db の ownedRepo は CRUD のみ。reflection は集計(count/groupCount/timeBucket)を要するが、所有者強制の集計 IF が未提供。
- **問題**: 集計を生 db で書くと user_id 強制を書き忘れる経路(SEC-001 リスク)。集計 0 件の null/代替値契約も未定(P17)。
- **推奨**: db に `ownedAggregate(table)`(count/groupCount/timeBucket、user_id 強制、0 件は代替値)を追加。reflection はこれを使用。
- **種別**: 指摘事項(自動反映)
- **chosen**: ownedAggregate を db に追加、reflection が参照
- **反映先**: db/001_SPEC §1.1(ownedAggregate 行追加)、reflection/001_SPEC §6.1

### [R4] 共有ユーティリティの所有明示 (severity=Low, P3)
- **対象**: rate-limit(ai/002_PLAN の `src/lib/rate-limit.ts`)
- **現状**: rate-limit は ai/billing/feedback/investigate/service-info が使用するが、ai の PLAN 内に記載。
- **問題**: 共有 lib の所有が ai に見え、他対象から「再実装」される懸念(軽微)。
- **推奨**: `src/lib/rate-limit.ts` は**横断共有 lib**(配置は既に top-level `src/lib`)。所有=横断、ai が初回実装し他は import 再利用と明記。
- **種別**: 指摘事項(記録のみ、配置は既に適切)
- **chosen**: 横断共有として明示(コード移動不要、再利用ルール記録)
- **反映先**: 本レポートに記録(各 PLAN は src/lib 参照で既に整合)

## 3. コードベース調査結果
### 3.1 既存パターン
- src/ 未生成(greenfield)。既存実装 drift なし。設計内の規約(SEC-001 ownedRepo / interface 分離 O35 / messages catalog / design トークン)が一貫しているかを評価。
### 3.2 影響範囲分析
- greenfield のため既存呼び出し元なし。代わりに**設計間の依存契約**を確認: db←(全 feature)、auth←(questions/investigate/feedback)、ai←investigate/feedback(scrubPII)、billing←investigate/export、ui←(全 UI)。循環なし(concept §1.3.4 と整合)。
### 3.3 責務評価
- 責務逸脱なし。scrubPII=ai 単独所有(feedback 再利用)、ownedRepo/ownedAggregate=db 単独、PRICES=billing 単独、rate-limit=横断共有。再利用は import で二重実装なし(P3/P19 OK)。

## 4. 設計判断ログ

| # | 判断項目 | 結論 | chosen_type | 反映先 |
|---|---|---|---|---|
| D1 (R1) | ツール雛形の配置順 | db Phase 0 へ前倒し + questions は UI shell | auto-recommended | db/questions PLAN |
| D2 (R3) | 消費契約の順序 | getQuota→AI→成功時 consume(tx)、予約なし | auto-recommended | investigate SPEC |
| D3 (R2) | 集計の所有者強制 IF | db に ownedAggregate 追加、0 件代替値 | auto-recommended | db SPEC / reflection SPEC |
| D4 (R4) | rate-limit 所有 | 横断共有 lib(src/lib)、ai 初回実装 | auto-recommended | 本レポート |

## 5. 次のステップ
- 反映済み設計を確認 → `/flow:tdd`(Phase 3 連続実装)。実装順は db(Phase 0 雛形含む)→ ui → auth → ai → billing → legal → service-info → questions(UI shell)→ feedback → investigate → reflection → export。
- 各 feature の 905_*_SPEC_REVIEW.md は本マスターを参照。
<!-- auto-generated-end -->
