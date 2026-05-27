// ローカル dev/E2E 用の no-key API（vite middleware から使用）。
// pglite(in-process Postgres) + stub auth(固定テストユーザー)で /api/* を提供。
// 本番は Vercel Functions + Neon + Clerk（release で配線）。E2E は実キー不要でこの dev-api を叩く。
import { readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { randomUUID } from "node:crypto";
import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import { eq } from "drizzle-orm";
import type { DB } from "@/db/client";
import { schema, users } from "@/db/schema";
import {
  createQuestion,
  deleteQuestion,
  listQuestions,
  updateQuestion,
} from "@/features/questions/api";
import { investigateQuestion, memoQuestion } from "@/features/investigate/api";
import { getReflection } from "@/features/reflection/api";
import { submitFeedback } from "@/features/feedback/api";
import { exportData } from "@/features/export/api";
import type { AiProvider } from "@/services/ai/ai-provider";

// dev/E2E 用 stub AI provider（実 OpenAI/Claude は release）。store=false を尊重、固定の概説を返す。
const stubAi: AiProvider = {
  name: "gpt-4o-mini",
  async complete() {
    return {
      text: "空が青く見えるのは「レイリー散乱」によります（概説）。",
      usage: { inputTokens: 40, outputTokens: 24 },
    };
  },
};

const MIGRATIONS = join(
  dirname(fileURLToPath(import.meta.url)),
  "..",
  "db",
  "migrations",
);
const TEST_USER = "00000000-0000-4000-8000-000000000001";

let dbPromise: Promise<DB> | null = null;
async function getDb(): Promise<DB> {
  if (!dbPromise) {
    dbPromise = (async () => {
      const client = new PGlite();
      const db = drizzle(client, { schema }) as unknown as DB;
      for (const f of readdirSync(MIGRATIONS)
        .filter((x) => x.endsWith(".sql"))
        .sort()) {
        const raw = readFileSync(join(MIGRATIONS, f), "utf8");
        for (const stmt of raw
          .split("--> statement-breakpoint")
          .map((s) => s.trim())
          .filter(Boolean)) {
          await client.exec(stmt);
        }
      }
      // stub auth: 固定テストユーザーを作成（local/E2E、実 Clerk は release）
      const d = db as unknown as {
        insert: (t: unknown) => {
          values: (v: unknown) => {
            onConflictDoNothing: () => Promise<unknown>;
          };
        };
      };
      await d
        .insert(users)
        .values({ id: TEST_USER, clerkUserId: "dev_test", isVerified: true })
        .onConflictDoNothing();
      return db;
    })();
  }
  return dbPromise;
}

/** dev/E2E 専用: DB を作り直してクリーンな状態にする（テスト分離。本番 Functions には存在しない）。 */
async function resetDb(): Promise<void> {
  dbPromise = null;
  await getDb();
}

interface ApiResult {
  status: number;
  body: unknown;
}

/** /api/* を処理（method, path, body, query）。stub auth = TEST_USER。 */
export async function handleApi(
  method: string,
  path: string,
  body: unknown,
  query = "",
): Promise<ApiResult | null> {
  const params = new URLSearchParams(query);
  // dev/E2E 専用: クリーンスレート（共有 pglite の run 間汚染を防ぐ）
  if (path === "/api/__reset" && method === "POST") {
    await resetDb();
    return { status: 200, body: { ok: true } };
  }
  const db = await getDb();
  const ctx = { userId: TEST_USER };
  try {
    // GET /api/questions
    if (path === "/api/questions" && method === "GET") {
      return { status: 200, body: await listQuestions(db, ctx) };
    }
    // POST /api/questions
    if (path === "/api/questions" && method === "POST") {
      const q = await createQuestion(db, ctx, body as { title: string });
      return { status: 201, body: q };
    }
    // PATCH /api/questions/:id
    const m = path.match(/^\/api\/questions\/([^/]+)$/);
    if (m && method === "PATCH") {
      const q = await updateQuestion(
        db,
        ctx,
        m[1]!,
        body as Record<string, never>,
      );
      return { status: 200, body: q };
    }
    if (m && method === "DELETE") {
      await deleteQuestion(db, ctx, m[1]!);
      return { status: 204, body: null };
    }
    // POST /api/questions/:id/investigate（stub AI + 枠消費）
    const inv = path.match(/^\/api\/questions\/([^/]+)\/investigate$/);
    if (inv && method === "POST") {
      const r = await investigateQuestion(
        db,
        { userId: TEST_USER, isVerified: true },
        inv[1]!,
        stubAi,
      );
      return { status: 200, body: r };
    }
    // POST /api/questions/:id/memo
    const memo = path.match(/^\/api\/questions\/([^/]+)\/memo$/);
    if (memo && method === "POST") {
      const r = await memoQuestion(
        db,
        { userId: TEST_USER, isVerified: true },
        memo[1]!,
        (body as { summary?: string })?.summary ?? "",
      );
      return { status: 201, body: r };
    }
    // GET /api/reflection
    if (path === "/api/reflection" && method === "GET") {
      return { status: 200, body: await getReflection(db, ctx, "month") };
    }
    // POST /api/feedback（匿名可）
    if (path === "/api/feedback" && method === "POST") {
      const r = await submitFeedback(
        db,
        body as Parameters<typeof submitFeedback>[1],
      );
      return { status: 201, body: r };
    }
    // GET /api/export/data?format=csv|json
    if (path === "/api/export/data" && method === "GET") {
      const fmt = params.get("format") === "csv" ? "csv" : "json";
      return { status: 200, body: await exportData(db, ctx, fmt) };
    }
    return null; // 未対応 path
  } catch (e) {
    const status = (e as { status?: number }).status ?? 500;
    return { status, body: { error: (e as Error).message } };
  }
}

export { TEST_USER, randomUUID };
