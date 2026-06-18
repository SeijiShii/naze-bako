// service-info 集計（O48）: HUB が pull するアプリ層指標。PII 非含（集計値のみ、SEC-003）。
// 契約: O48 v3（2026-06-10 改訂）= { schemaVersion:3, service, status, summary?, version?, metrics[], generatedAt }。
// metrics[] にアプリ自己申告指標（MAU 含む）を key/value で並べる。HUB は MAU を service-info 申告値で採用。
// v3 で summary（showcase 一覧用の短文サマリ）を追加。HUB/showcase は v1/v2（summary 無し）も完全許容。
import { gte, sql } from "drizzle-orm";
import type { DB } from "@/db/client";
import {
  credits,
  investigations,
  pdfPurchases,
  questions,
  users,
} from "@/db/schema";

/** 自己申告メトリクス（集計値のみ、PII 非含）。 */
export interface Metric {
  key: string;
  value: number;
  unit?: string;
}

/** service-hub 連携 service-info 契約（O48 v3）。 */
export interface ServiceInfo {
  schemaVersion: 3;
  service: "nazebako";
  status: "ok" | "degraded";
  /** O48 v3 (2026-06-10, CF-20260610-004): サービスの短文サマリ（1-2 文・~120 字・O38 一般向け）。
   * showcase (givers.work) のサービス一覧が「名称だけでなく何のサービスか」を表示するため producer が自己申告。 */
  summary?: string;
  version?: string;
  metrics: Metric[];
  generatedAt: string;
  /** O48 v2 favicon-projection: HUB が一覧表示に使う絶対 URL（公開静的アセット、PII 非含）。 */
  iconUrl?: string;
}

/** O48 v3 summary: concept §1 主要ユースケースから導出した一般向け短文（技術用語なし、~120 字）。 */
const SERVICE_SUMMARY =
  "ふと浮かんだ「なんで?」を1タップで貯めて、落ち着いたら自分やAIと一緒に調べ、「分かったこと」を一言で残す好奇心ノートです。";

const MAU_WINDOW_MS = 30 * 24 * 60 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;

type AnyDb = { select: (...a: unknown[]) => any }; // eslint-disable-line @typescript-eslint/no-explicit-any

async function count(db: DB, table: unknown, where?: unknown): Promise<number> {
  const d = db as unknown as AnyDb;
  let q = d.select({ c: sql<number>`count(*)::int` }).from(table);
  if (where) q = q.where(where);
  const rows = (await q) as { c: number }[];
  return rows[0]?.c ?? 0;
}

/** テーブルの amount_yen 合計（収益集計、PII 非含・集計値のみ）。 */
async function sumAmountYen(
  db: DB,
  table: typeof credits | typeof pdfPurchases,
): Promise<number> {
  const d = db as unknown as AnyDb;
  const rows = (await d
    .select({ s: sql<number>`coalesce(sum(${table.amountYen}), 0)::int` })
    .from(table)) as { s: number }[];
  return rows[0]?.s ?? 0;
}

/** 指定テーブルで since 以降に行を持つ distinct userId を返す（アクティブ判定の素）。 */
async function activeUserIds(
  db: DB,
  table: typeof questions | typeof investigations,
  since: Date,
): Promise<string[]> {
  const d = db as unknown as AnyDb;
  const rows = (await d
    .select({ u: table.userId })
    .from(table)
    .where(gte(table.createdAt, since))
    .groupBy(table.userId)) as { u: string }[];
  return rows.map((r) => r.u);
}

export async function collectServiceInfo(
  db: DB,
  opts: {
    uptimeSec?: number;
    now?: Date;
    errorsLast24h?: number;
    version?: string;
    /** 絶対 URL 算出の基点（例 https://naze-bako.givers.work）。未指定なら iconUrl 非露出。 */
    baseUrl?: string;
  } = {},
): Promise<ServiceInfo> {
  const now = opts.now ?? new Date();
  const generatedAt = now.toISOString();
  // O48 v2: favicon の公開絶対 URL（baseUrl 指定時のみ）。静的アセットなので集計成否に依存しない。
  const iconUrl = opts.baseUrl
    ? `${opts.baseUrl.replace(/\/$/, "")}/favicon.svg`
    : undefined;
  try {
    const since24h = new Date(now.getTime() - DAY_MS);
    const since30d = new Date(now.getTime() - MAU_WINDOW_MS);

    const usersTotal = await count(db, users);
    const usersVerified = await count(db, users, sql`is_verified = true`);
    const questionsTotal = await count(db, questions);
    const investigations24h = await count(
      db,
      investigations,
      gte(investigations.createdAt, since24h),
    );

    // MAU = 直近30日に質問作成 or 調査実行した distinct userId（PII 非含、件数のみ）。
    const qActive = await activeUserIds(db, questions, since30d);
    const iActive = await activeUserIds(db, investigations, since30d);
    const mau = new Set([...qActive, ...iActive]).size;

    // 課金/収益（revise 002）。flow 契約 SoT = service-hub KnownMetricKey の canonical 収益キーに揃える:
    //   revenue_total_yen（累計収益・jpy、実額 sum）/ revenue_count（収益件数 = 全有料購入件数）。
    //   bousai の旧 tip_* は HUB adapter で本キーへ alias 正規化される（CF-20260607-002 / C20260607-001）。
    const revenueCount =
      (await count(db, credits)) + (await count(db, pdfPurchases));
    const revenueYen =
      (await sumAmountYen(db, credits)) +
      (await sumAmountYen(db, pdfPurchases));

    const metrics: Metric[] = [
      { key: "mau", value: mau }, // HUB が MAU として採用（[D20528-002]）
      { key: "users_total", value: usersTotal },
      { key: "users_verified", value: usersVerified },
      { key: "questions_total", value: questionsTotal },
      { key: "investigations_24h", value: investigations24h },
      { key: "revenue_total_yen", value: revenueYen, unit: "jpy" }, // 収益累計（実額 sum、契約 canonical）
      { key: "revenue_count", value: revenueCount, unit: "count" }, // 収益件数（credit+pdf、契約 canonical）
      { key: "errors_24h", value: opts.errorsLast24h ?? 0 }, // 詳細は Sentry。ここは件数のみ（MVP 0）
      { key: "uptime_sec", value: opts.uptimeSec ?? 0, unit: "sec" },
    ];

    return {
      schemaVersion: 3,
      service: "nazebako",
      status: "ok",
      summary: SERVICE_SUMMARY,
      ...(opts.version ? { version: opts.version } : {}),
      metrics,
      generatedAt,
      ...(iconUrl ? { iconUrl } : {}),
    };
  } catch {
    // 集計失敗は degraded で返す（200、HUB が判定）。秘密/PII は一切含めない。
    return {
      schemaVersion: 3,
      service: "nazebako",
      status: "degraded",
      summary: SERVICE_SUMMARY,
      ...(opts.version ? { version: opts.version } : {}),
      metrics: [],
      generatedAt,
      ...(iconUrl ? { iconUrl } : {}),
    };
  }
}
