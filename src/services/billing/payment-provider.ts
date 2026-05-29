// Stripe を抽象化（O35 injectable）。実 StripeProvider は release（実キー必須）。テストは mock。
import type { PurchaseKind } from "./prices";

export interface CheckoutRequest {
  kind: PurchaseKind;
  userId?: string; // ai_credit/pdf は必須（呼び出し側で付与）
  amount: number;
  successUrl: string;
  cancelUrl: string;
}

export interface WebhookEvent {
  type: "checkout.completed";
  kind: PurchaseKind;
  stripePaymentId: string;
  userId: string | null;
  amount: number;
}

export interface PaymentProvider {
  createCheckout(
    req: CheckoutRequest,
  ): Promise<{ checkoutUrl: string; sessionId: string }>;
  /** raw body + 署名を検証し WebhookEvent を返す。署名不正は null。 */
  verifyWebhook(
    rawBody: string,
    signature: string | undefined,
  ): WebhookEvent | null;
}
