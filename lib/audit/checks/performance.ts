/**
 * Performance: one PageSpeed Insights attempt (20s cap, 1h per-URL cache in
 * Upstash). If PageSpeed does not answer, fall back to a clearly labelled
 * server-response check built from the shared page fetch — it never wears
 * a Core Web Vitals label it did not measure.
 */
import { createHash } from 'crypto';
import type { AuditContext } from '../fetch-context';
import { getAuditRedis } from '../redis';
import type { Finding } from '../types';
import { finding, fix } from './shared';

export interface PageSpeedData {
  score: number;
  fcp: string;
  lcp: string;
  cls: string;
  tbt: string;
  speedIndex: string;
  cached: boolean;
}

const PSI_CACHE_TTL_SECONDS = 3600;

function psiCacheKey(url: string): string {
  return `audit:psi:v2:${createHash('sha256').update(url).digest('hex')}`;
}

/** Single attempt, no retry stack. Returns null on any failure. */
export async function fetchPageSpeed(
  url: string,
  deadlineAt: number,
): Promise<PageSpeedData | null> {
  const redis = getAuditRedis();
  const key = psiCacheKey(url);
  if (redis) {
    try {
      const hit = await Promise.race([
        redis.get<PageSpeedData>(key),
        new Promise<null>((resolve) => setTimeout(() => resolve(null), 1500)),
      ]);
      if (hit && Number.isFinite(hit.score)) return { ...hit, cached: true };
    } catch (err) {
      console.warn('[Audit] PageSpeed cache read failed, continuing:', err);
    }
  }

  const remaining = deadlineAt - Date.now();
  if (remaining < 1500) return null;

  const endpoint = new URL('https://www.googleapis.com/pagespeedonline/v5/runPagespeed');
  endpoint.searchParams.set('url', url);
  endpoint.searchParams.set('strategy', 'mobile');
  endpoint.searchParams.set('category', 'PERFORMANCE');
  const rawKey = process.env.GOOGLE_PAGESPEED_API_KEY;
  const apiKey = rawKey ? rawKey.replace(/['"`\s]/g, '').trim() : '';
  if (apiKey) endpoint.searchParams.set('key', apiKey);

  try {
    const res = await fetch(endpoint.toString(), {
      signal: AbortSignal.timeout(Math.min(20_000, remaining)),
    });
    if (!res.ok) {
      console.warn(`[Audit] PageSpeed returned ${res.status} for ${url}`);
      return null;
    }
    const data = (await res.json()) as {
      lighthouseResult?: {
        categories?: { performance?: { score?: number } };
        audits?: Record<string, { displayValue?: string }>;
      };
    };
    const perf = data.lighthouseResult?.categories?.performance?.score;
    if (typeof perf !== 'number' || !Number.isFinite(perf)) return null;
    const audits = data.lighthouseResult?.audits ?? {};
    const result: PageSpeedData = {
      score: Math.round(perf * 100),
      fcp: audits['first-contentful-paint']?.displayValue ?? 'not reported',
      lcp: audits['largest-contentful-paint']?.displayValue ?? 'not reported',
      cls: audits['cumulative-layout-shift']?.displayValue ?? 'not reported',
      tbt: audits['total-blocking-time']?.displayValue ?? 'not reported',
      speedIndex: audits['speed-index']?.displayValue ?? 'not reported',
      cached: false,
    };
    if (redis) {
      try {
        await redis.set(key, result, { ex: PSI_CACHE_TTL_SECONDS });
      } catch (err) {
        console.warn('[Audit] PageSpeed cache write failed:', err);
      }
    }
    return result;
  } catch (err) {
    console.warn(
      '[Audit] PageSpeed attempt failed:',
      err instanceof Error ? err.message : String(err),
    );
    return null;
  }
}

function metricSeverity(
  value: string,
  warnAbove: number,
  critAbove: number,
): 'pass' | 'warning' | 'critical' | 'not-checked' {
  const num = parseFloat(value.replace(/[^0-9.]/g, ''));
  // "not reported" is not a pass: the metric was not measured.
  if (Number.isNaN(num)) return 'not-checked';
  const ms = /s$/.test(value.trim()) && !/ms$/.test(value.trim()) ? num * 1000 : num;
  if (ms > critAbove) return 'critical';
  if (ms > warnAbove) return 'warning';
  return 'pass';
}

export function performanceFindings(
  ctx: AuditContext,
  psi: PageSpeedData | null,
): { findings: Finding[]; source: 'pagespeed' | 'server-response' | 'not-measured'; summary: string } {
  const cat = 'performance' as const;

  if (psi) {
    const findings: Finding[] = [];
    // Pass only at 100: a 90-99 score must still deduct 100-score points
    // (the finding builder zeroes deductions on pass, which hid them).
    const sev =
      psi.score >= 100 ? 'pass' : psi.score >= 90 ? 'tip' : psi.score >= 50 ? 'warning' : 'critical';
    findings.push(
      finding(
        cat,
        'perf.pagespeed-score',
        sev,
        `Mobile performance score ${psi.score}/100 (PageSpeed lab data)`,
        100 - psi.score,
        `Google PageSpeed Insights, mobile${psi.cached ? ', cached within the last hour' : ''}. Lab data, not real-user data.`,
        fix(
          'Work through the PageSpeed opportunities for this URL, starting with the largest contentful paint element.',
          psi.score < 50 ? 'high' : psi.score < 90 ? 'med' : 'low',
          psi.score < 50 ? 120 : psi.score < 90 ? 60 : 30,
        ),
      ),
    );
    // Metric findings carry evidence only (deduction 0) — the score finding
    // above already accounts for them, so nothing is double-counted.
    const metrics: [string, string, string, number, number][] = [
      ['perf.fcp', 'First Contentful Paint', psi.fcp, 1800, 3000],
      ['perf.lcp', 'Largest Contentful Paint', psi.lcp, 2500, 4000],
      ['perf.tbt', 'Total Blocking Time', psi.tbt, 200, 600],
      ['perf.speed-index', 'Speed Index', psi.speedIndex, 3400, 5800],
    ];
    for (const [id, label, value, warn, crit] of metrics) {
      const metricSev = metricSeverity(value, warn, crit);
      findings.push(
        finding(cat, id, metricSev, `${label}: ${value}`, 0,
          metricSev === 'not-checked'
            ? 'PageSpeed did not report this metric this run.'
            : 'Counted in the PageSpeed score above.'),
      );
    }
    const clsNum = parseFloat(psi.cls);
    findings.push(
      finding(
        cat,
        'perf.cls',
        Number.isNaN(clsNum)
          ? 'not-checked'
          : clsNum <= 0.1
            ? 'pass'
            : clsNum <= 0.25
              ? 'warning'
              : 'critical',
        `Cumulative Layout Shift: ${psi.cls}`,
        0,
        Number.isNaN(clsNum)
          ? 'PageSpeed did not report this metric this run.'
          : 'Counted in the PageSpeed score above.',
      ),
    );
    return {
      findings,
      source: 'pagespeed',
      summary: `PageSpeed mobile lab score ${psi.score}/100.`,
    };
  }

  // Fallback: server-response check from the shared fetch. Partial by design.
  const page = ctx.page;
  if (!page.status) {
    return {
      findings: [
        finding(cat, 'perf.not-measured', 'not-checked',
          'Performance was not measured this run', 0,
          'PageSpeed did not answer and the page fetch failed.'),
      ],
      source: 'not-measured',
      summary: 'Performance was not measured this run.',
    };
  }

  const findings: Finding[] = [];
  const ttfb = page.ttfbMs;
  findings.push(
    finding(
      cat,
      'perf.ttfb',
      ttfb <= 300 ? 'pass' : ttfb <= 800 ? 'warning' : 'critical',
      `Server response time (TTFB) ${ttfb}ms`,
      ttfb <= 300 ? 0 : ttfb <= 800 ? 15 : 30,
      'Time to first byte on the audit fetch. PageSpeed lab data was not available this run, so this is a partial server-response check.',
      fix('Add page caching or a CDN, and check slow database or API calls behind the page.', 'high', 60),
    ),
  );

  const sizeKb = Math.round((page.bytes / 1024) * 10) / 10;
  findings.push(
    finding(
      cat,
      'perf.html-size',
      sizeKb <= 100 ? 'pass' : sizeKb <= 300 ? 'warning' : 'critical',
      `HTML document size ${sizeKb} KB${page.truncated ? ' (truncated at 2 MB cap)' : ''}`,
      sizeKb <= 100 ? 0 : sizeKb <= 300 ? 10 : 20,
      'Uncompressed size of the served HTML document.',
      fix('Trim inline scripts/styles and unused markup from the HTML response.', 'med', 60),
    ),
  );

  const encoding = page.headers['content-encoding'] ?? '';
  const compressed = /gzip|br|deflate|zstd/i.test(encoding);
  findings.push(
    finding(
      cat,
      'perf.compression',
      compressed ? 'pass' : 'warning',
      compressed ? `Compression enabled (${encoding})` : 'No compression on the HTML response',
      compressed ? 0 : 15,
      compressed ? undefined : 'No content-encoding header on the document response.',
      fix('Enable Brotli or gzip compression at the server or CDN.', 'med', 20),
    ),
  );

  // Caching headers live here (Performance), not Security. Compression
  // above is likewise Performance-only; in the PageSpeed branch both are
  // already inside the lab score, so neither is deducted twice.
  const cacheControl = page.headers['cache-control'] ?? '';
  const hasCache =
    Boolean(cacheControl) || Boolean(page.headers['etag']) || Boolean(page.headers['last-modified']);
  findings.push(
    finding(
      cat,
      'perf.caching-headers',
      hasCache ? 'pass' : 'tip',
      hasCache
        ? `Caching headers present${cacheControl ? ` (Cache-Control: ${cacheControl.slice(0, 80)})` : ''}`
        : 'No caching headers on the HTML response',
      hasCache ? 0 : 4,
      'Judged on the document response; static assets may differ.',
      fix('Set Cache-Control on HTML (short) and static assets (long, with hashed names).', 'low', 30),
    ),
  );

  const root = page.bodyParseable ? page.root : null;
  if (!root) {
    findings.push(
      finding(cat, 'perf.resource-count', 'not-checked',
        'Script and stylesheet counts were not checked — the page body is not HTML', 0),
      finding(cat, 'perf.resource-hints', 'not-checked',
        'Resource hints were not checked — the page body is not HTML', 0),
    );
  } else {
    const scriptCount = root.querySelectorAll('script').length;
    const cssCount = root.querySelectorAll('link[rel="stylesheet"]').length;
    findings.push(
      finding(
        cat,
        'perf.resource-count',
        scriptCount <= 20 && cssCount <= 10 ? 'pass' : 'warning',
        `${scriptCount} script tags, ${cssCount} stylesheets in the HTML`,
        scriptCount <= 20 && cssCount <= 10 ? 0 : 10,
        'Counted in server-rendered HTML; scripts added later by JavaScript are not counted.',
        fix('Bundle or defer scripts that are not needed for first paint.', 'med', 90),
      ),
    );

    const hasHints =
      root.querySelector('link[rel="preload"], link[rel="preconnect"], link[rel="dns-prefetch"]') !== null;
    findings.push(
      finding(
        cat,
        'perf.resource-hints',
        hasHints ? 'pass' : 'tip',
        hasHints ? 'Resource hints present (preload/preconnect)' : 'No preload or preconnect hints',
        hasHints ? 0 : 5,
        undefined,
        fix('Preload the hero image or font and preconnect to key third-party origins.', 'low', 30),
      ),
    );
  }

  return {
    findings,
    source: 'server-response',
    summary:
      'Server response check (partial) — PageSpeed lab data was not available this run.',
  };
}
