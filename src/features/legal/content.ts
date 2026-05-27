// 法務書類コンテンツ（_shared/legal）。原稿はここに集約し /legal/* ページがレンダリング。
// 販売者情報（氏名/住所/連絡先）は本人入力（Class C）→ release で確定。ここは枠 + 必須条項。
export const PRIVACY = {
  path: '/legal/privacy',
  title: 'プライバシーポリシー',
  // 必須: 取得目的 / 第三者提供(AI プロバイダ) / 開示請求 / 保管期間
  body: `当サービスは、問いの内容・利用状況を、サービス提供のために取得・保存します。
AI 調査機能では、入力された問いを外部 AI プロバイダ（第三者）へ送信します（送信前に個人情報の伏字処理を行います）。
取得した情報の開示・訂正・削除のご請求は窓口までご連絡ください。データは退会後一定期間保管後に削除します。`,
  clauses: ['第三者提供', 'AI', '開示', '保管'],
} as const;

export const TERMS = {
  path: '/legal/terms',
  title: '利用規約',
  // 必須: AI 機能のデータ扱い / 免責(AI 回答は概説) / 禁止事項
  body: `AI による回答は概説であり、正確性を保証しません。重要な判断は出典をご自身で確認してください。
機微な個人情報の入力はお控えください。第三者の権利を侵害する利用、不正アクセス等を禁止します。`,
  clauses: ['概説', '免責', '禁止'],
} as const;

export const TOKUSHOHO = {
  path: '/legal/specified-commercial-transactions',
  title: '特定商取引法に基づく表記',
  // 必須: 販売者情報(release で確定) / 価格 / 支払 / 提供時期 / 返品
  body: `販売事業者・代表者・所在地・連絡先: 〔公開前に確定〕（請求があれば遅滞なく開示します）
販売価格: 各 100 円（AI 追加回数 10 回 / PDF 書き出し）
支払方法: クレジットカード（Stripe）／ 提供時期: 決済後すみやかに
返品・キャンセル: デジタル役務の性質上、提供後の返金は原則不可です。`,
  clauses: ['価格', '支払', '提供時期', '返金', '原則不可'],
  needsOperatorInfo: true, // release で販売者情報を埋める（Class C）
} as const;

export const LEGAL_DOCS = [PRIVACY, TERMS, TOKUSHOHO] as const;
