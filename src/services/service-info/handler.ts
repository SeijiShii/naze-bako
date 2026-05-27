// service-info エンドポイントロジック: トークン認証 + 軽量キャッシュ（高頻度 pull 抑制）。
// HTTP 配線は app-shell(questions Phase3.5)。レート制限は共有 rate-limit を別途適用。
import type { DB } from '@/db/client';
import { collectServiceInfo, type ServiceInfo } from './collect';

export class ServiceInfoUnauthorized extends Error {
  readonly status = 401;
  constructor() {
    super('unauthorized');
    this.name = 'ServiceInfoUnauthorized';
  }
}

interface CacheState {
  value: ServiceInfo;
  at: number;
}

export function createServiceInfoHandler(opts: {
  db: DB;
  expectedToken: string | undefined; // SERVICE_INFO_TOKEN（共有秘密、未設定なら認証必須を満たせず常に 401）
  cacheMs?: number;
  uptimeStart?: number;
  now?: () => number;
}) {
  const cacheMs = opts.cacheMs ?? 60_000;
  const now = opts.now ?? (() => Date.now());
  const start = opts.uptimeStart ?? now();
  let cache: CacheState | null = null;

  return async function handle(token: string | undefined): Promise<ServiceInfo> {
    if (!opts.expectedToken || token !== opts.expectedToken) throw new ServiceInfoUnauthorized();
    const t = now();
    if (cache && t - cache.at < cacheMs) return cache.value;
    const value = await collectServiceInfo(opts.db, { uptimeSec: Math.floor((t - start) / 1000) });
    cache = { value, at: t };
    return value;
  };
}
