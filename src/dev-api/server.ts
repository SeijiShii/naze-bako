// ローカル dev/E2E 用の no-key API（vite middleware から使用）。
// pglite(in-process Postgres) + stub auth(固定テストユーザー)で /api/* を提供。
// 本番は Vercel Functions + Neon + Clerk（release で配線）。E2E は実キー不要でこの dev-api を叩く。
import { readdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { randomUUID } from 'node:crypto';
import { PGlite } from '@electric-sql/pglite';
import { drizzle } from 'drizzle-orm/pglite';
import { eq } from 'drizzle-orm';
import type { DB } from '@/db/client';
import { schema, users } from '@/db/schema';
import { createQuestion, deleteQuestion, listQuestions, updateQuestion } from '@/features/questions/api';

const MIGRATIONS = join(dirname(fileURLToPath(import.meta.url)), '..', 'db', 'migrations');
const TEST_USER = '00000000-0000-4000-8000-000000000001';

let dbPromise: Promise<DB> | null = null;
async function getDb(): Promise<DB> {
  if (!dbPromise) {
    dbPromise = (async () => {
      const client = new PGlite();
      const db = drizzle(client, { schema }) as unknown as DB;
      for (const f of readdirSync(MIGRATIONS).filter((x) => x.endsWith('.sql')).sort()) {
        const raw = readFileSync(join(MIGRATIONS, f), 'utf8');
        for (const stmt of raw.split('--> statement-breakpoint').map((s) => s.trim()).filter(Boolean)) {
          await client.exec(stmt);
        }
      }
      // stub auth: 固定テストユーザーを作成（local/E2E、実 Clerk は release）
      const d = db as unknown as { insert: (t: unknown) => { values: (v: unknown) => { onConflictDoNothing: () => Promise<unknown> } } };
      await d.insert(users).values({ id: TEST_USER, clerkUserId: 'dev_test', isVerified: true }).onConflictDoNothing();
      return db;
    })();
  }
  return dbPromise;
}

interface ApiResult {
  status: number;
  body: unknown;
}

/** /api/* を処理（method, path, body）。stub auth = TEST_USER。 */
export async function handleApi(method: string, path: string, body: unknown): Promise<ApiResult | null> {
  const db = await getDb();
  const ctx = { userId: TEST_USER };
  try {
    // GET /api/questions
    if (path === '/api/questions' && method === 'GET') {
      return { status: 200, body: await listQuestions(db, ctx) };
    }
    // POST /api/questions
    if (path === '/api/questions' && method === 'POST') {
      const q = await createQuestion(db, ctx, body as { title: string });
      return { status: 201, body: q };
    }
    // PATCH /api/questions/:id
    const m = path.match(/^\/api\/questions\/([^/]+)$/);
    if (m && method === 'PATCH') {
      const q = await updateQuestion(db, ctx, m[1]!, body as Record<string, never>);
      return { status: 200, body: q };
    }
    if (m && method === 'DELETE') {
      await deleteQuestion(db, ctx, m[1]!);
      return { status: 204, body: null };
    }
    return null; // 未対応 path
  } catch (e) {
    const status = (e as { status?: number }).status ?? 500;
    return { status, body: { error: (e as Error).message } };
  }
}

export { TEST_USER, randomUUID };
