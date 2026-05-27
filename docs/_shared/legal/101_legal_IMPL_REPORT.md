# 実装レポート: _shared/legal

## 実装日時
2026-05-27 12:25 (JST) / モード: feature (cross-cutting, 連続実装 対象6)

## 関連ドキュメント
001/002/003 + [AI_LOG](../AI_LOG/D20260527_025_tdd__shared_legal.md)

## 変更一覧
- `src/features/legal/content.ts`: 3 書類(PRIVACY 第三者提供/AI、TERMS 概説免責、TOKUSHOHO 価格/返金原則不可)。販売者情報は needsOperatorInfo=true で release 確定
- `src/features/legal/gate.ts`: requiredConsents(課金=特商法込)/ hasAllConsents / paidFeaturesEnabled(公開ゲート env フラグ)
- `src/components/legal/consent-gate.tsx`: 未同意は子ブロック + 同意 UI
- `src/components/legal/legal-footer.tsx`: 3 法務リンク

## 実装計画からの差分
| 項目 | 内容 |
|---|---|
| 設計判断 | 公開ゲートを env フラグ(LEGAL_TOKUSHOHO_READY)+ 純関数化しテスト可能に |
| 省略(委譲) | /legal/* ルーティングページは app-shell(questions)。販売者情報の実値は release(本人入力 Class C) |
| 想定外 | なし |

## PR Description
### タイトル
_shared/legal: 法務 3 書類 + 同意ゲート + 公開ゲート
### 概要
プラポリ/規約/特商法のコンテンツ + ConsentGate(課金前同意必須) + 公開ゲート(特商法未整備で有料機能を出さない、投げ銭先行可)。
### テスト
- 10 件 GREEN(コンテンツ 3 + gate 3 + ConsentGate 3 + footer 1)。typecheck ✓ / lint ✓
