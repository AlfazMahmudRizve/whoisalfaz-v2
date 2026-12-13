import {
  Bot,
  Gauge,
  Globe,
  Search,
  Shield,
  type LucideIcon,
} from 'lucide-react';
import type { AuditResult, CategoryId, Severity } from './types';

// One ranked-fix definition for verdict, UI and email (flagged WITH fix).
export { mentionOnlyFindings, rankedFixes } from '@/lib/audit/ranked-fixes';

/**
 * Single source for audit presentation: icons, colours, thresholds, labels.
 * Consumed by the tool, the shared results page and the badge section.
 * Coordinator note: the architecture map named `lib/audit/presentation.ts`,
 * but `lib/**` is backend-owned in this split, so it lives here instead.
 */

export const CATEGORY_ICONS: Record<CategoryId, LucideIcon> = {
  performance: Gauge,
  seo: Search,
  'ai-readiness': Bot,
  crawlability: Globe,
  security: Shield,
};

export const CATEGORY_DESCRIPTORS: Partial<Record<CategoryId, string>> = {
  'ai-readiness': 'Can AI crawlers reach and read your site?',
};

/** Published grade thresholds. A ≥ 90, B ≥ 80, C ≥ 70, D ≥ 50, F below. */
export const GRADE_THRESHOLDS = [
  { grade: 'A', min: 90 },
  { grade: 'B', min: 80 },
  { grade: 'C', min: 70 },
  { grade: 'D', min: 50 },
  { grade: 'F', min: 0 },
] as const;

export type ScoreBand = 'good' | 'warn' | 'bad' | 'not-checked';

/** One threshold set for every surface: ≥80 good, ≥50 warn, below bad. */
export function scoreBand(score: number | null | undefined): ScoreBand {
  if (score === null || score === undefined || Number.isNaN(score)) {
    return 'not-checked';
  }
  if (score >= 80) return 'good';
  if (score >= 50) return 'warn';
  return 'bad';
}

export const BAND_BAR_CLASS: Record<ScoreBand, string> = {
  good: 'bg-[var(--audit-good)]',
  warn: 'bg-[var(--audit-warn)]',
  bad: 'bg-[var(--audit-bad)]',
  'not-checked': 'bg-[var(--audit-track)]',
};

export const BAND_TEXT_CLASS: Record<ScoreBand, string> = {
  good: 'text-[var(--audit-good)]',
  warn: 'text-[var(--audit-warn)]',
  bad: 'text-[var(--audit-bad)]',
  'not-checked': 'text-[var(--audit-muted)]',
};

export const SEVERITY_LABEL: Record<Severity, string> = {
  critical: 'Critical',
  warning: 'Warning',
  tip: 'Tip',
  pass: 'Passed',
  'not-checked': 'Not checked',
};

export const SEVERITY_CHIP_CLASS: Record<Severity, string> = {
  critical:
    'bg-red-500/10 text-red-700 dark:text-red-300 border-red-500/30',
  warning:
    'bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-500/30',
  tip: 'bg-teal-500/10 text-teal-700 dark:text-teal-300 border-teal-500/30',
  pass: 'bg-teal-500/10 text-teal-700 dark:text-teal-300 border-teal-500/30',
  'not-checked':
    'bg-slate-500/10 text-slate-500 dark:text-slate-400 border-slate-500/30',
};

export const IMPACT_LABEL = {
  high: 'Impact high',
  med: 'Impact med',
  low: 'Impact low',
} as const;

export const IMPACT_CHIP_CLASS = {
  high: 'bg-red-500/10 text-red-700 dark:text-red-300 border-red-500/30',
  med: 'bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-500/30',
  low: 'bg-slate-500/10 text-slate-600 dark:text-slate-300 border-slate-500/30',
} as const;

/** Weight is published as points of 100; tolerate a 0–1 fraction too. */
export function weightLabel(weight: number): string | null {
  if (!weight || weight <= 0) return null;
  const points = weight <= 1 ? Math.round(weight * 100) : Math.round(weight);
  return `${points}% of score`;
}

export function formatCheckedDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export const STALE_AFTER_DAYS = 90;

export function isStale(checkedAt: string, now: number = Date.now()): boolean {
  const then = new Date(checkedAt).getTime();
  if (Number.isNaN(then)) return false;
  return now - then > STALE_AFTER_DAYS * 24 * 60 * 60 * 1000;
}

/**
 * Exact badge wording. No seal-style endorsement language, ever.
 * Example: "Site audit: 84/100 · Grade B / Checked 11 Dec 2026 ·
 * whoisalfaz.me / Technical checks only. Re-run for a current score."
 */
export function badgeLines(
  score: number,
  grade: string,
  checkedAt: string,
): [string, string, string] {
  return [
    `Site audit: ${score}/100 · Grade ${grade}`,
    `Checked ${formatCheckedDate(checkedAt)} · whoisalfaz.me`,
    'Technical checks only. Re-run for a current score.',
  ];
}

export function badgeSnippetHtml(
  score: number,
  grade: string,
  checkedAt: string,
  href: string,
): string {
  const [line1, line2, line3] = badgeLines(score, grade, checkedAt);
  return `<a href="${href}" target="_blank" rel="noopener noreferrer" style="display:inline-block;padding:10px 14px;border:1px solid #0d9488;border-radius:10px;font-family:sans-serif;text-decoration:none;color:inherit;line-height:1.45"><strong>${line1}</strong><br><span>${line2}</span><br><span>${line3}</span></a>`;
}

export function performanceSourceLabel(
  source: AuditResult['performanceSource'],
): string {
  switch (source) {
    case 'pagespeed':
      return 'Performance measured with Google PageSpeed (lab data).';
    case 'server-response':
      return 'Performance is a server response check only this run — not Core Web Vitals.';
    case 'not-measured':
      return 'Performance was not measured this run.';
  }
}

export function hostOf(url: string): string {
  try {
    return new URL(url).hostname;
  } catch {
    return url;
  }
}
