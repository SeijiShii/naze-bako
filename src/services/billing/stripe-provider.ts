// 実 Stripe プロバイダ（O35 実装アーム、release で実キー配線）。PaymentProvider 準拠。
// 一律 ¥100（JPY はゼロ桁通貨 → unit_amount=金額そのまま）。webhook は署名検証必須。
import Stripe from "stripe";
import type {
  CheckoutRequest,
  PaymentProvider,
  WebhookVerifyResult,
} from "./payment-provider";
import type { PurchaseKind } from "./prices";

const LABEL: Record<PurchaseKind, string> = {
  ai_credit: "AI 追加回数（10 回パック）",
  pdf: "好奇心ノート PDF",
};

export class StripeProvider implements PaymentProvider {
  private readonly client: Stripe;

  constructor(
    secretKey = process.env.STRIPE_SECRET_KEY,
    private readonly webhookSecret = process.env.STRIPE_WEBHOOK_SECRET,
  ) {
    if (!secretKey) throw new Error("STRIPE_SECRET_KEY is not set");
    this.client = new Stripe(secretKey);
  }

  async createCheckout(
    req: CheckoutRequest,
  ): Promise<{ checkoutUrl: string; sessionId: string }> {
    const session = await this.client.checkout.sessions.create({
      mode: "payment",
      line_items: [
        {
          price_data: {
            currency: "jpy",
            unit_amount: req.amount, // JPY ゼロ桁通貨
            product_data: { name: LABEL[req.kind] },
          },
          quantity: 1,
        },
      ],
      success_url: req.successUrl,
      cancel_url: req.cancelUrl,
      metadata: { kind: req.kind, userId: req.userId ?? "" },
    });
    if (!session.url) throw new Error("Stripe checkout session has no url");
    return { checkoutUrl: session.url, sessionId: session.id };
  }

  verifyWebhook(
    rawBody: string,
    signature: string | undefined,
  ): WebhookVerifyResult {
    if (!signature || !this.webhookSecret)
      return { status: "invalid_signature" };
    let event: Stripe.Event;
    try {
      event = this.client.webhooks.constructEvent(
        rawBody,
        signature,
        this.webhookSecret,
      );
    } catch {
      return { status: "invalid_signature" }; // 署名不正のみ 400
    }
    // 以降は署名 valid。自サービス対象外は irrelevant (200 ack) として弾く。
    // 同一 Stripe アカウントの他サービスのイベントもここに届くため、署名不正と混同しない。
    if (event.type !== "checkout.session.completed")
      return { status: "irrelevant" };
    const session = event.data.object as Stripe.Checkout.Session;
    const kind = session.metadata?.kind as PurchaseKind | undefined;
    if (kind !== "ai_credit" && kind !== "pdf") return { status: "irrelevant" }; // 他サービスの Checkout / 廃止済 kind
    const userId = session.metadata?.userId ? session.metadata.userId : null;
    const stripePaymentId =
      typeof session.payment_intent === "string"
        ? session.payment_intent
        : session.id;
    return {
      status: "ok",
      event: {
        type: "checkout.completed",
        kind,
        stripePaymentId,
        userId,
        amount: session.amount_total ?? 0,
      },
    };
  }
}
