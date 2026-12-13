import type { CategoryId, Finding, Severity } from '../types';

type Fix = NonNullable<Finding['fix']>;

/** Small builder so check modules stay readable. */
export function finding(
  category: CategoryId,
  id: string,
  severity: Severity,
  title: string,
  deduction: number,
  evidence?: string,
  fix?: Fix,
): Finding {
  return {
    id,
    category,
    severity,
    title,
    deduction: severity === 'pass' || severity === 'not-checked' ? 0 : deduction,
    ...(evidence ? { evidence } : {}),
    ...(fix && severity !== 'pass' && severity !== 'not-checked' ? { fix } : {}),
  };
}

export function fix(text: string, impact: Fix['impact'], effortMinutes: number): Fix {
  return { text, impact, effortMinutes };
}

export function truncate(text: string, max = 140): string {
  const clean = text.replace(/\s+/g, ' ').trim();
  return clean.length > max ? `${clean.slice(0, max - 1)}…` : clean;
}

/**
 * Measured state of a side file (robots.txt / sitemap / llms.txt):
 * - 'present':     server answered 2xx/3xx-final — content still validated.
 * - 'absent':      404/410 — measured absence, scored as missing.
 * - 'not-checked': no response (status 0), 5xx, or a blocking status
 *   (401/403/429/other 4xx). Never scored as missing and never as present:
 *   the check simply did not run.
 */
export type ResourceState = 'present' | 'absent' | 'not-checked';

export function resourceState(status: number): ResourceState {
  if (status > 0 && status < 400) return 'present';
  if (status === 404 || status === 410) return 'absent';
  return 'not-checked';
}

export function notCheckedEvidence(what: string, status: number): string {
  return status === 0
    ? `${what} could not be fetched this run (no response), so it was not checked — not scored as missing.`
    : `${what} returned HTTP ${status}, so it could not be checked this run — not scored as missing.`;
}

/**
 * SPA-fallback / soft-404 detection: a 200 whose body is an HTML page is
 * not a robots.txt, llms.txt or sitemap, whatever the status says.
 */
export function looksLikeHtml(body: string, contentType?: string): boolean {
  // An empty body is not an HTML page, whatever the content-type says:
  // an empty robots.txt is present-and-empty (allowed by default).
  if (body.trim() === '') return false;
  if (contentType && /text\/html/i.test(contentType)) return true;
  const head = body.slice(0, 512).trimStart().toLowerCase();
  return head.startsWith('<!doctype html') || head.startsWith('<html');
}
