/**
 * lib/audit/redis.ts — shared Upstash client for the audit tool
 * (PageSpeed cache, stored results, rate limits, per-email cap).
 * Returns null when env vars are missing; callers fail open and log.
 */
import { Redis } from '@upstash/redis';

let cached: Redis | null | undefined;
let warned = false;

/**
 * Bound a Redis call with a timeout race. Post-run work (storing the
 * result, email quota) must never hang the audit response if Redis
 * stalls; on timeout the caller falls back to its unavailable /
 * fail-open path. The underlying request is not cancelled.
 */
export async function withRedisTimeout<T>(
  operation: Promise<T>,
  timeoutMs: number,
  label: string,
): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([
      operation,
      new Promise<never>((_, reject) => {
        timer = setTimeout(
          () => reject(new Error(`[Audit] ${label} timed out after ${timeoutMs}ms`)),
          Math.max(1, timeoutMs),
        );
      }),
    ]);
  } finally {
    if (timer) clearTimeout(timer);
  }
}

export function getAuditRedis(): Redis | null {
  if (cached !== undefined) return cached;
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) {
    if (!warned) {
      warned = true;
      console.warn(
        '[Audit] UPSTASH_REDIS_REST_URL/TOKEN not set — PageSpeed cache, stored results ' +
          'and rate limiting are OFF (fail-open). Set them in production.',
      );
    }
    cached = null;
    return cached;
  }
  cached = new Redis({ url, token });
  return cached;
}
