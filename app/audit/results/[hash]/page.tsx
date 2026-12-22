'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useEffect, useMemo, useState } from 'react';
import { AlertCircle, ArrowRight, Check, Copy } from 'lucide-react';
import {
  decodeAuditResult,
  SHARE_TTL_DAYS,
  type ShareableResult,
} from '@/lib/audit-share';
import CategoryBars from '@/components/audit/CategoryBars';
import FixList from '@/components/audit/FixList';
import VerdictPanel from '@/components/audit/VerdictPanel';
import {
  badgeLines,
  badgeSnippetHtml,
  formatCheckedDate,
  isStale,
} from '@/components/audit/presentation';
import { fetchStoredResult } from '@/components/audit/share';
import { trackAudit } from '@/components/audit/track';
import type { AuditResult, CategoryId } from '@/components/audit/types';

/**
 * Shared result page. Two payloads render here:
 * 1. v2 stored result id (stored server-side by the audit run),
 * 2. v1 base64 hash from the old six-check tool — decode kept working
 *    and labelled as the earlier version.
 * There is no encoded-v2 path: client-minted results are not rendered
 * as if the tool produced them.
 */

const V1_CATEGORY: Record<string, { id: CategoryId; weight: number }> = {
  'Performance & Core Web Vitals': { id: 'performance', weight: 35 },
  'Meta Tags & Open Graph': { id: 'seo', weight: 20 },
  'SSL Certificate': { id: 'security', weight: 15 },
  'Security Headers': { id: 'security', weight: 10 },
  'Robots.txt & Sitemap': { id: 'crawlability', weight: 10 },
  'DNS & Connectivity': { id: 'crawlability', weight: 10 },
};

function adaptV1(v1: ShareableResult): AuditResult {
  const passed = v1.c.filter((c) => c.st === 'pass').length;
  const checkedAt = new Date(v1.t).toISOString();
  return {
    version: 2,
    url: v1.u,
    finalUrl: v1.u,
    checkedAt,
    score: v1.o,
    grade: v1.g,
    verdict: `${passed} of ${v1.c.length} checks passed in this earlier version of the audit. Re-run for the current checks, including AI Readiness.`,
    categories: v1.c.map((check) => {
      const mapped = V1_CATEGORY[check.n] ?? { id: 'seo' as CategoryId, weight: 0 };
      return {
        id: mapped.id,
        label: check.n,
        weight: mapped.weight,
        score: check.s,
        status:
          check.st === 'pass' ? 'pass' : check.st === 'warn' ? 'warn' : 'fail',
        summary: check.sm,
        findings: [],
      };
    }),
    findings: [],
    passedCount: passed,
    flaggedCount: v1.c.length - passed,
    checkCount: v1.c.length,
    methodology:
      'Result from the earlier six-check version of this tool, shared by link.',
    performanceSource: 'not-measured',
  };
}

type Resolved =
  | { kind: 'loading' }
  | { kind: 'invalid' }
  | { kind: 'result'; result: AuditResult; legacy: boolean };

