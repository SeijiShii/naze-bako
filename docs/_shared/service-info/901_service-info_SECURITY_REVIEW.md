<!-- auto-generated-start -->
# 設計レベル脆弱性レビュー — _shared/service-info (O48 retrofit 後)

**レビュー日**: 2026-05-30
**レビュー実施者**: Claude (Opus 4.8 1M) + seiji
**対象**: _shared/service-info（新エンドポイント GET /api/hub/service-info）
**入力**: revise_001_o48-hub-contract/{001_REVISE_SPEC,002_REVISE_PLAN} + 実装 (collect.ts/route.ts) + concept §3 NFR
**観点ソース**: ~/.claude/flow-data/perspectives.md (O23-O27) + O28 (deps)
**severity-threshold**: medium
**契機**: /flow:auto §3.0c release-pre（O48 retrofit で新 endpoint surface 追加 → 再レビュー）

## 1. PJ 性質判定
複数ユーザー（各自 own data の公開サービス）/ 公開 / 有償 / 個人情報あり / AI あり / 国内（concept §1 確定値を採用）。

## 2. 脆弱性パターン照合結果

### 2.1 サマリ
- Critical: 0 / High: 0 / Medium: 0 / Low: 2 / Info: 0
- 法令必須 (O26 PII): 1 件、**対応済み**
- §8 登録: 0 件（Critical/High なし）

### 2.2 詳細

#### [O23 認可] HUB 共通シークレット認証 — 対応済み ✅
- 認証 = `Authorization: Bearer <HUB_SERVICE_INFO_SECRET>`、不一致/欠落/expected 未設定はすべて 401（fail-safe）。
- ユーザー ctx 非依存（HUB pull 専用）。返却は集計値のみで他ユーザーデータ露出なし。SEC-001 の所有者分離は本 endpoint に非該当（個別行を返さない）。

#### [O24 入力検証] — 対応済み ✅
- GET、body/クエリパラメータ不使用。注入サーフェスなし。path/method を厳密一致で判定。

#### [O25 秘密情報] — 対応済み ✅
- `HUB_SERVICE_INFO_SECRET` は env 経由（`.env.example` に記載、ハードコードなし）。秘密をレスポンス/ログに出力しない（401 は固定文言）。

#### [O26 PII ログ漏洩] (legal_required) — 対応済み ✅
- collect は集計値（件数）のみ返却、PII（clerk_user_id/問い本文）非含。unit テスト「PII 非含」で機械検証。MAU も件数のみ（個別 userId を返さない）。

#### [O27 レート制限] — Low（許容、注記）
- 専用 rate limiter なし。緩和要因: ①シークレット認証（不正秘密は collect 前に 401 = 安価・DB 非ヒット）②60s 値キャッシュ（正規 pull の集計コスト抑制）③HUB のみが秘密を保持。
- 残リスク: 認証済み主体（HUB）の過剰 pull のみで実害低。将来 IP rate limit 追加は容易（`inMemoryRateLimiter`/Upstash 流用）。本 release ではブロッカーにしない。

#### [非定数時間比較] — Low（許容、注記）
- `token !== opts.expectedSecret` は非定数時間。緩和: 秘密は高エントロピー（64桁推奨）でネットワーク越しタイミング攻撃は非現実的。将来 `timingSafeEqual` 化を検討（任意）。

## 3. §8 未決事項に登録した論点
なし（Critical/High 0）。Low 2 件は本レポートに注記、論点化せず。

## 4. L4 依存スキャン
- 本 retrofit で package.json/lockfile **変更なし**（新規 dep 追加なし、handler.ts 削除 + route.ts 追加はソースのみ）。
- 既存 `SECURITY_DEPS_20260530` 有効: 本番出荷物 runtime CVE 0、dev-only High 6 accepted。再スキャン不要。

## 5. 次のステップ
- Critical/High なし → release-pre security gate 通過。redeploy（Class B）へ進める。
- 任意フォローアップ（非ブロッカー）: O27 IP rate limit / timingSafeEqual。次回 revise 時に検討。
<!-- auto-generated-end -->
