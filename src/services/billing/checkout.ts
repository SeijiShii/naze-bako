// Checkout 作成（一律 ¥100）。kind 別に金額/メタを決定。ai_credit/pdf とも userId 必須。
import type { PaymentProvider } from "./payment-provider";
import { PRICES, type PurchaseKind } from "./prices";

const AMOUNT: Record<PurchaseKind, number> = {
  ai_credit: PRICES.AI_CREDIT,
  pdf: PRICES.PDF,
};

export async function createCheckout(
  provider: PaymentProvider,
  input: {
    kind: PurchaseKind;
    userId?: string;
    successUrl: string;
    cancelUrl: string;
  },
): Promise<{ checkoutUrl: string }> {
  if (!input.userId) {
    throw new Error("userId required for ai_credit/pdf");
  }
  const { checkoutUrl } = await provider.createCheckout({
    kind: input.kind,
    userId: input.userId,
    amount: AMOUNT[input.kind],
    successUrl: input.successUrl,
    cancelUrl: input.cancelUrl,
  });
  return { checkoutUrl };
}
