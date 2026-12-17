'use client';

import dynamic from 'next/dynamic';
import { useEffect, useRef, useState } from 'react';
import AuditBar from './AuditBar';
import CategoryBars from './CategoryBars';
import EmailCapture from './EmailCapture';
import FixList from './FixList';
import { rankedFixes } from './presentation';
import ShareActions from './ShareActions';
import VerdictPanel from './VerdictPanel';
import {
  consumeCarry,
  fetchStoredResult,
  markCarry,
  recallResult,
  rememberResult,
} from './share';
import { useAuditRun } from './useAuditRun';

const CompareView = dynamic(() => import('./CompareView'), {
  loading: () => (
    <p className="text-sm text-[var(--audit-muted)]">Loading comparison…</p>
  ),
});

export interface AuditToolProps {
  variant?: 'full' | 'compact';
  /**
   * Framed cross-origin on fasttools.me (/audit/embed/): links that leave
   * the tool (full report, discuss) must target _top, because navigating
   * the frame itself to a SAMEORIGIN page would be blocked and blank it.
   */
  embed?: boolean;
}

function FactualStrip({ checkCount }: { checkCount?: number }) {
  const facts = [
    checkCount
      ? `${checkCount} checks across 5 categories. Weights published.`
      : 'Checks across 5 categories. Weights published.',
    'AI crawler access checked: OAI-SearchBot, ChatGPT-User, PerplexityBot.',
    'No signup to run it. Results first, email only if you want the fix list.',
  ];
  return (
    <ul className="flex flex-col gap-1.5 border-y border-[var(--audit-border)] py-3 text-sm text-[var(--audit-muted)] @md:flex-row @md:flex-wrap @md:gap-x-6">
      {facts.map((fact) => (
        <li key={fact}>{fact}</li>
      ))}
    </ul>
  );
}

