'use client';

import Link from 'next/link';
import {
  BAND_TEXT_CLASS,
  formatCheckedDate,
  hostOf,
  mentionOnlyFindings,
  performanceSourceLabel,
  rankedFixes,
  scoreBand,
} from './presentation';
import { trackAudit } from './track';
import type { AuditResult } from './types';

interface VerdictPanelProps {
  result: AuditResult;
  showDiscuss?: boolean;
  /** Link target for Discuss — '_top' inside the fasttools.me embed. */
  discussTarget?: '_top' | undefined;
  /** v1 shared results have no performance source to label. */
  showPerformanceSource?: boolean;
}

export default function VerdictPanel({
  result,
  showDiscuss = true,
  discussTarget,
  showPerformanceSource = true,
}: VerdictPanelProps) {
  const band = scoreBand(result.score);
  // Honest partition of every finding: passed + with-fixes + also-noted
  // + not-checked = checkCount. Legacy v1 results carry counts but no
  // findings, so they keep the simpler passed-of-total wording.
  const hasFindings = result.findings.length > 0;
  const passed = hasFindings
    ? result.findings.filter((f) => f.severity === 'pass').length
    : result.passedCount;
  const withFixes = hasFindings ? rankedFixes(result.findings).length : 0;
  const alsoNoted = hasFindings ? mentionOnlyFindings(result.findings).length : 0;
  const notChecked = hasFindings
    ? result.findings.filter((f) => f.severity === 'not-checked').length
    : 0;
  const partition = hasFindings
    ? [
        `${passed} passed`,
        `${withFixes} with fixes`,
        ...(alsoNoted > 0 ? [`${alsoNoted} also noted`] : []),
        ...(notChecked > 0 ? [`${notChecked} not checked`] : []),
      ].join(' · ')
    : `${passed} passed`;
  return (
    <div className="flex flex-col gap-5 @md:flex-row @md:items-start @md:justify-between">
      <div className="min-w-0">
        <p className="text-sm text-[var(--audit-muted)]">
          {hostOf(result.finalUrl || result.url)} · checked{' '}
          {formatCheckedDate(result.checkedAt)}
        </p>
        <p
          className={`mt-1 text-5xl font-black tracking-tight @md:text-6xl ${BAND_TEXT_CLASS[band]}`}
          aria-label={`Grade ${result.grade}, ${result.score} out of 100`}
        >
          {result.grade} · {result.score}
          <span className="text-2xl font-bold text-[var(--audit-muted)] @md:text-3xl">
            /100
          </span>
        </p>
        <p className="mt-3 max-w-xl text-lg font-semibold leading-snug text-[var(--audit-text)] @md:text-xl">
          {result.verdict}
        </p>
        <p className="mt-3 text-sm text-[var(--audit-muted)]">
          {result.checkCount} checks: {partition}
        </p>
        {showPerformanceSource ? (
          <p className="mt-1 text-sm text-[var(--audit-muted)]">
            {performanceSourceLabel(result.performanceSource)}
          </p>
        ) : null}
      </div>
      {showDiscuss ? (
        <Link
          href="/contact/"
          prefetch={false}
          target={discussTarget}
          onClick={() =>
            trackAudit('audit_discuss_clicked', { score: result.score })
          }
          className="audit-btn-dark shrink-0 self-start"
        >
          Discuss results
        </Link>
      ) : null}
    </div>
  );
}
