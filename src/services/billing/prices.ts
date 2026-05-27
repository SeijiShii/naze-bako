// O43 価格透明性の SoT。UI はここを参照して「100 円で 10 回」等を CTA より前に明示する。
export const PRICES = {
  AI_CREDIT: 100, // 円（買い切り 1 パック）
  AI_CREDIT_COUNT: 10, // 回 / パック
  PDF: 100,
  DONATION: 100,
  CURRENCY: 'jpy',
} as const;

// 無料枠（論点-BILL-001 / 論点-002）
export const FREE_QUOTA = {
  MONTHLY_VERIFIED: 20, // 検証済: 月 20 回リセット
  LIFETIME_ANON: 5, // 匿名: 生涯 5 回（実コストを見て調整）
} as const;

export type PurchaseKind = 'ai_credit' | 'pdf' | 'donation';
