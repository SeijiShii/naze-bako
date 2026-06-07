// service-info の課金メトリクス（revise 001: ServiceHUB に収益を反映）。
// credits / pdf_purchases に保存した実額(amount_yen)を sum + 件数を自己申告する。
// webhook の実保存経路（handleWebhook）を通して end-to-end で検証する。
import { randomUUID } from 'node:crypto';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { DB } from '@/db/client';
import { users } from '@/db/schema';
import { handleWebhook } from '@/services/billing/webhook';
import type { PaymentProvider, WebhookEvent } from '@/services/billing/payment-provider';
import { collectServiceInfo, type Metric } from './collect';
import { makeTestDb } from '@/test/pglite';

type Ins = { insert: (t: unknown) => { values: (v: unknown) => Promise<unknown> } };
const metric = (metrics: Metric[], key: string): number | undefined =>
  metrics.find((m) => m.key === key)?.value;

const provider = (event: WebhookEvent): PaymentProvider => ({
  createCheckout: vi.fn(),
  verifyWebhook: () => event,
});

let db: DB;
const U = randomUUID();
beforeEach(async () => {
  db = await makeTestDb();
  await (db as unknown as Ins).insert(users).values({ id: U, clerkUserId: 'c_u', isVerified: true });
});

describe('service-info 課金メトリクス (revise 001)', () => {
  it('購入ゼロなら revenue=0 / 件数=0', async () => {
    const info = await collectServiceInfo(db, {});
    expect(metric(info.metrics, 'revenue_total_yen')).toBe(0);
    expect(metric(info.metrics, 'credit_purchases_total')).toBe(0);
    expect(metric(info.metrics, 'pdf_purchases_total')).toBe(0);
  });

  it('credit + pdf 購入の実額を sum し件数を申告する', async () => {
    const credit: WebhookEvent = {
      type: 'checkout.completed', kind: 'ai_credit', stripePaymentId: 'pi_c', userId: U, amount: 100,
    };
    const pdf: WebhookEvent = {
      type: 'checkout.completed', kind: 'pdf', stripePaymentId: 'pi_p', userId: U, amount: 100,
    };
    await handleWebhook(db, provider(credit), '{}', 'ok');
    await handleWebhook(db, provider(pdf), '{}', 'ok');

    const info = await collectServiceInfo(db, {});
    expect(metric(info.metrics, 'revenue_total_yen')).toBe(200);
    expect(metric(info.metrics, 'credit_purchases_total')).toBe(1);
    expect(metric(info.metrics, 'pdf_purchases_total')).toBe(1);
  });

  it('二重 webhook は冪等（収益が二重計上されない）', async () => {
    const credit: WebhookEvent = {
      type: 'checkout.completed', kind: 'ai_credit', stripePaymentId: 'pi_c', userId: U, amount: 100,
    };
    await handleWebhook(db, provider(credit), '{}', 'ok');
    await handleWebhook(db, provider(credit), '{}', 'ok'); // 二重
    const info = await collectServiceInfo(db, {});
    expect(metric(info.metrics, 'revenue_total_yen')).toBe(100);
    expect(metric(info.metrics, 'credit_purchases_total')).toBe(1);
  });

  it('revenue_total_yen は jpy 単位を申告', async () => {
    const info = await collectServiceInfo(db, {});
    const m = info.metrics.find((x) => x.key === 'revenue_total_yen');
    expect(m?.unit).toBe('jpy');
  });
});
