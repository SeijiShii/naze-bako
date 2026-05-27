// _shared/db 接続 — 本番=Neon(serverless)、dev/test=pglite。両者とも PgDatabase なので
// repo は DB 型（共通基底）で受け、ドライバ非依存に保つ（SEC-001 の所有者強制は owned-repo 側）。
import type { PgDatabase, PgQueryResultHKT } from 'drizzle-orm/pg-core';
import { schema } from './schema';

/** ドライバ非依存の DB 型。Neon / pglite のいずれの drizzle インスタンスも代入可能。 */
export type DB = PgDatabase<PgQueryResultHKT, typeof schema>;

/**
 * 本番 Neon 接続を生成（server side のみ、DATABASE_URL 必須・O25）。
 * Vercel Functions の短命実行に合わせ HTTP ドライバを使用。
 */
export async function createNeonDb(databaseUrl = process.env.DATABASE_URL): Promise<DB> {
  if (!databaseUrl) throw new Error('DATABASE_URL is not set');
  const { neon } = await import('@neondatabase/serverless');
  const { drizzle } = await import('drizzle-orm/neon-http');
  return drizzle(neon(databaseUrl), { schema }) as unknown as DB;
}
