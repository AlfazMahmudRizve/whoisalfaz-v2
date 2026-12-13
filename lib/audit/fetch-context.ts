/**
 * lib/audit/fetch-context.ts — one shared fetch of the target page plus
 * robots.txt / sitemap / llms.txt in parallel. Every check is a pure
 * function over this context; nothing else fetches the target.
 *
 * Safety: manual redirect walk (max 5 hops) with the SSRF guard re-run on
 * every hop, streamed body caps, one honest User-Agent, hard timeouts.
 */
import * as dns from 'dns/promises';
import * as tls from 'tls';
import { parse, type HTMLElement } from 'node-html-parser';
import * as net from 'net';
import { assertUrlAllowed, AuditUnreachableError } from './guard';
import { looksLikeHtml, resourceState } from './checks/shared';
import { parseRobots, type ParsedRobots } from './robots';

export const AUDIT_UA = 'WhoisAlfaz-AuditBot/2.0 (+https://whoisalfaz.me/audit)';
const MAX_REDIRECTS = 5;

export interface RedirectHop {
  url: string;
  status: number;
}

export interface FetchedResource {
  requestedUrl: string;
  finalUrl: string;
  status: number; // 0 when the fetch itself failed
  headers: Record<string, string>;
  body: string;
  bytes: number;
  truncated: boolean;
  ttfbMs: number;
  totalMs: number;
  redirects: RedirectHop[];
  error?: string;
}

export interface PageContext extends FetchedResource {
  root: HTMLElement | null;
  /**
   * False when the body is empty or not HTML at all (JSON, binary, plain
   * text error). SEO Basics and AI Readiness are then not measured —
   * findings from an unparseable body would be invented, not measured.
   */
  bodyParseable: boolean;
}

export interface SitemapInfo {
  resource: FetchedResource;
  isIndex: boolean;
  urlCount: number;
  childSitemapCount: number;
  newestLastmod: string | null;
  sample: { url: string; status: number | null }[]; // null = skipped/not checked
  sampleSkippedReason?: string;
  /** Body really is sitemap XML (urlset/sitemapindex), not an HTML page. */
  validXml: boolean;
}

export interface AuditContext {
  requestedUrl: string;
  page: PageContext;
  robots: FetchedResource;
  parsedRobots: ParsedRobots | null;
  sitemap: SitemapInfo;
  llms: FetchedResource;
  dns: {
    addresses: string[];
    ipv6: string[];
    timeMs: number;
    /** IPv4 lookup failure (timeout/SERVFAIL/…) — not a measured absence. */
    error?: string;
    /** IPv6 lookup failure, same distinction. */
    ipv6Error?: string;
    /** Lookup timed out / could not run: DNS is not-checked, never scored. */
    notChecked?: boolean;
  };
  tls: {
    daysLeft: number;
    issuer: string;
    subject: string;
    validTo: string;
    error?: string;
  } | null;
  deadlineAt: number;
}

function remainingMs(deadlineAt: number): number {
  return Math.max(0, deadlineAt - Date.now());
}

async function readBodyCapped(
  res: Response,
  maxBytes: number,
): Promise<{ body: string; bytes: number; truncated: boolean }> {
  if (!res.body) {
    const text = await res.text().catch(() => '');
    const bytes = Buffer.byteLength(text, 'utf8');
    return { body: text.slice(0, maxBytes), bytes, truncated: bytes > maxBytes };
  }
  const reader = res.body.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;
  let truncated = false;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    if (!value) continue;
    total += value.byteLength;
    if (total > maxBytes) {
      truncated = true;
      const keep = value.byteLength - (total - maxBytes);
      if (keep > 0) chunks.push(value.slice(0, keep));
      await reader.cancel().catch(() => undefined);
      break;
    }
    chunks.push(value);
  }
  const body = Buffer.concat(chunks.map((c) => Buffer.from(c))).toString('utf8');
  return { body, bytes: total, truncated };
}

