'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { trackAudit } from './track';
import type {
  AuditApiResponse,
  AuditErrorKind,
  AuditResult,
} from './types';

export interface AuditRunError {
  kind: AuditErrorKind;
  message: string;
  retryAfterSeconds?: number;
}

export type AuditRunState =
  | { status: 'idle' }
  | { status: 'running'; startedAt: number }
  | {
      status: 'done';
      /** Absent when only the rival run succeeded (mainError explains). */
      result?: AuditResult;
      rival?: AuditResult;
      rivalError?: string;
      mainError?: string;
      resultId?: string;
    }
  | { status: 'error'; error: AuditRunError };

const TIMEOUT_MS = 45_000;

const KIND_MESSAGES: Record<AuditErrorKind, string> = {
  timeout:
    'The audit timed out after 45 seconds. The site may be slow to respond — try again, or check the address.',
  'rate-limit':
    'Too many audits from this connection in a short window. Wait a bit, then run it again.',
  unreachable:
    'We could not reach that site. Check the address is public and online, then try again.',
  server:
    'Something failed on our side while running the audit. Try again in a minute.',
  'invalid-url':
    'That does not look like a public website address. Try something like your-site.com.',
};

function toKind(raw: unknown, httpStatus: number): AuditErrorKind {
  if (
    raw === 'timeout' ||
    raw === 'rate-limit' ||
    raw === 'unreachable' ||
    raw === 'server' ||
    raw === 'invalid-url'
  ) {
    return raw;
  }
  if (httpStatus === 429) return 'rate-limit';
  if (httpStatus === 400 || httpStatus === 422) return 'invalid-url';
  if (httpStatus === 502 || httpStatus === 503 || httpStatus === 504) {
    return 'unreachable';
  }
  return 'server';
}

/** Normalise user input; returns null when it cannot be a public URL. */
export function normaliseUrl(input: string): string | null {
  const trimmed = input.trim();
  if (!trimmed || /\s/.test(trimmed)) return null;
  const withScheme = /^https?:\/\//i.test(trimmed)
    ? trimmed
    : `https://${trimmed}`;
  try {
    const url = new URL(withScheme);
    if (url.protocol !== 'http:' && url.protocol !== 'https:') return null;
    if (!url.hostname.includes('.') && url.hostname !== 'localhost') {
      return null;
    }
    return url.toString();
  } catch {
    return null;
  }
}

async function safeJson(response: Response): Promise<unknown> {
  const text = await response.text();
  if (!text) return null;
  try {
    return JSON.parse(text) as unknown;
  } catch {
    return null;
  }
}

function isAuditResult(value: unknown): value is AuditResult {
  if (!value || typeof value !== 'object') return false;
  const v = value as Record<string, unknown>;
  return (
    v.version === 2 &&
    typeof v.score === 'number' &&
    typeof v.grade === 'string' &&
    Array.isArray(v.categories) &&
    Array.isArray(v.findings)
  );
}

export function useAuditRun() {
  const [state, setState] = useState<AuditRunState>({ status: 'idle' });
  const controllerRef = useRef<AbortController | null>(null);

  useEffect(() => () => controllerRef.current?.abort(), []);

  const setStoredResult = useCallback(
    (result: AuditResult, resultId?: string, rival?: AuditResult) => {
      setState({ status: 'done', result, rival, resultId });
    },
    [],
  );

  const run = useCallback(async (rawUrl: string, rawRivalUrl?: string) => {
    const url = normaliseUrl(rawUrl);
    if (!url) {
      setState({
        status: 'error',
        error: { kind: 'invalid-url', message: KIND_MESSAGES['invalid-url'] },
      });
      return;
    }
    let rivalUrl: string | undefined;
    if (rawRivalUrl && rawRivalUrl.trim()) {
      const normalisedRival = normaliseUrl(rawRivalUrl);
      if (!normalisedRival) {
        setState({
          status: 'error',
          error: {
            kind: 'invalid-url',
            message:
              'The rival address does not look like a public website. Try something like rival-site.com.',
          },
        });
        return;
      }
      rivalUrl = normalisedRival;
    }

    controllerRef.current?.abort();
    const controller = new AbortController();
    controllerRef.current = controller;
    let timedOut = false;
    const timer = window.setTimeout(() => {
      timedOut = true;
      controller.abort();
    }, TIMEOUT_MS);

    setState({ status: 'running', startedAt: Date.now() });
    trackAudit('audit_started', { compare: Boolean(rivalUrl) });

    try {
      const response = await fetch('/api/audit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(rivalUrl ? { url, rivalUrl } : { url }),
        signal: controller.signal,
      });
      const payload = (await safeJson(response)) as
        | (Partial<AuditApiResponse> & {
            rivalError?: { kind?: unknown; message?: unknown };
            error?: { kind?: unknown; message?: unknown; retryAfterSeconds?: unknown };
          })
        | null;

      if (!response.ok || payload?.error) {
        const kind = toKind(payload?.error?.kind, response.status);
        const retryAfterSeconds =
          typeof payload?.error?.retryAfterSeconds === 'number'
            ? payload.error.retryAfterSeconds
            : undefined;
        const serverMessage =
          typeof payload?.error?.message === 'string' &&
          payload.error.message.trim()
            ? payload.error.message
            : null;
        const message =
          kind === 'rate-limit' && retryAfterSeconds
            ? `${KIND_MESSAGES[kind]} Try again in about ${retryAfterSeconds} seconds.`
            : (serverMessage ?? KIND_MESSAGES[kind]);
        trackAudit('audit_failed', { kind });
        setState({ status: 'error', error: { kind, message, retryAfterSeconds } });
        return;
      }

      // Main failed, rival succeeded: show the rival with the error
      // note instead of discarding the completed run.
      if (payload && !isAuditResult(payload.result) && isAuditResult(payload.rival)) {
        trackAudit('audit_completed', {
          score: payload.rival.score,
          grade: payload.rival.grade,
          compare: true,
        });
        setState({
          status: 'done',
          rival: payload.rival,
          mainError:
            payload.mainError && typeof payload.mainError.message === 'string'
              ? payload.mainError.message
              : 'Your site could not be audited this run.',
        });
        return;
      }

      if (!payload || !isAuditResult(payload.result)) {
        trackAudit('audit_failed', { kind: 'server' });
        setState({
          status: 'error',
          error: { kind: 'server', message: KIND_MESSAGES.server },
        });
        return;
      }

      trackAudit('audit_completed', {
        score: payload.result.score,
        grade: payload.result.grade,
        compare: Boolean(payload.rival),
      });
      setState({
        status: 'done',
        result: payload.result,
        rival: isAuditResult(payload.rival) ? payload.rival : undefined,
        rivalError:
          !isAuditResult(payload.rival) &&
          payload.rivalError &&
          typeof payload.rivalError.message === 'string'
            ? payload.rivalError.message
            : undefined,
        resultId:
          typeof payload.resultId === 'string' ? payload.resultId : undefined,
      });
    } catch (err) {
      if (timedOut) {
        trackAudit('audit_failed', { kind: 'timeout' });
        setState({
          status: 'error',
          error: { kind: 'timeout', message: KIND_MESSAGES.timeout },
        });
        return;
      }
      if (err instanceof DOMException && err.name === 'AbortError') {
        // Superseded by a newer run or unmounted — stay silent.
        return;
      }
      trackAudit('audit_failed', { kind: 'unreachable' });
      setState({
        status: 'error',
        error: { kind: 'unreachable', message: KIND_MESSAGES.unreachable },
      });
    } finally {
      window.clearTimeout(timer);
    }
  }, []);

  return { state, run, setStoredResult };
}
