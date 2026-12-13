/**
 * POST /api/agent/audit — DEPRECATED, kept alive during the deprecation window.
 *
 * Decision (11 Dec 2026): retire after a Vercel log check shows whether
 * anything still calls it. That log check is a Sheriff/Draken step — do not
 * delete this route until it is done. Every call is usage-logged below so
 * the check has data. New callers: POST /api/audit or the MCP tools at
 * /api/mcp. Response now carries the Phase 2 AuditResult plus a
 * deprecation note and Deprecation header.
 */
import { NextResponse } from 'next/server';
import { z } from 'zod';
import { runAudit } from '@/lib/audit/index';
import { auditError, mapAuditException } from '@/lib/audit/http';
import { clientIp } from '@/lib/audit/rate-limit';
import type { CategoryId } from '@/lib/audit/types';

export const dynamic = 'force-dynamic';
export const maxDuration = 60;

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization',
  Deprecation: 'true',
  Link: '</api/audit>; rel="successor-version", </api/mcp>; rel="successor-version"',
};

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: corsHeaders });
}

const agentAuditSchema = z.object({
  url: z.string().min(3).max(2048),
  mode: z.enum(['full', 'summary', 'performance', 'security']).optional().default('full'),
  checks: z.array(z.string()).optional(),
});

/** Map legacy check names / modes onto Phase 2 categories. */
function categoriesFor(mode: string, checks?: string[]): CategoryId[] | undefined {
  if (checks?.length) {
    const wanted = new Set<CategoryId>();
    for (const name of checks.map((c) => c.toLowerCase())) {
      if (name.includes('performance')) wanted.add('performance');
      else if (name.includes('meta') || name.includes('seo')) wanted.add('seo');
      else if (name.includes('ai')) wanted.add('ai-readiness');
      else if (name.includes('robots') || name.includes('sitemap') || name.includes('dns') || name.includes('crawl')) wanted.add('crawlability');
      else if (name.includes('ssl') || name.includes('security')) wanted.add('security');
    }
    return wanted.size ? [...wanted] : undefined;
  }
  if (mode === 'performance') return ['performance'];
  if (mode === 'security') return ['security'];
  return undefined;
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    const res = auditError('invalid-url', 'Send a JSON body with a url field.', 400);
    Object.entries(corsHeaders).forEach(([k, v]) => res.headers.set(k, v));
    return res;
  }
  const parsed = agentAuditSchema.safeParse(body);
  if (!parsed.success) {
    const res = auditError('invalid-url', 'Enter a valid website URL.', 400);
    Object.entries(corsHeaders).forEach(([k, v]) => res.headers.set(k, v));
    return res;
  }
  const { url, mode, checks } = parsed.data;

  // Usage logging for the retirement decision (host only, no query strings).
  let host = 'unparseable';
  try {
    host = new URL(url.startsWith('http') ? url : `https://${url}`).hostname;
  } catch {
    /* keep placeholder */
  }
  console.info(
    `[Deprecated /api/agent/audit] ip=${clientIp(request)} ua=${(request.headers.get('user-agent') || 'none').slice(0, 120)} host=${host} mode=${mode}`,
  );

  try {
    const result = await runAudit(url, { onlyCategories: categoriesFor(mode, checks) });
    return NextResponse.json(
      {
        result,
        deprecated: true,
        note: 'This endpoint is deprecated. Use POST /api/audit or the MCP tools at /api/mcp instead.',
      },
      { headers: corsHeaders },
    );
  } catch (err) {
    const res = mapAuditException(err, 'POST /api/agent/audit');
    Object.entries(corsHeaders).forEach(([k, v]) => res.headers.set(k, v));
    return res;
  }
}
