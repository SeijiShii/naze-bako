// credits リポジトリ — 買い切り(無期限)の冪等付与 + 原子的消費(超過売りなし)。
import { and, eq, gt, sql } from "drizzle-orm";
import type { DB } from "../client";
import { credits } from "../schema";

export function creditsRepo(db: DB) {
  const d = db as unknown as {
    insert: (t: unknown) => any; // eslint-disable-line @typescript-eslint/no-explicit-any
    update: (t: unknown) => any; // eslint-disable-line @typescript-eslint/no-explicit-any
    select: (...a: unknown[]) => any; // eslint-disable-line @typescript-eslint/no-explicit-any
  };
  return {
    /** webhook 冪等付与: stripe_payment_id UNIQUE。既付与なら null（二重 webhook を吸収）。 */
    async grant(
      userId: string,
      stripePaymentId: string,
      total = 10,
      amountYen = 0,
    ): Promise<{ id: string; remaining: number } | null> {
      const rows = (await d
        .insert(credits)
        .values({
          id: crypto.randomUUID(),
          userId,
          kind: "ai_investigation",
          total,
          remaining: total,
          stripePaymentId,
          amountYen,
        })
        .onConflictDoNothing({ target: credits.stripePaymentId })
        .returning({ id: credits.id, remaining: credits.remaining })) as {
        id: string;
        remaining: number;
      }[];
      return rows[0] ?? null;
    },

    /** 原子的に 1 消費。remaining>0 の最古行を 1 減算し remaining を返す。残ゼロなら null。 */
    async consume(userId: string): Promise<{ remaining: number } | null> {
      const target = sql`(
        select ${credits.id} from ${credits}
        where ${credits.userId} = ${userId} and ${credits.remaining} > 0
        order by ${credits.createdAt} asc
        limit 1
      )`;
      const rows = (await d
        .update(credits)
        .set({ remaining: sql`${credits.remaining} - 1` })
        .where(and(eq(credits.id, target), gt(credits.remaining, 0)))
        .returning({ remaining: credits.remaining })) as {
        remaining: number;
      }[];
      return rows[0] ?? null;
    },

    /** ユーザーの残クレジット合計。 */
    async remainingTotal(userId: string): Promise<number> {
      const rows = (await d
        .select({
          total: sql<number>`coalesce(sum(${credits.remaining}), 0)::int`,
        })
        .from(credits)
        .where(eq(credits.userId, userId))) as { total: number }[];
      return rows[0]?.total ?? 0;
    },
  };
}
