/**
 * lib/audit-share.ts — shareable audit results.
 *
 * v2 (current): results are stored server-side only. POST /api/audit
 * stores the run and returns a short random resultId (30-day TTL, no
 * PII); share/email routes reference that id and nothing else — a
 * client-supplied result object is never accepted, so nobody can mint a
 * stored result with invented scores. There is deliberately NO
 * encode-into-URL fallback: a full result encodes to ~26k characters,
 * which proxies reject (431) and which would be forgeable anyway. When
 * Redis is down, sharing returns an honest "temporarily unavailable"
 * error and the compact variant carries the result in sessionStorage.
 *
 * v1 (legacy): base64 payload in the URL from the old six-check tool —
 * decode retained so old /audit/results/<hash> links keep working. The
 * results page labels these as the earlier version of the tool.
 *
 * Stored payloads are deep-validated and rebuilt field-by-field on read:
 * Redis contents are never trusted blindly.
 */
import {
  CATEGORY_ORDER,
  type AuditResult,
  type CategoryId,
  type CategoryResult,
  type Finding,
  type Severity,
} from './audit/types';

/** Stored-result retention: new runs expire after this many days. Results
 * stored before a retention change keep the TTL set at write time. */
export const SHARE_TTL_DAYS = 30;
export const SHARE_TTL_SECONDS = SHARE_TTL_DAYS * 24 * 60 * 60;

/** Stored ids are 9 random bytes, base64url — exactly 12 chars. */
export const RESULT_ID_PATTERN = /^[A-Za-z0-9_-]{12}$/;

export function isResultId(value: unknown): value is string {
  return typeof value === 'string' && RESULT_ID_PATTERN.test(value);
}

// ─── v1 legacy payload ─────────────────────────────────────────────────────
export interface ShareableCheck {
  n: string;
  s: number;
  st: string;
  sm: string;
}

export interface ShareableResult {
  u: string;
  o: number;
  g: string;
  c: ShareableCheck[];
  t: number;
}

function fromBase64Url(hash: string): string | null {
  try {
    let base64 = hash.replace(/-/g, '+').replace(/_/g, '/');
    while (base64.length % 4) base64 += '=';
    return typeof window !== 'undefined'
      ? decodeURIComponent(escape(atob(base64)))
      : Buffer.from(base64, 'base64').toString('utf8');
  } catch {
    return null;
  }
}

/** v1 decode (legacy results page). Deep-validated; null for anything else. */
export function decodeAuditResult(hash: string): ShareableResult | null {
  if (!hash || hash.length > 8192) return null;
  const json = fromBase64Url(hash);
  if (!json) return null;
  try {
    const parsed = JSON.parse(json) as Partial<ShareableResult> & { v?: number };
    if (parsed.v === 2) return null;
    if (
      typeof parsed.u !== 'string' ||
      parsed.u.length > 2048 ||
      !/^https?:\/\//i.test(parsed.u) ||
      typeof parsed.o !== 'number' ||
      !Number.isFinite(parsed.o) ||
      parsed.o < 0 ||
      parsed.o > 100 ||
      typeof parsed.g !== 'string' ||
      !/^[A-F]$/.test(parsed.g) ||
      typeof parsed.t !== 'number' ||
      !Number.isFinite(parsed.t) ||
      // Timestamp must be a plausible ms epoch: an out-of-range value
      // (e.g. 1e20) made new Date(t).toISOString() throw on the
      // results page. Reject anything before 2000 or in the future.
      parsed.t < Date.UTC(2000, 0, 1) ||
      parsed.t > Date.now() + 24 * 60 * 60 * 1000 ||
      !Array.isArray(parsed.c) ||
      parsed.c.length > 12
    ) {
      return null;
    }
    const checks: ShareableCheck[] = [];
    for (const check of parsed.c) {
      if (
        !check ||
        typeof check.n !== 'string' ||
        typeof check.s !== 'number' ||
        !Number.isFinite(check.s) ||
        check.s < 0 ||
        check.s > 100 ||
        typeof check.st !== 'string' ||
        typeof check.sm !== 'string'
      ) {
        return null;
      }
      checks.push({
        n: check.n.slice(0, 120),
        s: check.s,
        st: check.st.slice(0, 16),
        sm: check.sm.slice(0, 500),
      });
    }
    return { u: parsed.u, o: parsed.o, g: parsed.g, c: checks, t: parsed.t };
  } catch {
    return null;
  }
}

