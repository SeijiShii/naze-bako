// ローカル dev/E2E 用の no-key API（vite middleware から使用）。
// pglite(in-process Postgres) + stub auth(固定テストユーザー)で /api/* を提供。
// 本番は Vercel Functions + Neon + Clerk（release で配線）。E2E は実キー不要でこの dev-api を叩く。
import { readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { randomUUID } from "node:crypto";
import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import type { DB } from "@/db/client";
import { schema, users } from "@/db/schema";
import { routeApi } from "@/server/route-api";
import {
  handleHubServiceInfo,
  SERVICE_INFO_PATH,
} from "@/services/service-info/route";
import type { AiProvider } from "@/services/ai/ai-provider";
import type { PaymentProvider } from "@/services/billing/payment-provider";

// dev/E2E 用 stub AI provider（実 OpenAI/Claude は release）。store=false を尊重、固定の概説を返す。
const stubAi: AiProvider = {
  name: "gpt-4o-mini",
  async complete() {
    // 「まとめ:」マーカー付き（要約ドラフト prefill の dev/E2E 確認用）。
    return {
      text: "まとめ: 空が青いのは光の散乱（レイリー散乱）のためです。\n\n空が青く見えるのは「レイリー散乱」によります（概説）。",
      usage: { inputTokens: 40, outputTokens: 24 },
    };
  },
};

// dev/E2E 用 stub 決済（実 Stripe は release）。checkout は固定 URL、webhook は dev では未使用。
const stubPayment: PaymentProvider = {
  async createCheckout() {
    return {
      checkoutUrl: "https://example.test/checkout/stub",
      sessionId: "cs_stub",
    };
  },
  verifyWebhook() {
    return { status: "irrelevant" as const }; // dev では webhook 未使用（署名不正ではなく無関係扱い）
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

/** /api/* を処理（dev/E2E）。stub auth=TEST_USER + stub AI/決済 を注入し共通ルーター routeApi に委譲。 */
export async function handleApi(
  method: string,
  path: string,
  body: unknown,
  query = "",
  authHeader?: string,
): Promise<ApiResult | null> {
  // dev/E2E 専用: クリーンスレート（共有 pglite の run 間汚染を防ぐ）
  if (path === "/api/__reset" && method === "POST") {
    await resetDb();
    return { status: 200, body: { ok: true } };
  }
  const db = await getDb();

  // service-hub 連携（O48）: HUB 共通シークレット認証（ユーザー ctx 非依存）。本番と同じ共有関数。
  // dev/E2E は .env.local の HUB_SERVICE_INFO_SECRET、未設定なら既知の dev 既定値で疎通可能にする。
  if (path === SERVICE_INFO_PATH) {
    const si = await handleHubServiceInfo({
      method,
      path,
      authHeader,
      db,
      expectedSecret: process.env.HUB_SERVICE_INFO_SECRET ?? "dev-hub-secret",
      baseUrl: process.env.APP_BASE_URL ?? "http://localhost",
    });
    if (si) return si;
  }

  return routeApi(
    {
      db,
      ctx: { userId: TEST_USER, isVerified: true },
      ai: stubAi,
      payment: stubPayment,
      baseUrl: "http://localhost",
    },
    method,
    path,
    body,
    query,
  );
}

export { TEST_USER, randomUUID };
