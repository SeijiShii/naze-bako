// 無料枠 + 買い切りクレジットの残管理・消費（消費順: 無料枠 → クレジット、spec-review R3）。
import type { DB } from '@/db/client';
import { aiUsageRepo, type PeriodType } from '@/db/repositories/ai-usage';
import { creditsRepo } from '@/db/repositories/credits';
import { FREE_QUOTA } from './prices';

export interface Quota {
  periodType: PeriodType;
  periodKey: string;
  freeLimit: number;
  freeUsed: number;
  freeRemaining: number;
  creditRemaining: number;
}

function periodFor(isVerified: boolean, now: Date): { type: PeriodType; key: string; limit: number } {
  return isVerified
    ? { type: 'monthly', key: now.toISOString().slice(0, 7), limit: FREE_QUOTA.MONTHLY_VERIFIED }
    : { type: 'lifetime', key: 'lifetime', limit: FREE_QUOTA.LIFETIME_ANON };
}

export async function getQuota(
  db: DB,
  userId: string,
  isVerified: boolean,
  now = new Date(),
): Promise<Quota> {
  const p = periodFor(isVerified, now);
  const used = await aiUsageRepo(db).used(userId, p.type, p.key);
  const creditRemaining = await creditsRepo(db).remainingTotal(userId);
  return {
    periodType: p.type,
    periodKey: p.key,
    freeLimit: p.limit,
    freeUsed: used,
    freeRemaining: Math.max(0, p.limit - used),
    creditRemaining,
  };
}

export class PaymentRequiredError extends Error {
  readonly status = 402;
  constructor(message = '追加回数がありません') {
    super(message);
    this.name = 'PaymentRequiredError';
  }
}

/** 消費順: 無料枠 → 買い切りクレジット。両方 0 なら 402。原子的（超過売りなし、R3）。 */
export async function consumeForInvestigation(
  db: DB,
  userId: string,
  isVerified: boolean,
  now = new Date(),
): Promise<{ source: 'free' | 'credit'; remaining: number }> {
  const p = periodFor(isVerified, now);
  const free = await aiUsageRepo(db).consumeFree(userId, p.type, p.key, p.limit);
  if (free) return { source: 'free', remaining: Math.max(0, p.limit - free.freeUsed) };
  const credit = await creditsRepo(db).consume(userId);
  if (credit) return { source: 'credit', remaining: credit.remaining };
  throw new PaymentRequiredError();
}
