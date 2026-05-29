// _shared/db 所有者強制リポジトリ — SEC-001 の集約実装。
// 全メソッドが eq(table.userId, userId) を必ず AND 結合する。各 feature はここ経由でのみ
// user スコープテーブルへアクセスし、生クエリで所有者条件を書き忘れる経路を作らない。
import {
  and,
  asc,
  count as drizzleCount,
  desc,
  eq,
  sql,
  type SQL,
} from "drizzle-orm";
import type { PgColumn, PgTable } from "drizzle-orm/pg-core";
import type { DB } from "./client";

/** id と userId を持つテーブル（user スコープ）。 */
export type OwnedTable = PgTable & { id: PgColumn; userId: PgColumn };

// drizzle の query builder はテーブルを動的に受けると型が緩くなるため、境界で限定的に any を使う
// （公開 API の Row/Insert は型を維持）。この型に限り no-explicit-any を許可する。
/* eslint-disable @typescript-eslint/no-explicit-any */
type AnyDb = {
  select: (...a: unknown[]) => any;
  insert: (t: unknown) => any;
  update: (t: unknown) => any;
  delete: (t: unknown) => any;
};
/* eslint-enable @typescript-eslint/no-explicit-any */

export interface OwnedRepo<Row, Insert> {
  findMany(
    userId: string,
    opts?: { where?: SQL; limit?: number; orderByCreatedDesc?: boolean },
  ): Promise<Row[]>;
  findOne(userId: string, id: string): Promise<Row | null>;
  insert(userId: string, values: Omit<Insert, "userId">): Promise<Row>;
  update(
    userId: string,
    id: string,
    patch: Partial<Insert>,
  ): Promise<Row | null>;
  /** hard delete（MVP は論理削除なし、db SPEC §7）。affected 行数を返す（他人=0）。 */
  remove(userId: string, id: string): Promise<number>;
}

export function ownedRepo<T extends OwnedTable>(
  db: DB,
  table: T,
): OwnedRepo<T["$inferSelect"], T["$inferInsert"]> {
  type Row = T["$inferSelect"];
  type Insert = T["$inferInsert"];
  const d = db as unknown as AnyDb;
  const owner = (userId: string, extra?: SQL) =>
    extra ? and(eq(table.userId, userId), extra) : eq(table.userId, userId);

  return {
    async findMany(userId, opts) {
      let q = d.select().from(table).where(owner(userId, opts?.where));
      const createdAt = (
        table as unknown as Record<string, PgColumn | undefined>
      )["createdAt"];
      if (opts?.orderByCreatedDesc && createdAt) {
        q = q.orderBy(desc(createdAt));
      }
      if (opts?.limit != null) q = q.limit(opts.limit);
      return (await q) as Row[];
    },
    async findOne(userId, id) {
      const rows = (await d
        .select()
        .from(table)
        .where(and(eq(table.userId, userId), eq(table.id, id)))
        .limit(1)) as Row[];
      return rows[0] ?? null;
    },
    async insert(userId, values) {
      const rows = (await d
        .insert(table)
        .values({ ...(values as object), userId })
        .returning()) as Row[];
      const row = rows[0];
      if (!row) throw new Error("insert returned no row");
      return row;
    },
    async update(userId, id, patch) {
      const rows = (await d
        .update(table)
        .set(patch as Partial<Insert>)
        .where(and(eq(table.userId, userId), eq(table.id, id)))
        .returning()) as Row[];
      return rows[0] ?? null;
    },
    async remove(userId, id) {
      const rows = (await d
        .delete(table)
        .where(and(eq(table.userId, userId), eq(table.id, id)))
        .returning()) as Row[];
      return rows.length;
    },
  };
}

/** 所有者強制の集計（reflection 用、spec-review R2 / P17: 0 件は代替値）。 */
export function ownedAggregate<T extends OwnedTable>(db: DB, table: T) {
  const d = db as unknown as AnyDb;
  const owner = (userId: string, extra?: SQL) =>
    extra ? and(eq(table.userId, userId), extra) : eq(table.userId, userId);

  return {
    async count(userId: string, where?: SQL): Promise<number> {
      const rows = (await d
        .select({ c: drizzleCount() })
        .from(table)
        .where(owner(userId, where))) as { c: number }[];
      return rows[0]?.c ?? 0;
    },
    /** byColumn でグループ集計（テーマ別頻度など）。降順。 */
    async groupCount(
      userId: string,
      byColumn: PgColumn,
      where?: SQL,
    ): Promise<{ key: string; count: number }[]> {
      const rows = (await d
        .select({ key: byColumn, c: drizzleCount() })
        .from(table)
        .where(owner(userId, where))
        .groupBy(byColumn)
        .orderBy(desc(drizzleCount()))) as { key: unknown; c: number }[];
      return rows.map((r) => ({ key: String(r.key), count: r.c }));
    },
    /** 時系列バケット（dateCol を unit で丸めて件数。好奇心の地図）。昇順。 */
    async timeBucket(
      userId: string,
      dateCol: PgColumn,
      unit: "day" | "month" | "year",
      where?: SQL,
    ): Promise<{ bucket: string; count: number }[]> {
      const bucket = sqlDateTrunc(unit, dateCol);
      const rows = (await d
        .select({ bucket, c: drizzleCount() })
        .from(table)
        .where(owner(userId, where))
        .groupBy(bucket)
        .orderBy(asc(bucket))) as { bucket: unknown; c: number }[];
      return rows.map((r) => ({ bucket: String(r.bucket), count: r.c }));
    },
  };
}

function sqlDateTrunc(
  unit: "day" | "month" | "year",
  col: PgColumn,
): SQL<string> {
  return sql<string>`to_char(date_trunc(${unit}, ${col}), 'YYYY-MM-DD')`;
}

/**
 * トランザクション境界（消費 + 記録の整合など）。pglite / Neon Pool(serverless) では本物の tx。
 * 本番の **neon-http ドライバはインタラクティブ tx 非対応**（`.transaction()` が即 throw、fn は未実行）
 * のため、その場合は逐次実行に degrade する。本 withTx の用途(investigate 消費)は R3 で
 * race-tolerant（PaymentRequired を absorb）に設計されており、非 tx 実行でも最悪ケースは
 * 稀な単一クレジットのズレに留まる（運用許容）。厳密な原子性が必要になったら neon-serverless へ。
 */
export async function withTx<R>(
  db: DB,
  fn: (tx: DB) => Promise<R>,
): Promise<R> {
  const runner = db as unknown as {
    transaction: (f: (tx: DB) => Promise<R>) => Promise<R>;
  };
  try {
    return await runner.transaction(fn);
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    // neon-http: "No transactions support in neon-http driver"（fn 未実行で throw）→ 逐次実行に degrade。
    // この固有メッセージのみ拾う（正規 tx 内のエラーを誤って再実行しないよう広い一致は避ける）。
    if (/no transactions support/i.test(msg)) {
      return fn(db);
    }
    throw e;
  }
}
