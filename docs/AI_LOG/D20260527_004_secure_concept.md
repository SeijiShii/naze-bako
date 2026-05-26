# D20260527_004 — /flow:secure --phase=design --scope=concept

**状態**: 完了
**コマンド**: /flow:secure --phase=design --scope=concept
**実行日**: 2026-05-27
**対象**: プロダクト全体(concept.md、機能 SPEC 未生成)
**decision 範囲**: D20260527-025〜031

## 主要決定サマリ
- PJ 性質: 複数ユーザー / 公開 / 有償 / 個人情報あり / AI あり / 国内向け(「単一ユーザー設計」は協働なしの意。認可上は複数ユーザー)
- 適用観点: 5 件(O23-O27、PJ 性質フィルタ後)。O28 は --phase=deps で別途
- 検出: Critical 0 / High 4 / Medium 0 / Low 0 / Info 1(O25 対応済み)
- 法令必須: 1 件(SEC-003 / O26)
- High 4 件は concept scope のため全て accepted-as-requirement(§3.1 NFR 要件化 + §8 論点-006〜009 登録)
- 生成: docs/SECURITY_REVIEW_20260527.md / concept §3.1 NFR / concept §8 論点-006〜009

## decision ログ(append-only)

- id: D20260527-025
  question: Step 0-1 入力収集 + PJ 性質判定
  chosen: |
    concept.md Read(§1/§3/§4/§5/§6/§9)+ perspectives O23-O28 Read。
    軽量 grep: .gitignore が .env* を除外(OK)、.env.example/src/ 未生成(concept phase 想定どおり)、過去 secure 0 件。
    PJ 性質=複数ユーザー/公開/有償/個人情報あり/AI あり/国内。
  chosen_type: auto-recommended
  context: |
    「単一ユーザー設計」(協働なし)を認可上の単一ユーザーと誤判定しないことが要点。
    各ユーザーが own data を持つ公開サービス → O23 は require[複数ユーザー]に該当(skip しない)。

- id: D20260527-026
  question: SEC-001 [O23] 所有者分離・認可 の severity + route
  chosen: severity=High / route=accepted-as-requirement(§3.1 NFR + 論点-006)
  chosen_type: auto-recommended
  context: |
    Neon RLS 非対応で DB 安全網なし、所有者条件はアプリ層任せ=書き忘れで他人の問い露出。
    §3 NFR に方針明示=部分対応。集約強制レイヤ + 認可マトリクスを feature 設計時に要求。
  depends_on: D20260527-025

- id: D20260527-027
  question: SEC-002 [O24] 入力検証・出力サニタイズ の severity + route
  chosen: severity=High / route=accepted-as-requirement(§3.1 NFR + 論点-007)
  chosen_type: auto-recommended
  context: |
    concept に入力検証/出力サニタイズ明示なし(未対応)。AI 出力 Markdown の XSS + PDF/CSV の
    CSV インジェクションが主リスク。SQLi は Drizzle で緩和、MVP は外部 fetch なしで SSRF 対象外。
    Zod + rehype-sanitize + CSV エスケープを要件化。
  depends_on: D20260527-025

- id: D20260527-028
  question: SEC-003 [O26] PII ログ漏洩 の severity + route(法令必須)
  chosen: severity=High(legal_required、除外不可)/ route=accepted-as-requirement(§3.1 NFR + 論点-008)
  chosen_type: auto-recommended
  context: |
    AI 送信前 scrub は明示=部分対応。Sentry beforeSend マスク + コストログ非 PII 化が未確定。
    委託先(Sentry/AI)への PII 流出は個人情報保護法の漏洩扱い。legal_required のため強制要件化。
  depends_on: D20260527-025

- id: D20260527-029
  question: SEC-004 [O27] レート制限・濫用対策 の severity + route
  chosen: severity=High / route=accepted-as-requirement(§3.1 NFR + 論点-009)
  chosen_type: auto-recommended
  context: |
    有料 AI を叩く調査 API がコスト爆発の温床。無料枠(論点-002)はコスト障壁だが req レベルの
    レート制限とは別レイヤ。ログイン不要の投げ銭/feedback/service-info も乱用面。
    IP+ユーザー単位レート制限 + 必要に応じ Turnstile を要件化。
  depends_on: D20260527-025

- id: D20260527-030
  question: O25 秘密情報管理 の判定
  chosen: severity=Info(対応済み)/ 注記のみ(論点化なし)+ VITE_ プレフィックス露出注意を §3.1 に追加要件化
  chosen_type: auto-recommended
  context: |
    §4.5.3/§10.7 で .env 管理・server side 限定・gitleaks 確定済。.gitignore も .env* 除外を確認。
    追加: SECRET を VITE_ で公開しない / scaffold 時に .env.example 作成。
  depends_on: D20260527-025

- id: D20260527-031
  question: 論点登録 + §3.1 NFR 追記 + L1 レポート生成
  chosen: |
    concept §3.1 セキュリティ要件(auto-gen マーカー)に 4 High + O25 注記を要件化。
    concept §8 に論点-006〜009 を status=accepted-as-requirement で登録。
    docs/SECURITY_REVIEW_20260527.md 生成。
  chosen_type: auto-recommended
  context: concept §3 が §3.1 を予約済だったため要件化が自然な着地。Class A(git/AI_LOG tracked)。
  depends_on: [D20260527-026, D20260527-027, D20260527-028, D20260527-029, D20260527-030]

## 生成・更新ファイル
- docs/SECURITY_REVIEW_20260527.md(新規)
- docs/concept.md(§3.1 NFR 追記 + §8 論点-006〜009 追記)
- docs/AI_LOG/D20260527_004_secure_concept.md(本ファイル)
- docs/AI_LOG/INDEX.md(再生成)

## 学習・改善
- なし(既存プロトコルどおり)。PJ 性質判定で「単一ユーザー設計(協働なし)≠ 認可上の単一ユーザー」の区別が重要だった点を記録。