// ─── Deep validation of v2 results ─────────────────────────────────────────
const SEVERITIES: Severity[] = ['critical', 'warning', 'tip', 'pass', 'not-checked'];
const CATEGORY_STATUSES = ['pass', 'warn', 'fail', 'not-checked'] as const;
const IMPACTS = ['high', 'med', 'low'] as const;
const PERF_SOURCES = ['pagespeed', 'server-response', 'not-measured'] as const;

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

function finiteIn(value: unknown, min: number, max: number): value is number {
  return typeof value === 'number' && Number.isFinite(value) && value >= min && value <= max;
}

function cleanString(value: unknown, max: number): string | null {
  return typeof value === 'string' ? value.slice(0, max) : null;
}

function cleanUrl(value: unknown): string | null {
  if (typeof value !== 'string' || value.length > 2048) return null;
  try {
    const url = new URL(value);
    return url.protocol === 'http:' || url.protocol === 'https:' ? value : null;
  } catch {
    return null;
  }
}

function validateFinding(value: unknown): Finding | null {
  if (!isRecord(value)) return null;
  const id = cleanString(value.id, 80);
  const title = cleanString(value.title, 300);
  if (!id || !title) return null;
  if (!CATEGORY_ORDER.includes(value.category as CategoryId)) return null;
  if (!SEVERITIES.includes(value.severity as Severity)) return null;
  if (!finiteIn(value.deduction, 0, 100)) return null;
  const finding: Finding = {
    id,
    category: value.category as CategoryId,
    severity: value.severity as Severity,
    title,
    deduction: value.deduction,
  };
  if (value.evidence !== undefined) {
    const evidence = cleanString(value.evidence, 1000);
    if (evidence === null) return null;
    finding.evidence = evidence;
  }
  if (value.fix !== undefined) {
    if (!isRecord(value.fix)) return null;
    const text = cleanString(value.fix.text, 1000);
    if (!text || !IMPACTS.includes(value.fix.impact as (typeof IMPACTS)[number])) return null;
    if (!finiteIn(value.fix.effortMinutes, 0, 100_000)) return null;
    finding.fix = {
      text,
      impact: value.fix.impact as (typeof IMPACTS)[number],
      effortMinutes: value.fix.effortMinutes,
    };
  }
  return finding;
}

function validateCategory(value: unknown): CategoryResult | null {
  if (!isRecord(value)) return null;
  if (!CATEGORY_ORDER.includes(value.id as CategoryId)) return null;
  const label = cleanString(value.label, 80);
  const summary = cleanString(value.summary, 500);
  if (!label || summary === null) return null;
  if (!finiteIn(value.weight, 0, 100)) return null;
  if (!(value.score === null || finiteIn(value.score, 0, 100))) return null;
  if (!CATEGORY_STATUSES.includes(value.status as (typeof CATEGORY_STATUSES)[number])) {
    return null;
  }
  if (!Array.isArray(value.findings) || value.findings.length > 100) return null;
  const findings: Finding[] = [];
  for (const raw of value.findings) {
    const finding = validateFinding(raw);
    if (!finding) return null;
    findings.push(finding);
  }
  const category: CategoryResult = {
    id: value.id as CategoryId,
    label,
    weight: value.weight,
    score: value.score as number | null,
    status: value.status as CategoryResult['status'],
    summary,
    findings,
  };
  if (value.descriptor !== undefined) {
    const descriptor = cleanString(value.descriptor, 300);
    if (descriptor === null) return null;
    category.descriptor = descriptor;
  }
  return category;
}

/**
 * Deep-validate an unknown payload into an AuditResult, rebuilding it
 * field-by-field (whitelist). Returns null on any shape violation.
 * Used on every stored-result read, and before storing.
 */
