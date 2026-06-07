// Stripe webhook（本番）。署名検証には *raw body* が必須のため、生バイト列を自前で読む。
// 冪等処理は handleWebhook（stripe_payment_id UNIQUE）。
//
// ⚠ raw body 保持の要点（CF-20260607-001）:
//   この関数の .vc-config.json は scripts/vercel-fn-config.mjs の RAW_BODY_ROUTES により
//   `shouldAddHelpers:false` で生成される。これにより Vercel ランチャは body を事前パース/消費
//   せず、生バイト列が保持される（署名検証はバイト列一致が前提）。
//   helpers が付かない＝ req.body / res.json / res.status が無いので、生 stream を読み生 res で応答する。
//   （@vercel/node の `export const config = { api: { bodyParser:false } }` は custom esbuild ビルドでは
//    読まれず無効なので使わない。制御はビルダー側 RAW_BODY_ROUTES が SoT。）
import type { IncomingMessage, ServerResponse } from 'node:http';
import { createNeonDb } from '@/db/client';
import { StripeProvider } from '@/services/billing/stripe-provider';
import { handleWebhook, WebhookSignatureError } from '@/services/billing/webhook';

/** 生 stream を読み切って UTF-8 文字列にする（複数チャンク連結 + マルチバイト境界跨ぎ対応）。 */
export async function readRawBody(req: IncomingMessage): Promise<string> {
  const chunks: Buffer[] = [];
  for await (const chunk of req) {
    chunks.push(typeof chunk === 'string' ? Buffer.from(chunk) : (chunk as Buffer));
  }
  return Buffer.concat(chunks).toString('utf8');
}

function send(res: ServerResponse, status: number, body: unknown): void {
  res.statusCode = status;
  res.setHeader('content-type', 'application/json');
  res.end(JSON.stringify(body));
}

export default async function handler(req: IncomingMessage, res: ServerResponse): Promise<void> {
  if (req.method !== 'POST') {
    send(res, 405, { error: 'method not allowed' });
    return;
  }
  try {
    const rawBody = await readRawBody(req);
    const signature = req.headers['stripe-signature'];
    const sig = Array.isArray(signature) ? signature[0] : signature;
    const db = await createNeonDb();
    const result = await handleWebhook(db, new StripeProvider(), rawBody, sig);
    send(res, 200, result);
  } catch (e) {
    if (e instanceof WebhookSignatureError) {
      send(res, 400, { error: 'invalid signature' });
      return;
    }
    send(res, 500, { error: (e as Error).message });
  }
}
