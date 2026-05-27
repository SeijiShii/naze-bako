// SEC-004 横断レート制限（共有 lib、spec-review R4）。AI/公開エンドポイントの濫用・コスト爆発防止。
// MVP は in-memory スライディングウィンドウ。release で Upstash/Vercel Edge アダプタに差し替え可能（同 interface）。
export interface RateLimiter {
  /** key（IP / userId）について許可するか。残り回数も返す。 */
  check(key: string): { allowed: boolean; remaining: number };
}

export function inMemoryRateLimiter(opts: {
  limit: number;
  windowMs: number;
  now?: () => number;
}): RateLimiter {
  const { limit, windowMs } = opts;
  const now = opts.now ?? (() => Date.now());
  const hits = new Map<string, number[]>();
  return {
    check(key) {
      const t = now();
      const arr = (hits.get(key) ?? []).filter((ts) => t - ts < windowMs);
      if (arr.length >= limit) {
        hits.set(key, arr);
        return { allowed: false, remaining: 0 };
      }
      arr.push(t);
      hits.set(key, arr);
      return { allowed: true, remaining: limit - arr.length };
    },
  };
}
