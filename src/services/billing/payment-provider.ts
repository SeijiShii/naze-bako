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

/**
 * 署名検証の結果。「署名不正(400)」と「署名 valid だが自サービス無関係(200 ack)」を
 * 別状態として表現する（混線すると同一 Stripe アカウントの他サービスイベントを
 * 誤って 400 にしてしまう → C20260612-001）。
 * - invalid_signature: 署名不正 or 署名/secret 欠落 → 呼び出し側 400
 * - irrelevant: 署名 valid だが自サービス対象外（他 event type / 他サービスの Checkout）→ 200 ack
 * - ok: 署名 valid かつ自サービス宛 → event を処理
 */
export type WebhookVerifyResult =
  | { status: "invalid_signature" }
  | { status: "irrelevant" }
  | { status: "ok"; event: WebhookEvent };

export interface PaymentProvider {
  createCheckout(
    req: CheckoutRequest,
  ): Promise<{ checkoutUrl: string; sessionId: string }>;
  /** raw body + 署名を検証する。署名不正のみ invalid_signature、自サービス無関係は irrelevant。 */
  verifyWebhook(
    rawBody: string,
    signature: string | undefined,
  ): WebhookVerifyResult;
}
