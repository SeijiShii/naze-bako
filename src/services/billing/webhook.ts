// Stripe webhook: 署名検証 → 種別ごとに冪等処理（stripe_payment_id UNIQUE で二重 webhook 吸収）。
import { randomUUID } from 'node:crypto';
import type { DB } from '@/db/client';
import { creditsRepo } from '@/db/repositories/credits';
import { donations, pdfPurchases } from '@/db/schema';
import type { PaymentProvider } from './payment-provider';
import { PRICES } from './prices';

export class WebhookSignatureError extends Error {
  readonly status = 400;
  constructor() {
    super('invalid signature');
    this.name = 'WebhookSignatureError';
  }
}

export async function handleWebhook(
  db: DB,
  provider: PaymentProvider,
  rawBody: string,
  signature: string | undefined,
): Promise<{ handled: boolean; kind?: string }> {
  const event = provider.verifyWebhook(rawBody, signature);
  if (!event) throw new WebhookSignatureError();

  const d = db as unknown as { insert: (t: unknown) => any }; // eslint-disable-line @typescript-eslint/no-explicit-any

  if (event.kind === 'ai_credit') {
    if (!event.userId) return { handled: false, kind: event.kind };
    await creditsRepo(db).grant(event.userId, event.stripePaymentId, PRICES.AI_CREDIT_COUNT);
    return { handled: true, kind: 'ai_credit' };
  }

  if (event.kind === 'pdf') {
    if (!event.userId) return { handled: false, kind: event.kind };
    await d
      .insert(pdfPurchases)
      .values({
        id: randomUUID(),
        userId: event.userId,
        stripePaymentId: event.stripePaymentId,
        status: 'paid',
      })
      .onConflictDoNothing({ target: pdfPurchases.stripePaymentId }); // 冪等
    return { handled: true, kind: 'pdf' };
  }

  // donation（ゲスト可）
  await d
    .insert(donations)
    .values({
      id: randomUUID(),
      userId: event.userId,
      stripePaymentId: event.stripePaymentId,
      amount: event.amount,
    })
    .onConflictDoNothing({ target: donations.stripePaymentId }); // 冪等
  return { handled: true, kind: 'donation' };
}
