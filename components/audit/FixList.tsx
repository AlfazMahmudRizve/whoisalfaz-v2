'use client';

import { useState } from 'react';
import { Check, ChevronDown } from 'lucide-react';
import {
  IMPACT_CHIP_CLASS,
  IMPACT_LABEL,
  SEVERITY_CHIP_CLASS,
  SEVERITY_LABEL,
  mentionOnlyFindings,
  rankedFixes,
} from './presentation';
import type { Finding } from './types';

export function FixRow({ finding, rank }: { finding: Finding; rank: number }) {
  const [open, setOpen] = useState(false);
  const hasDetail = Boolean(finding.evidence || finding.fix?.text);
  return (
    <li className="border-b border-[var(--audit-border)] py-4 last:border-b-0">
      <div className="flex items-start gap-3">
        <span
          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[var(--audit-text)] text-sm font-bold text-[var(--audit-surface)]"
          aria-hidden
        >
          {rank}
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
            <h4 className="font-semibold text-[var(--audit-text)]">{finding.title}</h4>
            {finding.fix ? (
              <span
                className={`rounded-full border px-2 py-0.5 text-xs font-semibold ${IMPACT_CHIP_CLASS[finding.fix.impact]}`}
              >
                {IMPACT_LABEL[finding.fix.impact]}
              </span>
            ) : (
              <span
                className={`rounded-full border px-2 py-0.5 text-xs font-semibold ${SEVERITY_CHIP_CLASS[finding.severity]}`}
              >
                {SEVERITY_LABEL[finding.severity]}
              </span>
            )}
            {finding.fix ? (
              <span className="text-sm text-[var(--audit-muted)]">
                about {finding.fix.effortMinutes} min
              </span>
            ) : null}
          </div>
          {hasDetail ? (
            <>
              <button
                type="button"
                aria-expanded={open}
                onClick={() => setOpen((value) => !value)}
                className="mt-1 inline-flex items-center gap-1 text-sm font-medium text-[var(--audit-accent)] hover:underline"
              >
                Why it matters · How to fix
                <ChevronDown
                  size={14}
                  aria-hidden
                  className={`transition-transform duration-200 motion-reduce:transition-none ${open ? 'rotate-180' : ''}`}
                />
              </button>
              {open ? (
                <div className="audit-rise mt-2 space-y-2 text-sm leading-relaxed text-[var(--audit-muted)]">
                  {finding.evidence ? (
                    <p>
                      <span className="font-semibold text-[var(--audit-text)]">
                        What we found:{' '}
                      </span>
                      {finding.evidence}
                    </p>
                  ) : null}
                  {finding.fix?.text ? (
                    <p>
                      <span className="font-semibold text-[var(--audit-text)]">
                        How to fix:{' '}
                      </span>
                      {finding.fix.text}
                    </p>
                  ) : null}
                </div>
              ) : null}
            </>
          ) : null}
        </div>
      </div>
    </li>
  );
}

interface FixListProps {
  findings: Finding[];
  /** Cap the list (compact variant shows the top 5). */
  limit?: number;
  showPassed?: boolean;
}

export default function FixList({
  findings,
  limit,
  showPassed = false,
}: FixListProps) {
  const fixes = rankedFixes(findings);
  const shown = limit ? fixes.slice(0, limit) : fixes;
  const alsoNoted = mentionOnlyFindings(findings);
  const passed = findings.filter((f) => f.severity === 'pass');
  const notChecked = findings.filter((f) => f.severity === 'not-checked');

  if (fixes.length === 0) {
    return (
      <div>
        <h3 className="text-lg font-bold text-[var(--audit-text)]">Fix these first</h3>
        <p className="mt-2 text-sm text-[var(--audit-muted)]">
          {alsoNoted.length > 0
            ? 'No fixes are listed for the checks that ran — but see the notes below. Re-run after your next change to the site.'
            : 'Nothing flagged in the checks that ran. Re-run after your next change to the site.'}
        </p>
        <AlsoNotedList alsoNoted={alsoNoted} />
        {showPassed ? <PassedList passed={passed} notChecked={notChecked} /> : null}
      </div>
    );
  }

  return (
    <div>
      <h3 className="text-lg font-bold text-[var(--audit-text)]">
        {limit && fixes.length > limit
          ? `Top ${limit} of ${fixes.length} fixes`
          : 'Fix these first'}
      </h3>
      <ol>
        {shown.map((finding, index) => (
          <FixRow key={finding.id} finding={finding} rank={index + 1} />
        ))}
      </ol>
      <AlsoNotedList alsoNoted={alsoNoted} />
      {showPassed ? <PassedList passed={passed} notChecked={notChecked} /> : null}
    </div>
  );
}

/**
 * Mention-only flagged findings (warning/critical with no fix of their
 * own — scored under another category, or evidence counted in a score
 * above). Shown so every finding is visible, not silently dropped.
 */
function AlsoNotedList({ alsoNoted }: { alsoNoted: Finding[] }) {
  if (alsoNoted.length === 0) return null;
  return (
    <div className="mt-6">
      <h4 className="font-bold text-[var(--audit-text)]">
        Also noted ({alsoNoted.length})
      </h4>
      <p className="mt-1 text-sm text-[var(--audit-muted)]">
        Flagged, but with no separate fix here — each is scored under its
        home category or counted in a score above, so it is not deducted
        twice.
      </p>
      <ul>
        {alsoNoted.map((finding) => (
          <li
            key={finding.id}
            className="border-b border-[var(--audit-border)] py-3 last:border-b-0"
          >
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
              <span className="font-semibold text-[var(--audit-text)]">
                {finding.title}
              </span>
              <span
                className={`rounded-full border px-2 py-0.5 text-xs font-semibold ${SEVERITY_CHIP_CLASS[finding.severity]}`}
              >
                {SEVERITY_LABEL[finding.severity]}
              </span>
            </div>
            {finding.evidence ? (
              <p className="mt-1 text-sm leading-relaxed text-[var(--audit-muted)]">
                {finding.evidence}
              </p>
            ) : null}
          </li>
        ))}
      </ul>
    </div>
  );
}

function PassedList({
  passed,
  notChecked,
}: {
  passed: Finding[];
  notChecked: Finding[];
}) {
  if (passed.length === 0 && notChecked.length === 0) return null;
  return (
    <details className="mt-4">
      <summary className="cursor-pointer text-sm font-medium text-[var(--audit-accent)]">
        Passed checks ({passed.length})
        {notChecked.length > 0 ? ` · Not checked (${notChecked.length})` : ''}
      </summary>
      <ul className="mt-3 space-y-1.5 text-sm text-[var(--audit-muted)]">
        {passed.map((finding) => (
          <li key={finding.id} className="flex items-start gap-2">
            <Check size={15} className="mt-0.5 shrink-0 text-[var(--audit-good)]" aria-hidden />
            <span>
              {finding.title}
              {finding.evidence ? ` — ${finding.evidence}` : ''}
            </span>
          </li>
        ))}
        {notChecked.map((finding) => (
          <li key={finding.id} className="flex items-start gap-2">
            <span className="mt-0.5 shrink-0" aria-hidden>–</span>
            <span>
              {finding.title} — not checked this run
              {finding.evidence ? `. ${finding.evidence}` : ''}
            </span>
          </li>
        ))}
      </ul>
    </details>
  );
}
