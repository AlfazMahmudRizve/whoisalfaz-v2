/**
 * lib/audit/index.ts — orchestrator.
 * PageSpeed runs in parallel with the shared context fetch; a global 35s
 * deadline returns partial results (not-measured states) instead of hanging.
 */
import { fetchAuditContext } from './fetch-context';
import { assertUrlAllowed, normalizeTargetUrl } from './guard';
import { aiReadinessFindings } from './checks/ai-readiness';
import { crawlabilityFindings } from './checks/crawlability';
import { fetchPageSpeed, performanceFindings } from './checks/performance';
import { securityFindings } from './checks/security';
import { seoFindings } from './checks/seo';
import { buildCategory, buildVerdict, countFindings, gradeFor, overallScore } from './scoring';
import {
  CATEGORY_ORDER,
  METHODOLOGY,
  type AuditResult,
  type CategoryId,
  type CategoryResult,
} from './types';

export * from './types';
export { AuditGuardError, AuditUnreachableError, isPrivateOrLocalUrl, normalizeTargetUrl } from './guard';
export { rankedFixes } from './scoring';

export interface RunAuditOptions {
  /** Global deadline budget. Default 35s. */
  deadlineMs?: number;
  /** Restrict to these categories (MCP security/performance tools). */
  onlyCategories?: CategoryId[];
}

export async function runAudit(inputUrl: string, opts: RunAuditOptions = {}): Promise<AuditResult> {
  const url = normalizeTargetUrl(inputUrl);
  const deadlineAt = Date.now() + (opts.deadlineMs ?? 35_000);
  // Guard first: never send a private target to PageSpeed or anywhere
  // else. Its DNS lookup is inside the same 35s budget.
  await assertUrlAllowed(url, Math.min(3000, Math.max(0, deadlineAt - Date.now())));
  const wanted = opts.onlyCategories?.length ? opts.onlyCategories : CATEGORY_ORDER;
  const wantPerformance = wanted.includes('performance');

  // PageSpeed is the long pole — start it beside the context fetch.
  const psiPromise = wantPerformance
    ? fetchPageSpeed(url, deadlineAt).catch(() => null)
    : Promise.resolve(null);

  const ctx = await fetchAuditContext(url, deadlineAt);

  // Wait for PageSpeed only inside the remaining budget.
  let psi = null;
  if (wantPerformance) {
    const remaining = deadlineAt - Date.now();
    psi =
      remaining > 0
        ? await Promise.race([
            psiPromise,
            new Promise<null>((resolve) => setTimeout(() => resolve(null), remaining)),
          ])
        : null;
  }

  const perf = performanceFindings(ctx, psi);
  const byCategory: Record<CategoryId, CategoryResult> = {
    performance: buildCategory('performance', perf.findings, {
      summary: perf.summary,
      notMeasured: perf.source === 'not-measured',
    }),
    // Unparseable body: SEO Basics and AI Readiness are both not
    // measured (score null, renormalised out of the overall).
    seo: buildCategory('seo', seoFindings(ctx), {
      notMeasured: !ctx.page.bodyParseable,
      summary: ctx.page.bodyParseable
        ? undefined
        : 'SEO Basics was not measured — the page body is not HTML.',
    }),
    'ai-readiness': buildCategory('ai-readiness', aiReadinessFindings(ctx), {
      notMeasured: !ctx.page.bodyParseable,
      summary: ctx.page.bodyParseable
        ? undefined
        : 'AI Readiness was not measured — the page body is not HTML.',
    }),
    crawlability: buildCategory('crawlability', crawlabilityFindings(ctx)),
    security: buildCategory('security', securityFindings(ctx)),
  };

  const categories = CATEGORY_ORDER.filter((id) => wanted.includes(id)).map(
    (id) => byCategory[id],
  );
  const findings = categories.flatMap((c) => c.findings);
  const score = overallScore(categories);
  const grade = gradeFor(score);
  const counts = countFindings(findings);

  return {
    version: 2,
    url,
    finalUrl: ctx.page.finalUrl,
    checkedAt: new Date().toISOString(),
    score,
    grade,
    verdict: buildVerdict({ score, grade, categories, findings }),
    categories,
    findings,
    ...counts,
    methodology: METHODOLOGY,
    performanceSource: wantPerformance ? perf.source : 'not-measured',
  };
}

/** Back-compat alias for older callers. */
export const runFullAudit = runAudit;
