import type { AuditResult } from './types';

/**
 * Stored-result plumbing.
 *
 * Results are stored server-side by POST /api/audit, which returns a
 * resultId. Sharing references that id only — the client never uploads
 * a result object, and there is no encoded-URL fallback. When the run
 * could not store (Redis down, no resultId), the compact variant
 * carries the result to the full page via sessionStorage only, and
 * share/email report themselves temporarily unavailable.
 */

const STORAGE_PREFIX = 'whoisalfaz:audit-result:';
const CARRY_KEY = 'whoisalfaz:audit-carry';

export function rememberResult(result: AuditResult, id?: string): void {
  try {
    const payload = JSON.stringify(result);
    window.sessionStorage.setItem(`${STORAGE_PREFIX}latest`, payload);
    if (id) window.sessionStorage.setItem(`${STORAGE_PREFIX}${id}`, payload);
  } catch {
    // Storage can be unavailable (private mode, quota) — never block the tool.
  }
}

/**
 * Recall a result from sessionStorage. With an id, ONLY that id's entry
 * counts — a mismatch must never silently return the latest result.
 * Without an id, returns the latest (compact carry / badge).
 */
export function recallResult(id?: string): AuditResult | null {
  try {
    const raw = id
      ? window.sessionStorage.getItem(`${STORAGE_PREFIX}${id}`)
      : window.sessionStorage.getItem(`${STORAGE_PREFIX}latest`);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as AuditResult;
    return parsed && parsed.version === 2 ? parsed : null;
  } catch {
    return null;
  }
}

/** Compact → full carry when there is no stored id: flag + latest entry. */
export function markCarry(): void {
  try {
    window.sessionStorage.setItem(CARRY_KEY, '1');
  } catch {
    // ignore — the full page then simply starts fresh
  }
}

/** Consume the carry flag once, so later /audit/ visits start fresh. */
export function consumeCarry(): boolean {
  try {
    const carried = window.sessionStorage.getItem(CARRY_KEY) === '1';
    if (carried) window.sessionStorage.removeItem(CARRY_KEY);
    return carried;
  } catch {
    return false;
  }
}

export interface ShareTarget {
  id: string;
  url: string;
}

/**
 * Confirm the stored result is shareable and return its link. Without a
 * resultId there is nothing to share (storage was down during the run)
 * — returns null so the UI can say so honestly.
 */
export async function requestShare(
  result: AuditResult,
  knownId?: string,
): Promise<ShareTarget | null> {
  if (!knownId) return null;
  try {
    const response = await fetch('/api/audit/share', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ resultId: knownId }),
    });
    if (!response.ok) return null;
    const payload = (await response.json().catch(() => null)) as {
      id?: unknown;
      url?: unknown;
    } | null;
    if (!payload || typeof payload.id !== 'string') return null;
    rememberResult(result, payload.id);
    const url =
      typeof payload.url === 'string' && payload.url
        ? new URL(payload.url, window.location.origin).toString()
        : `${window.location.origin}/audit/results/${payload.id}/`;
    return { id: payload.id, url };
  } catch {
    return null;
  }
}

export async function fetchStoredResult(
  id: string,
): Promise<AuditResult | null> {
  const local = recallResult(id);
  if (local) return local;
  try {
    const response = await fetch(`/api/audit/result/${encodeURIComponent(id)}`, {
      headers: { Accept: 'application/json' },
    });
    if (!response.ok) return null;
    const payload = (await response.json().catch(() => null)) as {
      result?: AuditResult;
    } | null;
    const result = payload?.result;
    return result && result.version === 2 ? result : null;
  } catch {
    return null;
  }
}

let snapshotRaw: string | null = null;
let snapshotValue: AuditResult | null = null;

/** Stable snapshot of the latest stored result, for useSyncExternalStore. */
export function recallLatestSnapshot(): AuditResult | null {
  try {
    const raw = window.sessionStorage.getItem(`${STORAGE_PREFIX}latest`);
    if (raw !== snapshotRaw) {
      snapshotRaw = raw;
      snapshotValue = raw ? recallResult() : null;
    }
    return snapshotValue;
  } catch {
    return null;
  }
}