function RunningNote({ startedAt }: { startedAt: number }) {
  const [elapsed, setElapsed] = useState(0);
  useEffect(() => {
    const timer = window.setInterval(() => {
      setElapsed(Math.floor((Date.now() - startedAt) / 1000));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [startedAt]);
  return (
    <p className="text-sm text-[var(--audit-muted)]" role="status" aria-live="polite">
      Fetching the page and running the checks — {elapsed}s so far. A slow
      site or a busy PageSpeed queue can take up to about 45 seconds.
    </p>
  );
}

/**
 * Audit tool orchestrator.
 * - full (/audit/): bar with rival compare, verdict, bars, full fix list,
 *   email capture, share + badge.
 * - compact (services, homepage, /audit/embed/): bar, verdict, bars, top 5
 *   fixes, then a link to the full report carrying the stored result id —
 *   never a re-run.
 */
export default function AuditTool({
  variant = 'full',
  embed = false,
}: AuditToolProps) {
  const compact = variant === 'compact';
  const { state, run, setStoredResult } = useAuditRun();
  const [openingFull, setOpeningFull] = useState(false);
  const announcedRef = useRef<string | null>(null);

  // Full page opened from a compact surface (?result=<id>): show the stored
  // result instead of running the audit again.
  useEffect(() => {
    if (compact) return;
    const id = new URLSearchParams(window.location.search).get('result');
    if (!id) {
      // Compact carry without a stored id: sessionStorage only, flagged
      // once so a later plain visit to /audit/ starts fresh.
      if (consumeCarry()) {
        const carried = recallResult();
        if (carried) setStoredResult(carried, undefined);
      }
      return;
    }
    let cancelled = false;
    const local = recallResult(id);
    if (local) {
      setStoredResult(local, id);
      return;
    }
    void fetchStoredResult(id).then((stored) => {
      if (!cancelled && stored) setStoredResult(stored, id);
    });
    return () => {
      cancelled = true;
    };
  }, [compact, setStoredResult]);

  // Let the badge section on /audit/ pick up the dated result.
  useEffect(() => {
    if (state.status !== 'done' || !state.result) return;
    const key = `${state.result.checkedAt}:${state.result.url}:${state.resultId ?? ''}`;
    if (announcedRef.current === key) return;
    announcedRef.current = key;
    rememberResult(state.result, state.resultId);
    window.dispatchEvent(
      new CustomEvent('whoisalfaz:audit-result', {
        detail: { result: state.result, resultId: state.resultId },
      }),
    );
  }, [state]);

  async function openFullReport() {
    if (state.status !== 'done' || !state.result) return;
    setOpeningFull(true);
    rememberResult(state.result, state.resultId);
    let url = '/audit/';
    if (state.resultId) {
      url = `/audit/?result=${encodeURIComponent(state.resultId)}`;
    } else {
      // No stored id (storage down): carry in sessionStorage only —
      // never an encoded result in the URL. In the cross-origin embed
      // that carry is storage-partitioned away from the top-level page,
      // so the full report then starts fresh rather than re-running.
      markCarry();
    }
    if (embed) {
      // /audit/ is SAMEORIGIN: navigating the frame would blank it.
      if (!window.open(url, '_top')) {
        // Blocked: re-enable the button instead of spinning forever.
        setOpeningFull(false);
      }
    } else {
      window.location.href = url;
    }
  }

  const done = state.status === 'done' ? state : null;

  return (
    <div className="@container w-full text-left">
      <div className="audit-panel p-5 @md:p-8">
        <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
          <h2 className="text-2xl font-black tracking-tight text-[var(--audit-text)]">
            Free audit
          </h2>
          <p className="text-sm text-[var(--audit-muted)]">
            Performance, SEO Basics, AI Readiness, Crawlability, Security. No
            signup to run it.
          </p>
        </div>

        <div className="mt-5">
          <AuditBar
            running={state.status === 'running'}
            allowCompare={!compact}
            onRun={(url, rivalUrl) => void run(url, rivalUrl)}
          />
        </div>

        <div className="mt-5">
          <FactualStrip checkCount={done?.result?.checkCount} />
        </div>

        {state.status === 'idle' ? (
          <div className="mt-6">
            <h3 className="font-bold text-[var(--audit-text)]">What you get</h3>
            <ul className="mt-2 space-y-1.5 text-sm text-[var(--audit-muted)]">
              <li>A verdict in plain words, not just a score.</li>
              <li>Fixes ranked by impact, with estimated minutes.</li>
              <li>Every finding shown — passed, flagged, and not checked.</li>
            </ul>
            <p className="mt-4 text-xs leading-relaxed text-[var(--audit-muted)]">
              Method: the page is fetched live and its server-rendered HTML is
              checked. Lab data and estimates are labelled as such.
              &ldquo;Not checked&rdquo; is shown when a check could not run:
              a whole category that could not be measured is excluded from
              the overall score, and a not-checked finding inside a
              measured category deducts nothing — never scored as zero.
            </p>
          </div>
        ) : null}

        {state.status === 'running' ? (
          <div className="mt-6">
            <RunningNote startedAt={state.startedAt} />
          </div>
        ) : null}

        {state.status === 'error' ? (
          <div
            className="mt-6 rounded-[var(--audit-radius)] border border-red-500/30 bg-red-500/5 p-4"
            role="alert"
          >
            <p className="font-semibold text-[var(--audit-text)]">
              The audit did not finish.
            </p>
            <p className="mt-1 text-sm text-[var(--audit-muted)]">
              {state.error.message}
            </p>
          </div>
        ) : null}

        {done && !done.result && done.rival ? (
          <div className="audit-rise mt-8 space-y-8">
            <p
              className="rounded-[var(--audit-radius)] border border-amber-500/40 bg-amber-500/10 p-4 text-sm text-amber-800 dark:text-amber-200"
              role="note"
            >
              Your site could not be audited this run: {done.mainError} The
              rival result is below so the run is not wasted — fix the
              address and run yours again to compare.
            </p>
            <VerdictPanel result={done.rival} showDiscuss={false} />
            <CategoryBars categories={done.rival.categories} />
            <FixList findings={done.rival.findings} showPassed />
          </div>
        ) : null}

        {done?.result ? (
          <div className="audit-rise mt-8 space-y-8">
            {done.rivalError && !compact ? (
              <p
                className="rounded-[var(--audit-radius)] border border-amber-500/40 bg-amber-500/10 p-4 text-sm text-amber-800 dark:text-amber-200"
                role="note"
              >
                Your result is below. The rival site could not be audited this
                run: {done.rivalError}
              </p>
            ) : null}
            {done.rival && !compact ? (
              <CompareView result={done.result} rival={done.rival} />
            ) : (
              <>
                <VerdictPanel
                  result={done.result}
                  discussTarget={embed ? '_top' : undefined}
                />
                <CategoryBars categories={done.result.categories} />
              </>
            )}

            <FixList
              findings={done.result.findings}
              limit={compact ? 5 : undefined}
              showPassed={!compact}
            />

            {compact ? (
              <button
                type="button"
                onClick={() => void openFullReport()}
                disabled={openingFull}
                className="audit-btn-outline"
              >
                {openingFull
                  ? 'Opening full report…'
                  : 'See the full report on the audit page'}
              </button>
            ) : (
              <>
                <div className="grid gap-6 border-t border-[var(--audit-border)] pt-6 @md:grid-cols-2">
                  <EmailCapture
                    key={`email:${done.result.checkedAt}:${done.result.url}`}
                    result={done.result}
                    resultId={done.resultId}
                  />
                  <ShareActions
                    key={`share:${done.result.checkedAt}:${done.result.url}`}
                    result={done.result}
                    resultId={done.resultId}
                  />
                </div>
                <p className="border-t border-[var(--audit-border)] pt-6 text-sm leading-relaxed text-[var(--audit-muted)]">
                  {done.result.grade === 'A' ||
                  rankedFixes(done.result.findings).length === 0
                    ? 'No diagnostic is needed on this result. If a later change raises questions, '
                    : 'Want a second pair of eyes before you start? '}
                  Alfaz offers a 45-minute diagnostic call for $99, credited
                  in full toward the $1,500 n8n Revenue System or toward
                  audit fixes quoted in writing before work starts, if you
                  start within 60 days of the call. The fix list above is
                  complete either way. To ask about the call, request the
                  fix-plan email above, then reply to that email.
                </p>
                {done.result.methodology ? (
                  <p className="text-xs leading-relaxed text-[var(--audit-muted)]">
                    Method: {done.result.methodology}
                  </p>
                ) : null}
              </>
            )}
          </div>
        ) : null}
      </div>
    </div>
  );
}
