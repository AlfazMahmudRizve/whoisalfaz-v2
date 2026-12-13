/**
 * lib/audit/scoring.ts — deduction rollup, renormalised overall score,
 * letter grade and the verdict sentence. Every number traces to a finding;
 * the verdict only states what was measured and names what was not.
 */
import { rankedFixes } from './ranked-fixes';
import {
  CATEGORY_META,
  type AuditResult,
  type CategoryId,
  type CategoryResult,
  type Finding,
} from './types';

export function gradeFor(score: number): string {
  if (score >= 90) return 'A';
  if (score >= 80) return 'B';
  if (score >= 70) return 'C';
  if (score >= 50) return 'D';
  return 'F';
}

export function buildCategory(
  id: CategoryId,
  findings: Finding[],
  opts: { summary?: string; notMeasured?: boolean } = {},
): CategoryResult {
  const meta = CATEGORY_META[id];
  if (opts.notMeasured) {
    return {
      id,
      label: meta.label,
      descriptor: meta.descriptor,
      weight: meta.weight,
      score: null,
      status: 'not-checked',
      summary: opts.summary ?? `${meta.label} was not measured this run.`,
      findings,
    };
  }
  const deductions = findings.reduce((sum, f) => sum + Math.max(0, f.deduction), 0);
  const score = Math.max(0, Math.min(100, Math.round(100 - deductions)));
  const status = score >= 80 ? 'pass' : score >= 50 ? 'warn' : 'fail';
  // Fix-list count for this category — same definition as the UI/email.
  const flagged = rankedFixes(findings).length;
  const summary =
    opts.summary ??
    (flagged === 0
      ? findings.some((f) => f.severity === 'warning' || f.severity === 'critical')
        ? `${meta.label}: no fixes listed here; see the notes in the findings.`
        : `${meta.label} checks passed.`
      : `${flagged} ${flagged === 1 ? 'thing' : 'things'} to fix in ${meta.label}.`);
  return {
    id,
    label: meta.label,
    descriptor: meta.descriptor,
    weight: meta.weight,
    score,
    status,
    summary,
    findings,
  };
}

export function overallScore(categories: CategoryResult[]): number {
  const measured = categories.filter((c) => c.score !== null);
  if (!measured.length) return 0;
  const weightSum = measured.reduce((s, c) => s + c.weight, 0);
  const weighted = measured.reduce((s, c) => s + (c.score as number) * c.weight, 0);
  return Math.round(weighted / weightSum);
}


export function buildVerdict(result: {
  score: number;
  grade: string;
  categories: CategoryResult[];
  findings: Finding[];
}): string {
  const measured = result.categories.filter((c) => c.score !== null);
  const notMeasured = result.categories.filter((c) => c.score === null);
  const sorted = [...measured].sort((a, b) => (b.score as number) - (a.score as number));
  const best = sorted[0];
  const worst = sorted[sorted.length - 1];
  const criticals = result.findings.filter((f) => f.severity === 'critical');
  const fixes = rankedFixes(result.findings);
  const totalMinutes = fixes.reduce((s, f) => s + (f.fix?.effortMinutes ?? 0), 0);

  const parts: string[] = [];
  parts.push(
    `Grade ${result.grade} at ${result.score}/100 across ${measured.length} measured ` +
      `${measured.length === 1 ? 'category' : 'categories'}.`,
  );
  if (best && worst && best.id !== worst.id) {
    parts.push(
      `Strongest: ${best.label} (${best.score}). Weakest: ${worst.label} (${worst.score}).`,
    );
  }
  if (criticals.length) {
    parts.push(
      `${criticals.length} critical ${criticals.length === 1 ? 'finding needs' : 'findings need'} ` +
        `attention first: ${criticals.slice(0, 2).map((f) => f.title).join('; ')}.`,
    );
  } else if (fixes.length) {
    parts.push(`No critical findings. Start with: ${fixes[0].title}.`);
  } else {
    parts.push('No fixes flagged in the checks that ran.');
  }
  if (fixes.length && totalMinutes > 0) {
    parts.push(
      `The ${fixes.length} listed ${fixes.length === 1 ? 'fix is' : 'fixes are'} ` +
        `about ${totalMinutes} minutes of work in total (estimate).`,
    );
  }
  if (notMeasured.length) {
    parts.push(
      `${notMeasured.map((c) => c.label).join(', ')} was not measured this run, ` +
        `so the score excludes ${notMeasured.length === 1 ? 'it' : 'them'}.`,
    );
  }
  return parts.join(' ');
}

export function countFindings(findings: Finding[]): {
  passedCount: number;
  flaggedCount: number;
  checkCount: number;
} {
  return {
    passedCount: findings.filter((f) => f.severity === 'pass').length,
    // Flagged = on the ranked fix list (flagged WITH a fix), so the
    // verdict panel, fix list and email counts always agree.
    flaggedCount: rankedFixes(findings).length,
    checkCount: findings.length,
  };
}

export { rankedFixes };
export type { AuditResult };