export default function SharedResultsPage() {
  const params = useParams();
  const hash = typeof params?.hash === 'string' ? params.hash : '';
  const [fetched, setFetched] = useState<Resolved | null>(null);
  const [copied, setCopied] = useState<'link' | 'badge' | null>(null);

  const decoded = useMemo(() => {
    if (!hash) return null;
    try {
      return decodeAuditResult(hash) as unknown;
    } catch {
      return null;
    }
  }, [hash]);

  // A legacy v1 hash resolves synchronously; a stored id needs a fetch.
  const syncResolved = useMemo<Resolved | null>(() => {
    if (!hash) return { kind: 'invalid' };
    const v1 = decoded as ShareableResult | null;
    if (v1 && typeof v1.u === 'string' && Array.isArray(v1.c)) {
      return { kind: 'result', result: adaptV1(v1), legacy: true };
    }
    return null;
  }, [hash, decoded]);

  useEffect(() => {
    if (syncResolved) return;
    let cancelled = false;
    void fetchStoredResult(hash).then((stored) => {
      if (cancelled) return;
      setFetched(
        stored
          ? { kind: 'result', result: stored, legacy: false }
          : { kind: 'invalid' },
      );
    });
    return () => {
      cancelled = true;
    };
  }, [hash, syncResolved]);

  const resolved: Resolved = syncResolved ?? fetched ?? { kind: 'loading' };

  async function copy(text: string, which: 'link' | 'badge') {
    try {
      await navigator.clipboard.writeText(text);
      trackAudit(which === 'link' ? 'audit_shared' : 'audit_badge_copied', {
        source: 'results-page',
      });
      setCopied(which);
      window.setTimeout(() => setCopied(null), 2000);
    } catch {
      // Clipboard blocked — nothing else to do; the URL is in the address bar.
    }
  }

  if (resolved.kind === 'loading') {
    return (
      <div className="min-h-screen bg-slate-50 px-6 pb-20 pt-32 dark:bg-[#0a0a0a]">
        <p className="mx-auto max-w-3xl text-sm text-slate-600 dark:text-slate-400" role="status">
          Loading result…
        </p>
      </div>
    );
  }

  if (resolved.kind === 'invalid') {
    return (
      <div className="min-h-screen bg-slate-50 px-6 pb-20 pt-32 dark:bg-[#0a0a0a]">
        <div className="mx-auto max-w-2xl text-center">
          <div className="mx-auto mb-8 flex h-20 w-20 items-center justify-center rounded-2xl border border-red-500/20 bg-red-500/10">
            <AlertCircle className="text-red-500" size={36} aria-hidden />
          </div>
          <h1 className="mb-4 text-3xl font-black text-slate-900 dark:text-white">
            This result link does not work
          </h1>
          <p className="mb-8 text-slate-600 dark:text-slate-400">
            The link may be incomplete, or the stored result may have expired.
            Run the audit again for a current score.
          </p>
          <Link href="/audit/" prefetch={false} className="audit-btn-primary">
            Run your own audit <ArrowRight size={16} aria-hidden />
          </Link>
        </div>
      </div>
    );
  }

  const { result, legacy } = resolved;
  const stale = isStale(result.checkedAt);
  const [badgeLine1, badgeLine2, badgeLine3] = badgeLines(
    result.score,
    result.grade,
    result.checkedAt,
  );
  const pageUrl =
    typeof window !== 'undefined' ? window.location.href : 'https://whoisalfaz.me/audit/';

  return (
    <div className="min-h-screen bg-slate-50 px-4 pb-20 pt-32 dark:bg-[#0a0a0a] sm:px-6">
      <div className="@container mx-auto max-w-3xl">
        <p className="mb-3 text-sm text-slate-600 dark:text-slate-400">
          Website audit result · checked {formatCheckedDate(result.checkedAt)}
        </p>

        {stale ? (
          <p
            className="mb-6 rounded-[var(--audit-radius)] border border-amber-500/40 bg-amber-500/10 p-4 text-sm text-amber-800 dark:text-amber-200"
            role="note"
          >
            This result is more than 90 days old, so it may no longer describe
            the site. Re-run the audit for a current score.
          </p>
        ) : null}

        <div className="audit-panel space-y-8 p-5 @md:p-8">
          <VerdictPanel result={result} showPerformanceSource={!legacy} />
          <CategoryBars categories={result.categories} />
          {!legacy && result.findings.length > 0 ? (
            <FixList findings={result.findings} showPassed />
          ) : null}
          {result.methodology ? (
            <p className="text-xs leading-relaxed text-[var(--audit-muted)]">
              Method: {result.methodology}
            </p>
          ) : null}
        </div>

        <div className="audit-panel mt-6 p-5 @md:p-8">
          <h2 className="font-bold text-[var(--audit-text)]">
            {legacy ? 'Earlier-version result' : 'Dated badge'}
          </h2>
          {legacy ? (
            <p className="mt-2 text-sm text-[var(--audit-muted)]" role="note">
              This score came from the earlier six-check version of the
              audit, so no badge snippet is offered for it — a badge
              would present it as a current result. Re-run the audit for
              a dated badge from the current checks.
            </p>
          ) : (
            <div className="mt-4 inline-block rounded-[var(--audit-radius)] border border-[var(--audit-accent)] px-4 py-3 leading-relaxed">
              <p className="font-bold text-[var(--audit-text)]">{badgeLine1}</p>
              <p className="text-sm text-[var(--audit-muted)]">{badgeLine2}</p>
              <p className="text-sm text-[var(--audit-muted)]">{badgeLine3}</p>
            </div>
          )}
          {!legacy ? (
            <p className="mt-3 text-xs leading-relaxed text-[var(--audit-muted)]">
              New result links work for {SHARE_TTL_DAYS} days from the run,
              then expire — this badge links to this result, so re-run the
              audit and swap in a fresh badge before then.
            </p>
          ) : null}
          <div className="mt-4 flex flex-wrap gap-3">
            {!legacy ? (
              <button
                type="button"
                onClick={() =>
                  void copy(
                    badgeSnippetHtml(result.score, result.grade, result.checkedAt, pageUrl),
                    'badge',
                  )
                }
                className="audit-btn-outline"
              >
                {copied === 'badge' ? (
                  <>
                    <Check size={15} aria-hidden /> Badge snippet copied
                  </>
                ) : (
                  <>
                    <Copy size={15} aria-hidden /> Copy badge snippet
                  </>
                )}
              </button>
            ) : null}
            <button
              type="button"
              onClick={() => void copy(pageUrl, 'link')}
              className="audit-btn-outline"
            >
              {copied === 'link' ? (
                <>
                  <Check size={15} aria-hidden /> Link copied
                </>
              ) : (
                <>
                  <Copy size={15} aria-hidden /> Copy result link
                </>
              )}
            </button>
            <Link href="/audit/" prefetch={false} className="audit-btn-primary">
              Run your own free audit <ArrowRight size={16} aria-hidden />
            </Link>
          </div>
        </div>

        <p className="pt-6 text-center text-xs text-slate-600 dark:text-slate-400">
          Checked with the free audit at{' '}
          <Link href="/audit/" prefetch={false} className="text-teal-700 hover:underline dark:text-teal-400">
            whoisalfaz.me/audit
          </Link>
          . Technical checks only.
        </p>
      </div>
    </div>
  );
}
