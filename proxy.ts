import { NextRequest, NextResponse } from 'next/server';
import { Ratelimit } from '@upstash/ratelimit';
import { getAuditRedis } from './lib/audit/redis';
import { clientIp, getAuditLimiters } from './lib/audit/rate-limit';

// ─── Edge Bot Shield & Scanner Probe Drop Lists ──────────────────────────────
const PROBE_PATTERNS = [
    '.php',
    'wp-admin',
    'wp-login',
    'wp-content',
    'wp-includes',
    'xmlrpc',
    '.env',
    '.git',
    'cgi-bin',
    'phpmyadmin',
    '.sql',
    '.bak',
    '.asp',
    '.jsp',
    'vendor/phpunit',
    'actuator',
    'eval-stdin',
];

const LEGITIMATE_CRAWLERS = [
    'Googlebot',
    'bingbot',
    'msnbot',
    'BingPreview',
    'YandexBot',
    'DuckDuckBot',
];

const BLOCKED_BOTS = [
    'Bytespider',
    'Amazonbot',
    'ClaudeBot',
    'CCBot',
    'GPTBot',
    'ChatGPT-User',
    'anthropic-ai',
    'PetalBot',
    'DataForSeoBot',
    'Diffbot',
    'Scrapy',
];

// ─── Rate limiting ───────────────────────────────────────────────────────────
// Audit runs: 2/minute burst + 10/hour sustained per IP, one shared
// identifier across /api/audit, /api/agent/audit and MCP audit tools
// (MCP tools/call is enforced in its route; compare runs consume a second
// unit in /api/audit). Other API POSTs: 5/minute.
// Fail-open: without UPSTASH_REDIS_REST_URL/TOKEN there is no limiting —
// that gap is logged at startup (lib/audit/redis.ts). Verify the env vars
// are live in production before relying on this.
const redis = getAuditRedis();
const standardLimiter = redis
    ? new Ratelimit({
        redis,
        limiter: Ratelimit.slidingWindow(5, '60 s'),
        prefix: 'ratelimit:standard',
        analytics: false,
    })
    : null;

// ─── Proxy (Next.js 16) ──────────────────────────────────────────────────────
export async function proxy(request: NextRequest) {
    const { pathname } = request.nextUrl;
    const lowerPath = pathname.toLowerCase();

    // 1. Drop malicious scanner probes before Next.js routing overhead
    if (PROBE_PATTERNS.some((pattern) => lowerPath.includes(pattern))) {
        return new NextResponse('Not Found', { status: 404 });
    }

    const userAgent = request.headers.get('user-agent') || '';
    const lowerUserAgent = userAgent.toLowerCase();

    // Machine agent endpoints bypass the bot shield so AI agents can use them.
    const isAgentRoute =
        lowerPath.startsWith('/api/agent') || lowerPath.startsWith('/api/mcp');

    const isLegitimateCrawler = LEGITIMATE_CRAWLERS.some((crawler) =>
        lowerUserAgent.includes(crawler.toLowerCase())
    );

    if (!isLegitimateCrawler && !isAgentRoute) {
        const isBlockedBot = BLOCKED_BOTS.some((bot) =>
            lowerUserAgent.includes(bot.toLowerCase())
        );
        if (isBlockedBot) {
            return new NextResponse('Access Denied', { status: 403 });
        }
    }

    // 2. Rate-limit API POSTs only
    if (!lowerPath.startsWith('/api/') || request.method !== 'POST') {
        return NextResponse.next();
    }
    // MCP is limited in its route (only tools/call counts, not the handshake).
    // Revalidate is already authenticated via secret header.
    if (lowerPath.startsWith('/api/mcp') || lowerPath.startsWith('/api/revalidate')) {
        return NextResponse.next();
    }

    const ip = clientIp(request);
    const isAuditRun =
        lowerPath === '/api/audit' ||
        lowerPath === '/api/audit/' ||
        lowerPath.startsWith('/api/agent');

    try {
        if (isAuditRun) {
            const limiters = getAuditLimiters();
            if (!limiters) return NextResponse.next(); // fail-open, logged
            for (const limiter of [limiters.burst, limiters.sustained]) {
                const { success, reset } = await limiter.limit(`${ip}:audit`);
                if (!success) {
                    const retryAfterSeconds = Math.max(1, Math.ceil((reset - Date.now()) / 1000));
                    console.warn(`[Rate Limit] Audit quota blocked ${ip} on ${pathname}, retry in ${retryAfterSeconds}s`);
                    return NextResponse.json(
                        {
                            error: {
                                kind: 'rate-limit',
                                message: 'Too many audits from this connection. Wait a bit and try again.',
                                retryAfterSeconds,
                            },
                        },
                        { status: 429, headers: { 'Retry-After': String(retryAfterSeconds) } }
                    );
                }
            }
            return NextResponse.next();
        }

        if (!standardLimiter) return NextResponse.next(); // fail-open, logged
        const { success, limit, reset, remaining } = await standardLimiter.limit(`${ip}:${pathname}`);
        if (!success) {
            console.warn(`[Rate Limit] Blocked ${ip} on ${pathname}`);
            return NextResponse.json(
                { error: 'Too many requests. Please try again later.' },
                {
                    status: 429,
                    headers: {
                        'X-RateLimit-Limit': limit.toString(),
                        'X-RateLimit-Remaining': remaining.toString(),
                        'X-RateLimit-Reset': reset.toString(),
                        'Retry-After': Math.ceil((reset - Date.now()) / 1000).toString(),
                    },
                }
            );
        }
        const response = NextResponse.next();
        response.headers.set('X-RateLimit-Limit', limit.toString());
        response.headers.set('X-RateLimit-Remaining', remaining.toString());
        response.headers.set('X-RateLimit-Reset', reset.toString());
        return response;
    } catch (error) {
        // Redis down: fail open, do not block legitimate users.
        console.error('[Rate Limit] Redis error, failing open:', error);
        return NextResponse.next();
    }
}

// ─── Matcher ─────────────────────────────────────────────────────────────────
export const config = {
    matcher: [
        '/((?!_next/static|_next/image|studio|favicon\\.ico|robots\\.txt|sitemap\\.xml|.*\\.(?:png|jpg|jpeg|gif|webp|avif|svg|ico|woff|woff2|ttf|eot|css|js|map|txt|xml|json|zip|spline)$).*)',
    ],
};
