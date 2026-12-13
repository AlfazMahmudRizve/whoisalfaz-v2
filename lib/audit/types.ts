/**
 * lib/audit/types.ts — frozen Phase 2 contract.
 * The frontend builds against these shapes. Do not deviate without
 * coordinating a contract change.
 */

export type CategoryId =
  | 'performance'
  | 'seo'
  | 'ai-readiness'
  | 'crawlability'
  | 'security';

export type Severity = 'critical' | 'warning' | 'tip' | 'pass' | 'not-checked';

export interface Finding {
  id: string;
  category: CategoryId;
  severity: Severity;
  title: string;
  evidence?: string;
  /** Points deducted from the category score (0 for pass / not-checked). */
  deduction: number;
  fix?: {
    text: string;
    impact: 'high' | 'med' | 'low';
    /** Estimate, labelled "about N minutes" wherever shown. */
    effortMinutes: number;
  };
}

export interface CategoryResult {
  id: CategoryId;
  label: string;
  descriptor?: string;
  /** Published weight out of 100 (30/25/20/15/10). */
  weight: number;
  /** null when the category was not measured this run. */
  score: number | null;
  status: 'pass' | 'warn' | 'fail' | 'not-checked';
  summary: string;
  findings: Finding[];
}

export interface AuditResult {
  version: 2;
  url: string;
  finalUrl: string;
  checkedAt: string;
  score: number;
  grade: string;
  verdict: string;
  categories: CategoryResult[];
  /** Flat list, category order (performance, seo, ai-readiness, crawlability, security). */
  findings: Finding[];
  passedCount: number;
  flaggedCount: number;
  /** Real count of findings evaluated this run. */
  checkCount: number;
  methodology: string;
  performanceSource: 'pagespeed' | 'server-response' | 'not-measured';
}

export type AuditErrorKind = 'invalid-url' | 'rate-limit' | 'unreachable' | 'server';

export interface AuditErrorBody {
  error: {
    kind: AuditErrorKind;
    message: string;
    retryAfterSeconds?: number;
  };
}

export const CATEGORY_ORDER: CategoryId[] = [
  'performance',
  'seo',
  'ai-readiness',
  'crawlability',
  'security',
];

export const CATEGORY_META: Record<
  CategoryId,
  { label: string; descriptor: string; weight: number }
> = {
  performance: {
    label: 'Performance',
    descriptor: 'How fast the page loads on a phone (lab data).',
    weight: 30,
  },
  seo: {
    label: 'SEO Basics',
    descriptor: 'Titles, headings, images and links search engines read first.',
    weight: 25,
  },
  'ai-readiness': {
    label: 'AI Readiness',
    descriptor: 'Can AI crawlers reach and read your site?',
    weight: 20,
  },
  crawlability: {
    label: 'Crawlability',
    descriptor: 'Robots, sitemap, redirects and DNS — can crawlers get in?',
    weight: 15,
  },
  security: {
    label: 'Security',
    descriptor: 'HTTPS, certificate and security headers.',
    weight: 10,
  },
};

export const METHODOLOGY =
  'Checked server-rendered HTML from one page fetch, plus robots.txt, sitemap and llms.txt. ' +
  'Performance is Google PageSpeed lab data when available and is labelled when it is not. ' +
  'Impact and effort figures are estimates. Nothing here measures rankings, traffic or AI citations.';
