/**
 * lib/audit/rate-limit.ts — audit quotas: 2/minute burst + 10/hour sustained
 * per IP, shared across /api/audit, /api/agent/audit and MCP audit tools
 * (one identifier per IP, so alternating endpoints does not reset the count).
 *
 * proxy.ts enforces the first unit for /api/audit and /api/agent/audit.
 * Routes call consumeExtraAuditUnit() for the second unit of a compare run,
 * and consumeAuditQuota() in full for MCP tools/call (proxy cannot see the
 * JSON-RPC method without reading the body).
 *
 * Fail-open: when Upstash env vars are missing or Redis errors, requests are
 * allowed and the gap is logged (see lib/audit/redis.ts). Verify the env
 * vars are live in production — that check is a deploy step, not code.
 */
import { createHash } from 'crypto';
import { Ratelimit } from '@upstash/ratelimit';
import { getAuditRedis, withRedisTimeout } from './redis';

let burst: Ratelimit | null | undefined;
let sustained: Ratelimit | null | undefined;

export function getAuditLimiters(): { burst: Ratelimit; sustained: Ratelimit } | null {
  if (burst === undefined) {
    const redis = getAuditRedis();
    burst = redis
      ? new Ratelimit({ redis, limiter: Ratelimit.slidingWindow(2, '60 s'), prefix: 'ratelimit:audit2:burst', analytics: false })
      : null;
    sustained = redis
      ? new Ratelimit({ redis, limiter: Ratelimit.slidingWindow(10, '1 h'), prefix: 'ratelimit:audit2:hour', analytics: false })
      : null;
  }
  return burst && sustained ? { burst, sustained } : null;
}

/**
 * Platform-trusted client IP only. This site runs on Vercel, which sets
 * (and overwrites) x-vercel-forwarded-for and x-real-ip at its edge, so
 * clients cannot spoof them. cf-connecting-ip and the raw
 * x-forwarded-for chain are NOT trusted: nothing in front of Vercel
 * strips them, so honouring them would let anyone mint a fresh
 * rate-limit identity per request by setting a header. Locally (no
 * Vercel edge) everything shares the 127.0.0.1 bucket.
 */
export function clientIp(request: Request): string {
  const headers = request.headers;
  return (
    headers.get('x-vercel-forwarded-for')?.split(',')[0]?.trim() ||
    headers.get('x-real-ip')?.trim() ||
    '127.0.0.1'
  );
}

export interface QuotaResult {
  allowed: boolean;
  retryAfterSeconds?: number;
}

async function consume(ip: string, units: number): Promise<QuotaResult> {
  const lim = getAuditLimiters();
  if (!lim) return { allowed: true }; // fail-open, logged in redis.ts
  try {
    for (let i = 0; i < units; i++) {
      const b = await lim.burst.limit(`${ip}:audit`);
      if (!b.success) {
        return { allowed: false, retryAfterSeconds: Math.max(1, Math.ceil((b.reset - Date.now()) / 1000)) };
      }
      const s = await lim.sustained.limit(`${ip}:audit`);
      if (!s.success) {
        return { allowed: false, retryAfterSeconds: Math.max(1, Math.ceil((s.reset - Date.now()) / 1000)) };
      }
    }
    return { allowed: true };
  } catch (err) {
    console.error('[Audit] Rate limiter error, failing open:', err);
    return { allowed: true };
  }
}

/** Full quota for one audit run (MCP tools/call). */
export function consumeAuditQuota(ip: string, units = 1): Promise<QuotaResult> {
  return consume(ip, units);
}

/** Second unit for a compare run (proxy already counted the first). */
export function consumeExtraAuditUnit(ip: string): Promise<QuotaResult> {
  return consume(ip, 1);
}

let auxBurst: Ratelimit | null | undefined;
let auxSustained: Ratelimit | null | undefined;

function getAuxLimiters(): { burst: Ratelimit; sustained: Ratelimit } | null {
  if (auxBurst === undefined) {
    const redis = getAuditRedis();
    auxBurst = redis
      ? new Ratelimit({ redis, limiter: Ratelimit.slidingWindow(3, '60 s'), prefix: 'ratelimit:audit2:aux-burst', analytics: false })
      : null;
    auxSustained = redis
      ? new Ratelimit({ redis, limiter: Ratelimit.slidingWindow(10, '1 h'), prefix: 'ratelimit:audit2:aux-hour', analytics: false })
      : null;
  }
  return auxBurst && auxSustained ? { burst: auxBurst, sustained: auxSustained } : null;
}

/**
 * Stricter per-IP limiter for the email/share routes (3/minute +
 * 10/hour), on top of the proxy's standard API limiter. These routes
 * send mail / hand out result links, so they get less headroom than a
 * plain audit run. Fail-open like the rest when Redis is down.
 */
export async function consumeAuxQuota(ip: string, scope: 'email' | 'share'): Promise<QuotaResult> {
  const lim = getAuxLimiters();
  if (!lim) return { allowed: true };
  try {
    const b = await lim.burst.limit(`${ip}:${scope}`);
    if (!b.success) {
      return { allowed: false, retryAfterSeconds: Math.max(1, Math.ceil((b.reset - Date.now()) / 1000)) };
    }
    const s = await lim.sustained.limit(`${ip}:${scope}`);
    if (!s.success) {
      return { allowed: false, retryAfterSeconds: Math.max(1, Math.ceil((s.reset - Date.now()) / 1000)) };
    }
    return { allowed: true };
  } catch (err) {
    console.error('[Audit] Aux rate limiter error, failing open:', err);
    return { allowed: true };
  }
}

/** Per-email cap for fix-list emails: 3 per hour per address. */
export async function consumeEmailQuota(email: string): Promise<QuotaResult> {
  const redis = getAuditRedis();
  if (!redis) return { allowed: true };
  try {
    // Hashed key: the address itself never sits in Redis as plaintext.
    const digest = createHash('sha256').update(email.trim().toLowerCase()).digest('hex');
    const key = `ratelimit:audit2:email:${digest}`;
    // Atomic INCR + TTL repair in one Lua script: a crash between a
    // separate INCR and EXPIRE used to leak a counter with no TTL that
    // blocked the address forever.
    // Bounded: post-run quota checks must not hang the response;
    // a timeout lands in the fail-open catch below.
    const count = (await withRedisTimeout(
      redis.eval(
        `local c = redis.call('INCR', KEYS[1])
         if redis.call('TTL', KEYS[1]) < 0 then redis.call('EXPIRE', KEYS[1], ARGV[1]) end
         return c`,
        [key],
        [3600],
      ),
      2000,
      'Email quota check',
    )) as number;
    if (count > 3) {
      const ttl = await withRedisTimeout(redis.ttl(key), 2000, 'Email quota TTL');
      return { allowed: false, retryAfterSeconds: ttl > 0 ? ttl : 3600 };
    }
    return { allowed: true };
  } catch (err) {
    console.error('[Audit] Email quota error, failing open:', err);
    return { allowed: true };
  }
}