export function validateAuditResult(value: unknown): AuditResult | null {
  if (!isRecord(value) || value.version !== 2) return null;
  const url = cleanUrl(value.url);
  const finalUrl = cleanUrl(value.finalUrl);
  const verdict = cleanString(value.verdict, 2000);
  const methodology = cleanString(value.methodology, 1000);
  if (!url || !finalUrl || verdict === null || methodology === null) return null;
  if (typeof value.checkedAt !== 'string' || Number.isNaN(Date.parse(value.checkedAt))) {
    return null;
  }
  if (!finiteIn(value.score, 0, 100)) return null;
  if (typeof value.grade !== 'string' || !/^[A-F]$/.test(value.grade)) return null;
  if (!PERF_SOURCES.includes(value.performanceSource as (typeof PERF_SOURCES)[number])) {
    return null;
  }
  for (const count of [value.passedCount, value.flaggedCount, value.checkCount]) {
    if (!finiteIn(count, 0, 1000)) return null;
  }
  if (!Array.isArray(value.categories) || value.categories.length > CATEGORY_ORDER.length) {
    return null;
  }
  const categories: CategoryResult[] = [];
  const seen = new Set<CategoryId>();
  for (const raw of value.categories) {
    const category = validateCategory(raw);
    if (!category || seen.has(category.id)) return null;
    seen.add(category.id);
    categories.push(category);
  }
  if (!Array.isArray(value.findings) || value.findings.length > 200) return null;
  const findings: Finding[] = [];
  for (const raw of value.findings) {
    const finding = validateFinding(raw);
    if (!finding) return null;
    findings.push(finding);
  }
  return {
    version: 2,
    url,
    finalUrl,
    checkedAt: value.checkedAt,
    score: value.score,
    grade: value.grade,
    verdict,
    categories,
    findings,
    passedCount: value.passedCount as number,
    flaggedCount: value.flaggedCount as number,
    checkCount: value.checkCount as number,
    methodology,
    performanceSource: value.performanceSource as AuditResult['performanceSource'],
  };
}

export function isAuditResult(value: unknown): value is AuditResult {
  return validateAuditResult(value) !== null;
}

/** Whitelist copy — nothing else (no email, no name) is ever stored. */
export function sanitizeAuditResult(result: AuditResult): AuditResult {
  const clean = validateAuditResult(result);
  if (!clean) throw new Error('Refusing to store a malformed audit result.');
  return clean;
}

function newResultId(): string {
  const bytes = new Uint8Array(9);
  globalThis.crypto.getRandomValues(bytes);
  return Buffer.from(bytes).toString('base64url');
}

/**
 * Store a server-produced result for sharing. Returns the id, or null
 * when Redis is unavailable — callers then report sharing as
 * temporarily unavailable (no encoded-URL fallback).
 */
export async function storeAuditResult(result: AuditResult): Promise<string | null> {
  // Dynamic import keeps the Redis client out of browser bundles.
  const { getAuditRedis, withRedisTimeout } = await import('./audit/redis');
  const redis = getAuditRedis();
  if (!redis) return null;
  const clean = validateAuditResult(result);
  if (!clean) {
    console.error('[Audit] Refusing to store a result that fails validation.');
    return null;
  }
  if (JSON.stringify(clean).length > 256 * 1024) {
    console.warn('[Audit] Result too large to store; sharing unavailable for this run.');
    return null;
  }
  try {
    const id = newResultId();
    // Bounded: a stalled Redis must not hang the post-run response.
    await withRedisTimeout(
      redis.set(`audit:result:${id}`, clean, { ex: SHARE_TTL_SECONDS }),
      3000,
      'Storing audit result',
    );
    return id;
  } catch (err) {
    console.error('[Audit] Storing result failed:', err);
    return null;
  }
}

export type StoredResultLookup =
  | { status: 'found'; result: AuditResult }
  | { status: 'missing' }
  | { status: 'unavailable' };

/**
 * Load a stored result by id, deep-validating the payload on read.
 * Distinguishes "expired/unknown" from "storage down" so routes can
 * answer honestly instead of conflating the two.
 */
export async function loadStoredAuditResult(id: string): Promise<StoredResultLookup> {
  if (!isResultId(id)) return { status: 'missing' };
  const { getAuditRedis, withRedisTimeout } = await import('./audit/redis');
  const redis = getAuditRedis();
  if (!redis) return { status: 'unavailable' };
  try {
    const stored = await withRedisTimeout(
      redis.get<unknown>(`audit:result:${id}`),
      3000,
      'Loading stored audit result',
    );
    if (stored === null || stored === undefined) return { status: 'missing' };
    const result = validateAuditResult(stored);
    if (!result) {
      console.error(`[Audit] Stored result ${id} failed deep validation; treating as missing.`);
      return { status: 'missing' };
    }
    return { status: 'found', result };
  } catch (err) {
    console.error('[Audit] Loading stored result failed:', err);
    return { status: 'unavailable' };
  }
}

export async function getStoredAuditResult(id: string): Promise<AuditResult | null> {
  const lookup = await loadStoredAuditResult(id);
  return lookup.status === 'found' ? lookup.result : null;
}
