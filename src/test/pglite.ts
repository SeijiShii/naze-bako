// テスト用 in-process Postgres（pglite, WASM）。no-key・Class A で SEC-001 / check / UNIQUE /
// 並行性を実 SQL で検証できる。生成済みマイグレーション（drizzle-kit generate）を適用する。
import { readdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { PGlite } from '@electric-sql/pglite';
import { drizzle } from 'drizzle-orm/pglite';
import type { DB } from '../db/client';
import { schema } from '../db/schema';

const MIGRATIONS_DIR = join(dirname(fileURLToPath(import.meta.url)), '..', 'db', 'migrations');

/** 生成済みマイグレーション SQL をすべて適用した、まっさらな pglite DB を返す。 */
export async function makeTestDb(): Promise<DB> {
  const client = new PGlite();
  const db = drizzle(client, { schema });

  const files = readdirSync(MIGRATIONS_DIR)
    .filter((f) => f.endsWith('.sql'))
    .sort();
  for (const file of files) {
    const raw = readFileSync(join(MIGRATIONS_DIR, file), 'utf8');
    const statements = raw
      .split('--> statement-breakpoint')
      .map((s) => s.trim())
      .filter((s) => s.length > 0);
    for (const stmt of statements) {
      await client.exec(stmt);
    }
  }
  return db as unknown as DB;
}
