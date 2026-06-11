// Stripe webhook: 署名検証 → 種別ごとに冪等処理（stripe_payment_id UNIQUE で二重 webhook 吸収）。
import { randomUUID } from "node:crypto";
import type { DB } from "@/db/client";
import { creditsRepo } from "@/db/repositories/credits";
import { pdfPurchases } from "@/db/schema";
import type { PaymentProvider } from "./payment-provider";
import { PRICES } from "./prices";

export class WebhookSignatureError extends Error {
  readonly status = 400;
  constructor() {
    super("invalid signature");
    this.name = "WebhookSignatureError";
  }
}

export async function handleWebhook(
  db: DB,
  provider: PaymentProvider,
  rawBody: string,
  signature: string | undefined,
): Promise<{ handled: boolean; kind?: string }> {
  const result = provider.verifyWebhook(rawBody, signature);
  if (result.status === "invalid_signature") throw new WebhookSignatureError();
  // 署名 valid だが自サービス無関係（他 event type / 他サービスの Checkout）は 200 ack。
  if (result.status === "irrelevant") return { handled: false };
  const event = result.event;

  const d = db as unknown as { insert: (t: unknown) => any }; // eslint-disable-line @typescript-eslint/no-explicit-any

  if (event.kind === "ai_credit") {
    if (!event.userId) return { handled: false, kind: event.kind };
    await creditsRepo(db).grant(
      event.userId,
      event.stripePaymentId,
      PRICES.AI_CREDIT_COUNT,
      event.amount, // 実課金額(円)を保存 → ServiceHUB 収益集計 (revise 001)
    );
    return { handled: true, kind: "ai_credit" };
  }

  if (event.kind === "pdf") {
    if (!event.userId) return { handled: false, kind: event.kind };
    await d
      .insert(pdfPurchases)
      .values({
        id: randomUUID(),
        userId: event.userId,
        stripePaymentId: event.stripePaymentId,
        status: "paid",
        amountYen: event.amount, // 実課金額(円)を保存 → ServiceHUB 収益集計 (revise 001)
      })
      .onConflictDoNothing({ target: pdfPurchases.stripePaymentId }); // 冪等
    return { handled: true, kind: "pdf" };
  }

  // 防御的フォールバック。未知 kind は provider が irrelevant で弾くため通常到達しない。
  return { handled: false, kind: event.kind };
}
