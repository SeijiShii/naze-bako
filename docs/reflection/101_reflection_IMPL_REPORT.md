# 実装レポート: reflection

## 実装日時
2026-05-27 14:55 (JST) / モード: feature (連続実装 対象11, read-only)

## 変更一覧
- `api.ts`: getReflection(ownedRepo.findMany 所有者強制 → JS 集計: totals/resolveRate/themes(tag 頻度降順)/timeline(月 or 年バケット))
- `ReflectionDashboard.tsx`: 今月の問い/テーマ/好奇心の地図(自作 CSS バー、トークン追従、煽らない・空状態は咎めない)

## 実装計画からの差分
| 項目 | 内容 |
|---|---|
| 設計判断 | R2 ownedAggregate でなく findMany+JS 集計(MVP 規模、tags 配列の集計が容易)。SEC-001 は findMany が担保。大規模化時に SQL 集計へ revise |
| 省略(委譲) | period 切替 UI のルーティング・実 API 結線は統合。E2E は /flow:e2e |

## PR Description
### タイトル
reflection: 月次/年次振り返り + 好奇心の地図(read-only)
### 概要
自分の問いを集計(件数/解決率/テーマ/時系列)。所有者強制、競争/煽りなし、空状態も咎めない。
### テスト
- 6 件 GREEN(api 4 + dashboard 2)。typecheck ✓ / lint ✓
