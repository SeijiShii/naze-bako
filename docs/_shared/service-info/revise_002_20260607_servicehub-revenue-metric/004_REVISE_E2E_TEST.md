# service-info E2E テスト計画（ServiceHUB 収益メトリクス追加）

> **入力**: `./001_REVISE_SPEC.md`, 既存 service-info contract
> **最終更新**: 2026-06-07

---

## 1. 変更 UC シナリオ
| シナリオ ID | 前提 | 操作 | 期待結果 |
|---|---|---|---|
| E-1 | 本番デプロイ済 + HUB 共通シークレット | `GET /api/hub/service-info`（正シークレット） | 200 + metrics[] に revenue_total_yen / credit_purchases_total / pdf_purchases_total を含む |

## 2. リグレッションシナリオ
| UC | シナリオ ID | 確認観点 |
|---|---|---|
| service-info auth | E-2 | シークレット不一致 401 / 未設定 401（fail-closed）が維持される |

## 3. 移行検証シナリオ
| シナリオ ID | 移行前 | 移行後期待 |
|---|---|---|
| M-1 | 0003 適用前（amount_yen 無し） | 適用後に列存在 + 既存行（なし）に DEFAULT 0 |

> 実課金を伴う収益反映の end-to-end 確認は `/flow:release` Phase 2/§3.4 #3.6 webhook 疎通スモークで担保（①と同時）: 実課金 1 回後に service-info の revenue_total_yen が増えることを read-only で確認。

## 4. 環境要件差分
変更なし（HUB_SERVICE_INFO_SECRET は既存）。

## 5. 期待 KPI
- HUB ダッシュボードに naze-bako の収益が表示される（③ service-hub consumer 実装後）。

## 6. 更新履歴
| 日付 | 変更概要 | 実行者 |
|---|---|---|
| 2026-06-07 | 初版 | /flow:revise |