/**
 * Fetch with a manual redirect walk. The SSRF guard (incl. resolved-IP
 * check) runs before the first request and before every hop.
 * Throws AuditGuardError / AuditUnreachableError only when `throwOnNetworkError`.
 */
export async function fetchGuarded(
  startUrl: string,
  opts: {
    timeoutMs: number;
    maxBytes: number;
    method?: 'GET' | 'HEAD';
    throwOnNetworkError?: boolean;
    /** Hard audit deadline: guard DNS + fetch + body all stay inside it. */
    deadlineAt?: number;
  },
): Promise<FetchedResource> {
  const started = Date.now();
  const redirects: RedirectHop[] = [];
  let current = startUrl;
  let ttfbMs = 0;

  const budgetLeft = () =>
    opts.deadlineAt ? Math.max(0, opts.deadlineAt - Date.now()) : Number.POSITIVE_INFINITY;
  for (let hop = 0; hop <= MAX_REDIRECTS; hop++) {
    // Guard DNS gets at most 3s and never more than the deadline allows.
    await assertUrlAllowed(current, Math.min(3000, budgetLeft()));
    const hopStart = Date.now();
    let res: Response;
    try {
      res = await fetch(current, {
        method: opts.method ?? 'GET',
        redirect: 'manual',
        signal: AbortSignal.timeout(
          Math.max(1, Math.min(opts.timeoutMs - (Date.now() - started), budgetLeft())),
        ),
        headers: {
          'User-Agent': AUDIT_UA,
          Accept: 'text/html,application/xhtml+xml,text/plain,application/xml;q=0.9,*/*;q=0.8',
          'Accept-Encoding': 'gzip, deflate, br',
        },
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      if (opts.throwOnNetworkError) {
        throw new AuditUnreachableError(
          `Could not reach ${new URL(current).hostname} (${message}). The site may be down or blocking automated checks.`,
        );
      }
      return {
        requestedUrl: startUrl,
        finalUrl: current,
        status: 0,
        headers: {},
        body: '',
        bytes: 0,
        truncated: false,
        ttfbMs,
        totalMs: Date.now() - started,
        redirects,
        error: message,
      };
    }
    if (hop === 0) ttfbMs = Date.now() - hopStart;

    const headers: Record<string, string> = {};
    res.headers.forEach((value, key) => {
      headers[key.toLowerCase()] = value;
    });

    if (res.status >= 300 && res.status < 400 && headers.location) {
      redirects.push({ url: current, status: res.status });
      if (hop === MAX_REDIRECTS) {
        return {
          requestedUrl: startUrl,
          finalUrl: current,
          status: res.status,
          headers,
          body: '',
          bytes: 0,
          truncated: false,
          ttfbMs,
          totalMs: Date.now() - started,
          redirects,
          error: `More than ${MAX_REDIRECTS} redirects`,
        };
      }
      current = new URL(headers.location, current).toString();
      // Drain/cancel the redirect body so the connection can close.
      await res.body?.cancel().catch(() => undefined);
      continue;
    }

    let body = '';
    let bytes = 0;
    let truncated = false;
    if (opts.method !== 'HEAD') {
      try {
        // The fetch AbortSignal also covers body reads, so a slow-drip
        // body cannot outlive the timeout/deadline.
        ({ body, bytes, truncated } = await readBodyCapped(res, opts.maxBytes));
      } catch (err) {
        const message = err instanceof Error ? err.message : String(err);
        if (opts.throwOnNetworkError) {
          throw new AuditUnreachableError(
            `Could not finish reading ${new URL(current).hostname} (${message}).`,
          );
        }
        return {
          requestedUrl: startUrl, finalUrl: current, status: 0, headers,
          body: '', bytes: 0, truncated: false, ttfbMs,
          totalMs: Date.now() - started, redirects, error: message,
        };
      }
    }
    return {
      requestedUrl: startUrl,
      finalUrl: current,
      status: res.status,
      headers,
      body,
      bytes,
      truncated,
      ttfbMs,
      totalMs: Date.now() - started,
      redirects,
    };
  }
  throw new AuditUnreachableError('Redirect loop detected.');
}

async function fetchDns(hostname: string, timeoutMs: number): Promise<AuditContext['dns']> {
  const started = Date.now();
  // IP-literal hosts have no DNS records to look up.
  if (net.isIP(hostname)) {
    return {
      addresses: net.isIPv4(hostname) ? [hostname] : [],
      ipv6: net.isIPv6(hostname) ? [hostname] : [],
      timeMs: 0,
    };
  }
  // ENODATA/ENOTFOUND = measured absence of that record type. Any other
  // failure (timeout, SERVFAIL, refused) means the lookup did not run —
  // that is not-checked and must never be scored as "no addresses".
  const lookupError = (err: unknown): string | undefined => {
    const code = (err as { code?: string } | null)?.code;
    if (code === 'ENODATA' || code === 'ENOTFOUND') return undefined;
    return err instanceof Error ? err.message : String(err);
  };
  let v4Error: string | undefined;
  let v6Error: string | undefined;
  try {
    const [v4, v6] = await Promise.race([
      Promise.all([
        dns.resolve4(hostname).catch((err: unknown) => {
          v4Error = lookupError(err);
          return [] as string[];
        }),
        dns.resolve6(hostname).catch((err: unknown) => {
          v6Error = lookupError(err);
          return [] as string[];
        }),
      ]),
      new Promise<never>((_, reject) =>
        setTimeout(() => reject(new Error('DNS lookup timed out')), Math.max(1, timeoutMs)),
      ),
    ]);
    // Empty A is reported as empty — never papered over with the hostname,
    // so the crawlability DNS finding can actually fire.
    return {
      addresses: v4,
      ipv6: v6,
      timeMs: Date.now() - started,
      ...(v4Error ? { error: v4Error } : {}),
      ...(v6Error ? { ipv6Error: v6Error } : {}),
      // Neither family answered and at least one lookup failed: the
      // check did not run, it did not measure an absence.
      ...(!v4.length && !v6.length && (v4Error || v6Error)
        ? { notChecked: true }
        : {}),
      ...(!v4.length && !v6.length && !v4Error && !v6Error
        ? { error: 'DNS returned no A or AAAA records.' }
        : {}),
    };
  } catch (err) {
    // Timeout (or any escape): not checked, deduction 0 downstream.
    return {
      addresses: [],
      ipv6: [],
      timeMs: Date.now() - started,
      error: err instanceof Error ? err.message : String(err),
      notChecked: true,
    };
  }
}

async function fetchTls(hostname: string, timeoutMs = 5000): Promise<AuditContext['tls']> {
  try {
    const cert = await new Promise<tls.DetailedPeerCertificate>((resolve, reject) => {
      const socket = tls.connect(443, hostname, { servername: hostname }, () => {
        const c = socket.getPeerCertificate(true);
        socket.end();
        if (!c || !c.valid_to) reject(new Error('No certificate returned'));
        else resolve(c);
      });
      socket.setTimeout(Math.max(1, Math.min(5000, timeoutMs)), () => {
        socket.destroy();
        reject(new Error('TLS connection timed out'));
      });
      socket.on('error', reject);
    });
    const validTo = new Date(cert.valid_to);
    return {
      daysLeft: Math.ceil((validTo.getTime() - Date.now()) / 86_400_000),
      issuer: String(cert.issuer?.O || cert.issuer?.CN || 'Unknown'),
      subject: String(cert.subject?.CN || hostname),
      validTo: validTo.toISOString().split('T')[0],
    };
  } catch (err) {
    return {
      daysLeft: 0,
      issuer: 'Unknown',
      subject: hostname,
      validTo: '',
      error: err instanceof Error ? err.message : String(err),
    };
  }
}

function parseSitemapXml(xml: string): {
  isIndex: boolean;
  locs: string[];
  lastmods: string[];
} {
  const isIndex = /<sitemapindex[\s>]/i.test(xml);
  const locs = [...xml.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/gi)].map((m) =>
    m[1].replace(/&amp;/g, '&'),
  );
  const lastmods = [...xml.matchAll(/<lastmod>\s*([^<\s]+)\s*<\/lastmod>/gi)].map((m) => m[1]);
  return { isIndex, locs, lastmods };
}

/** Side-file fetch: guard/network failures become a failed resource, not an aborted audit. */
async function safeFetch(
  url: string,
  timeoutMs: number,
  maxBytes: number,
  deadlineAt?: number,
): Promise<FetchedResource> {
  if (timeoutMs <= 0) {
    // Deadline already spent: do not start work past it. Status 0 reads
    // downstream as not-checked, never as missing.
    return {
      requestedUrl: url, finalUrl: url, status: 0, headers: {}, body: '',
      bytes: 0, truncated: false, ttfbMs: 0, totalMs: 0, redirects: [],
      error: 'Skipped: audit time budget spent.',
    };
  }
  try {
    return await fetchGuarded(url, { timeoutMs, maxBytes, deadlineAt });
  } catch (err) {
    return {
      requestedUrl: url,
      finalUrl: url,
      status: 0,
      headers: {},
      body: '',
      bytes: 0,
      truncated: false,
      ttfbMs: 0,
      totalMs: 0,
      redirects: [],
      error: err instanceof Error ? err.message : String(err),
    };
  }
}

async function buildSitemapInfo(
  origin: string,
  robots: FetchedResource,
  parsedRobots: ParsedRobots | null,
  deadlineAt: number,
): Promise<SitemapInfo> {
  // No floor: every step is capped by what is actually left of the 35s
  // budget, and safeFetch refuses to start once it is spent.
  const cap = () => Math.min(5000, remainingMs(deadlineAt));
  let resource = await safeFetch(`${origin}/sitemap.xml`, cap(), 2 * 1024 * 1024, deadlineAt);

  // If /sitemap.xml is missing but robots.txt names one, use that.
  // Adopt the listed sitemap's result whatever it is: a 0/5xx fetch of
  // the robots-listed sitemap is not-checked, never "No sitemap found"
  // (the old code kept the /sitemap.xml 404 and scored it as absent).
  const listed = parsedRobots?.sitemaps.find((s) => /^https?:\/\//i.test(s));
  if ((resource.status === 0 || resource.status >= 400) && listed && listed !== resource.requestedUrl) {
    resource = await safeFetch(listed, cap(), 2 * 1024 * 1024, deadlineAt);
  }
  void robots;

  const validXml =
    resourceState(resource.status) === 'present' &&
    !looksLikeHtml(resource.body, resource.headers['content-type']) &&
    /<(urlset|sitemapindex)[\s>]/i.test(resource.body);
  const empty: SitemapInfo = {
    resource,
    isIndex: false,
    urlCount: 0,
    childSitemapCount: 0,
    newestLastmod: null,
    sample: [],
    validXml,
  };
  if (!validXml) return empty;

  let { isIndex, locs, lastmods } = parseSitemapXml(resource.body);
  const childSitemapCount = isIndex ? locs.length : 0;

  // Sitemap index: fetch the first child to count/sample real page URLs.
  if (isIndex && locs.length && remainingMs(deadlineAt) > 1500) {
    const child = await safeFetch(locs[0], cap(), 2 * 1024 * 1024, deadlineAt);
    if (child.status > 0 && child.status < 400 && child.body) {
      const childParsed = parseSitemapXml(child.body);
      locs = childParsed.locs;
      lastmods = [...lastmods, ...childParsed.lastmods];
      isIndex = true;
    }
  }

  const validLastmods = lastmods
    .map((d) => ({ raw: d, time: Date.parse(d) }))
    .filter((d) => !Number.isNaN(d.time))
    .sort((a, b) => b.time - a.time);
  const newestLastmod = validLastmods[0]?.raw ?? null;

  // Sample up to 5 same-origin URLs, 3s each, in parallel.
  const pageUrls = isIndex && childSitemapCount && locs.every((u) => u.endsWith('.xml'))
    ? []
    : locs;
  const sameOrigin = pageUrls.filter((u) => {
    try {
      return new URL(u).origin === origin;
    } catch {
      return false;
    }
  });
  const picks: string[] = [];
  if (sameOrigin.length) {
    const step = Math.max(1, Math.floor(sameOrigin.length / 5));
    for (let i = 0; i < sameOrigin.length && picks.length < 5; i += step) {
      picks.push(sameOrigin[i]);
    }
  }

  let sample: SitemapInfo['sample'] = [];
  let sampleSkippedReason: string | undefined;
  if (!picks.length) {
    sampleSkippedReason = 'No same-origin page URLs to sample.';
  } else if (remainingMs(deadlineAt) < 1200) {
    sampleSkippedReason = 'Skipped to stay inside the time budget for this run.';
    sample = picks.map((url) => ({ url, status: null }));
  } else {
    sample = await Promise.all(
      picks.map(async (url) => {
        // GET with a tiny cap: some servers reject HEAD but serve GET fine.
        const res = await fetchGuarded(url, {
          timeoutMs: Math.min(3000, remainingMs(deadlineAt)),
          maxBytes: 1024,
          deadlineAt,
        }).catch(() => null);
        return { url, status: res && res.status > 0 ? res.status : null };
      }),
    );
  }

  return {
    resource,
    isIndex,
    urlCount: pageUrls.length,
    childSitemapCount,
    newestLastmod,
    sample,
    sampleSkippedReason,
    validXml,
  };
}

/**
 * Fetch everything the checks need. Throws AuditGuardError (invalid-url)
 * or AuditUnreachableError (unreachable) when the page itself cannot be
 * reached; side files failing is data, not an exception.
 */
export async function fetchAuditContext(
  requestedUrl: string,
  deadlineAt: number,
): Promise<AuditContext> {
  if (remainingMs(deadlineAt) <= 0) {
    throw new AuditUnreachableError('The audit time budget was spent before the page fetch.');
  }
  const pageRes = await fetchGuarded(requestedUrl, {
    timeoutMs: Math.min(10_000, remainingMs(deadlineAt)),
    maxBytes: 2 * 1024 * 1024,
    throwOnNetworkError: true,
    deadlineAt,
  });

  let root: HTMLElement | null = null;
  try {
    root = pageRes.body ? parse(pageRes.body) : null;
  } catch {
    root = null;
  }
  const bodyParseable = Boolean(
    root &&
      pageRes.body &&
      (/<(html|head|body)[\s>]/i.test(pageRes.body.slice(0, 8192)) ||
        /text\/html|application\/xhtml/i.test(pageRes.headers['content-type'] ?? '')),
  );
  const page: PageContext = { ...pageRes, root, bodyParseable };

  const final = new URL(page.finalUrl);
  const origin = final.origin;
  const sideCap = () => Math.min(5000, remainingMs(deadlineAt));

  const [robots, llms, dnsInfo, tlsInfo] = await Promise.all([
    safeFetch(`${origin}/robots.txt`, sideCap(), 512 * 1024, deadlineAt),
    safeFetch(`${origin}/llms.txt`, sideCap(), 512 * 1024, deadlineAt),
    fetchDns(final.hostname, Math.min(3000, remainingMs(deadlineAt))),
    final.protocol === 'https:'
      ? fetchTls(final.hostname, remainingMs(deadlineAt))
      : Promise.resolve(null),
  ]);

  // An HTML page served at /robots.txt (SPA fallback) is not a robots
  // file: leave parsedRobots null so checks report it as unreadable.
  // An EMPTY robots.txt is present and measured: it parses to zero
  // groups, which means every crawler is allowed by default.
  const parsedRobots =
    resourceState(robots.status) === 'present' &&
    !looksLikeHtml(robots.body, robots.headers['content-type'])
      ? parseRobots(robots.body)
      : null;

  const sitemap = await buildSitemapInfo(origin, robots, parsedRobots, deadlineAt);

  return {
    requestedUrl,
    page,
    robots,
    parsedRobots,
    sitemap,
    llms,
    dns: dnsInfo,
    tls: tlsInfo,
    deadlineAt,
  };
}
