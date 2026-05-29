// route-api: GET /api/quota（残数表示用）+ checkout kind バリデーション（donation 廃止）。
import { describe, expect, it, vi } from 'vitest';
import { randomUUID } from 'node:crypto';
import { routeApi, type RouteDeps } from './route-api';
import type { AiProvider } from '@/services/ai/ai-provider';
import type { PaymentProvider } from '@/services/billing/payment-provider';
import { makeTestDb } from '@/test/pglite';
import type { DB } from '@/db/client';

const ai: AiProvider = {
  name: 'gpt-4o-mini',
  complete: vi.fn(async () => ({ text: 'x', usage: { inputTokens: 1, outputTokens: 1 } })),
};
const payment: PaymentProvider = {
  createCheckout: vi.fn(async () => ({ checkoutUrl: 'https://stripe.test/cs_1', sessionId: 'cs_1' })),
  verifyWebhook: () => null,
};

async function deps(isVerified: boolean): Promise<{ d: RouteDeps; db: DB }> {
  const db = await makeTestDb();
  return {
    db,
    d: { db, ctx: { userId: randomUUID(), isVerified }, ai, payment, baseUrl: 'https://app.test' },
  };
}

describe('GET /api/quota', () => {
  it('guest(未検証)は lifetime 枠を返す', async () => {
    const { d } = await deps(false);
    const r = await routeApi(d, 'GET', '/api/quota', null);
    expect(r?.status).toBe(200);
    const q = r?.body as { periodType: string; freeRemaining: number; creditRemaining: number };
    expect(q.periodType).toBe('lifetime');
    expect(q.freeRemaining).toBeGreaterThan(0);
    expect(q.creditRemaining).toBe(0);
  });

  it('検証済は monthly 枠を返す', async () => {
    const { d } = await deps(true);
    const r = await routeApi(d, 'GET', '/api/quota', null);
    const q = r?.body as { periodType: string; freeLimit: number };
    expect(q.periodType).toBe('monthly');
    expect(q.freeLimit).toBe(20);
  });
});

describe('POST /api/checkout（donation 廃止）', () => {
  it("kind='donation' は 400 invalid kind", async () => {
    const { d } = await deps(false);
    const r = await routeApi(d, 'POST', '/api/checkout', { kind: 'donation' });
    expect(r?.status).toBe(400);
  });

  it("kind='ai_credit' は 200 でチェックアウト URL", async () => {
    const { d } = await deps(false);
    const r = await routeApi(d, 'POST', '/api/checkout', { kind: 'ai_credit' });
    expect(r?.status).toBe(200);
    expect((r?.body as { checkoutUrl: string }).checkoutUrl).toContain('stripe');
  });
});
