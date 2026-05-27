// service-info 集計（O48）: HUB が pull するアプリ層指標。PII 非含（集計値のみ、SEC-003）。
import { gte, sql } from 'drizzle-orm';
import type { DB } from '@/db/client';
import { investigations, questions, users } from '@/db/schema';

export interface ServiceInfo {
  service: 'nazebako';
  status: 'ok' | 'degraded';
  uptimeSec: number;
  users: { total: number; verified: number };
  questions: { total: number };
  investigations: { last24h: number };
  errors: { last24h: number }; // 詳細エラーは Sentry(外部)。ここは件数のみ（MVP は 0 固定）
  generatedAt: string;
}

type AnyDb = { select: (...a: unknown[]) => any }; // eslint-disable-line @typescript-eslint/no-explicit-any

async function count(db: DB, table: unknown, where?: unknown): Promise<number> {
  const d = db as unknown as AnyDb;
  let q = d.select({ c: sql<number>`count(*)::int` }).from(table);
  if (where) q = q.where(where);
  const rows = (await q) as { c: number }[];
  return rows[0]?.c ?? 0;
}

export async function collectServiceInfo(
  db: DB,
  opts: { uptimeSec: number; now?: Date; errorsLast24h?: number } = { uptimeSec: 0 },
): Promise<ServiceInfo> {
  const now = opts.now ?? new Date();
  const since = new Date(now.getTime() - 24 * 60 * 60 * 1000);
  const total = await count(db, users);
  const verified = await count(db, users, sql`is_verified = true`);
  const questionsTotal = await count(db, questions);
  const inv24 = await count(db, investigations, gte(investigations.createdAt, since));
  return {
    service: 'nazebako',
    status: 'ok',
    uptimeSec: opts.uptimeSec,
    users: { total, verified },
    questions: { total: questionsTotal },
    investigations: { last24h: inv24 },
    errors: { last24h: opts.errorsLast24h ?? 0 },
    generatedAt: now.toISOString(),
  };
}
