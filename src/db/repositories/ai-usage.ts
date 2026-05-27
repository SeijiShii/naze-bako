// ai_usage リポジトリ — 無料枠の原子的消費（超過売りなし）。
// 検証済=monthly(月20) / 匿名=lifetime。消費は INSERT ... ON CONFLICT ... DO UPDATE ... WHERE で原子化。
import { and, eq, lt, sql } from 'drizzle-orm';
import type { DB } from '../client';
import { aiUsage } from '../schema';

export type PeriodType = 'monthly' | 'lifetime';

export function aiUsageRepo(db: DB) {
  const d = db as unknown as {
    insert: (t: unknown) => any; // eslint-disable-line @typescript-eslint/no-explicit-any
    select: (...a: unknown[]) => any; // eslint-disable-line @typescript-eslint/no-explicit-any
  };
  return {
    /** 無料枠を 1 消費。成功時 {freeUsed} を返し、上限到達なら null（消費しない）。 */
    async consumeFree(
      userId: string,
      periodType: PeriodType,
      periodKey: string,
      limit: number,
    ): Promise<{ freeUsed: number } | null> {
      if (limit <= 0) return null;
      const rows = (await d
        .insert(aiUsage)
        .values({ userId, periodType, periodKey, freeUsed: 1 })
        .onConflictDoUpdate({
          target: [aiUsage.userId, aiUsage.periodType, aiUsage.periodKey],
          set: { freeUsed: sql`${aiUsage.freeUsed} + 1`, updatedAt: sql`now()` },
          setWhere: lt(aiUsage.freeUsed, limit),
        })
        .returning({ freeUsed: aiUsage.freeUsed })) as { freeUsed: number }[];
      return rows[0] ?? null;
    },

    /** 現在の消費数（無ければ 0）。 */
    async used(userId: string, periodType: PeriodType, periodKey: string): Promise<number> {
      const rows = (await d
        .select({ freeUsed: aiUsage.freeUsed })
        .from(aiUsage)
        .where(
          and(
            eq(aiUsage.userId, userId),
            eq(aiUsage.periodType, periodType),
            eq(aiUsage.periodKey, periodKey),
          ),
        )
        .limit(1)) as { freeUsed: number }[];
      return rows[0]?.freeUsed ?? 0;
    },
  };
}
