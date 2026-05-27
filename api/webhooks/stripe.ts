// Stripe webhook（本番）。署名検証には *raw body* が必須のため body 自動パースを無効化して生バイトを読む。
// 冪等処理は handleWebhook（stripe_payment_id UNIQUE）。⚠ Vercel の raw body 取得は release で実機検証。
import type { VercelRequest, VercelResponse } from '@vercel/node';
import { createNeonDb } from '@/db/client';
import { StripeProvider } from '@/services/billing/stripe-provider';
import { handleWebhook, WebhookSignatureError } from '@/services/billing/webhook';

// Vercel: 署名検証のため body 自動パースを無効化（生 body を自前で読む）。
export const config = { api: { bodyParser: false } };

async function readRawBody(req: VercelRequest): Promise<string> {
  const chunks: Buffer[] = [];
  for await (const chunk of req) {
    chunks.push(typeof chunk === 'string' ? Buffer.from(chunk) : (chunk as Buffer));
  }
  return Buffer.concat(chunks).toString('utf8');
}

export default async function handler(req: VercelRequest, res: VercelResponse): Promise<void> {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'method not allowed' });
    return;
  }
  try {
    const rawBody = await readRawBody(req);
    const signature = req.headers['stripe-signature'];
    const sig = Array.isArray(signature) ? signature[0] : signature;
    const db = await createNeonDb();
    const result = await handleWebhook(db, new StripeProvider(), rawBody, sig);
    res.status(200).json(result);
  } catch (e) {
    if (e instanceof WebhookSignatureError) {
      res.status(400).json({ error: 'invalid signature' });
      return;
    }
    res.status(500).json({ error: (e as Error).message });
  }
}
