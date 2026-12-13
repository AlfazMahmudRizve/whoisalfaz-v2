/**
 * lib/audit/ranked-fixes.ts — THE ranked fix list, one definition for
 * server and browser (verdict, fix-list UI, email). Pure, no imports
 * beyond types, so client components can use it directly.
 *
 * A finding belongs on the fix list only when it is flagged
 * (critical/warning/tip) AND carries a fix. Mention-only findings
 * (deduction 0, no fix — e.g. a problem scored under another category)
 * and evidence-only metric findings never appear here, so every count
 * derived from this list agrees across surfaces.
 */
import type { Finding, Severity } from './types';

const IMPACT_RANK = { high: 0, med: 1, low: 2 } as const;
const SEVERITY_RANK: Record<Severity, number> = {
  critical: 0,
  warning: 1,
  tip: 2,
  'not-checked': 3,
  pass: 4,
};

/** Mention-only flagged findings: warning/critical (or tip) with no fix. */
export function mentionOnlyFindings(findings: Finding[]): Finding[] {
  return findings.filter(
    (f) =>
      !f.fix &&
      (f.severity === 'critical' || f.severity === 'warning' || f.severity === 'tip'),
  );
}

export function isFlaggedWithFix(f: Finding): boolean {
  return (
    Boolean(f.fix) &&
    (f.severity === 'critical' || f.severity === 'warning' || f.severity === 'tip')
  );
}

/** Flagged-with-fix findings: impact first, then shortest effort, then severity, then deduction. */
export function rankedFixes(findings: Finding[]): Finding[] {
  return findings
    .filter(isFlaggedWithFix)
    .slice()
    .sort((a, b) => {
      const byImpact = IMPACT_RANK[a.fix!.impact] - IMPACT_RANK[b.fix!.impact];
      if (byImpact !== 0) return byImpact;
      const byEffort = a.fix!.effortMinutes - b.fix!.effortMinutes;
      if (byEffort !== 0) return byEffort;
      const bySeverity = SEVERITY_RANK[a.severity] - SEVERITY_RANK[b.severity];
      if (bySeverity !== 0) return bySeverity;
      return b.deduction - a.deduction;
    });
}
