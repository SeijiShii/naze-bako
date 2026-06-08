// service-info HTTP ルート（O48）: GET /api/hub/service-info。
// dev(dev-api) と prod(api/[...path].ts) の両 entrypoint がこの共有関数を呼ぶ = 配線 drift 防止。
// 認証 = 全サービス共通シークレット HUB_SERVICE_INFO_SECRET（Authorization: Bearer）。ユーザー ctx 非依存。
// 値キャッシュはモジュールレベル（db を捕捉しない＝prod の per-request db でも stale 化しない）。
import type { DB } from "@/db/client";
import type { ApiResult } from "@/server/route-api";
import { collectServiceInfo, type ServiceInfo } from "./collect";

export const SERVICE_INFO_PATH = "/api/hub/service-info";

let cache: { value: ServiceInfo; at: number } | null = null;

/** テスト用: モジュールキャッシュをクリア。 */
export function __resetServiceInfoCache(): void {
  cache = null;
}

/**
 * GET /api/hub/service-info を処理。対象 path/method 以外は null（呼び出し側で次の分岐へ）。
 * 秘密不一致/欠落/未設定はすべて 401（fail-safe）。秘密・PII はレスポンスに含めない。
 */
export async function handleHubServiceInfo(opts: {
  method: string;
  path: string;
  authHeader: string | undefined;
  db: DB;
  expectedSecret: string | undefined;
  cacheMs?: number;
  now?: () => number;
  /** O48 v2: iconUrl の絶対 URL 算出の基点（collect へ委譲）。 */
  baseUrl?: string;
}): Promise<ApiResult | null> {
  if (opts.path !== SERVICE_INFO_PATH || opts.method !== "GET") return null;

  const token = opts.authHeader?.replace(/^Bearer\s+/i, "");
  if (!opts.expectedSecret || token !== opts.expectedSecret) {
    return { status: 401, body: { error: "unauthorized" } };
  }

  const now = opts.now ?? (() => Date.now());
  const cacheMs = opts.cacheMs ?? 60_000;
  const t = now();
  if (cache && t - cache.at < cacheMs)
    return { status: 200, body: cache.value };

  const value = await collectServiceInfo(opts.db, { baseUrl: opts.baseUrl });
  cache = { value, at: t };
  return { status: 200, body: value };
}
