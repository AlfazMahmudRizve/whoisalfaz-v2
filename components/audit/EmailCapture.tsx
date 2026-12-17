'use client';

import { useState } from 'react';
import { Check } from 'lucide-react';
import { SHARE_TTL_DAYS } from '@/lib/audit-share';
import { trackAudit } from './track';
import type { AuditResult } from './types';

type EmailState = 'idle' | 'sending' | 'sent' | 'error';

/**
 * Email capture appears only after results. The promise, in every
 * state, is the same one the email keeps: "Get your grade, result
 * link and step-by-step fix plan by email".
 * POST /api/audit/email { email, resultId } — the result must already be
 * stored server-side; without a resultId the form is replaced with an
 * honest unavailable note. Copy discloses the list signup plainly:
 * requesting the email also adds the address to the whoisalfaz.me
 * list (Brevo), unsubscribe anytime.
 */
export default function EmailCapture({
  result,
  resultId,
}: {
  result: AuditResult;
  resultId?: string;
}) {
  const [email, setEmail] = useState('');
  const [state, setState] = useState<EmailState>('idle');
  const [errorMessage, setErrorMessage] = useState('');

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    const trimmed = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setState('error');
      setErrorMessage('That email address does not look complete.');
      return;
    }
    setState('sending');
    setErrorMessage('');
    try {
      const response = await fetch('/api/audit/email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: trimmed, resultId }),
      });
      if (!response.ok) {
        const payload = (await response.json().catch(() => null)) as {
          error?: { message?: unknown };
        } | null;
        throw new Error(
          typeof payload?.error?.message === 'string'
            ? payload.error.message
            : 'Your fix plan email could not be sent just now. Try again in a minute.',
        );
      }
      trackAudit('audit_email_requested', { score: result.score });
      setState('sent');
    } catch (err) {
      setState('error');
      setErrorMessage(
        err instanceof Error
          ? err.message
          : 'Your fix plan email could not be sent just now. Try again in a minute.',
      );
    }
  }

  if (!resultId) {
    return (
      <div>
        <p className="text-sm font-semibold text-[var(--audit-text)]">
          Get your grade, result link and step-by-step fix plan by email
        </p>
        <p className="mt-2 text-sm text-[var(--audit-muted)]" role="note">
          Email is temporarily unavailable for this run (result storage is
          down), so we cannot send your grade, result link and
          step-by-step fix plan just now. Your full result and fix list
          are above — re-run the audit later to get them by email.
        </p>
      </div>
    );
  }

  if (state === 'sent') {
    return (
      <p className="flex items-center gap-2 text-sm font-medium text-[var(--audit-text)]" role="status">
        <Check size={16} className="text-[var(--audit-good)]" aria-hidden />
        Requested for {email.trim()} — check your inbox for your grade,
        result link and step-by-step fix plan. The result link expires{' '}
        {SHARE_TTL_DAYS} days after the run; the step-by-step plan stays in
        the email, so keep it. Reply to that email if you want a hand with
        any of it.
      </p>
    );
  }

  return (
    <form onSubmit={submit} className="w-full">
      <label
        htmlFor="audit-email"
        className="text-sm font-semibold text-[var(--audit-text)]"
      >
        Get your grade, result link and step-by-step fix plan by email
      </label>
      <div className="mt-2 flex flex-col gap-2 @sm:flex-row">
        <input
          id="audit-email"
          type="email"
          autoComplete="email"
          placeholder="you@company.com"
          value={email}
          disabled={state === 'sending'}
          onChange={(event) => setEmail(event.target.value)}
          className="audit-input min-w-0 flex-1"
        />
        <button
          type="submit"
          disabled={state === 'sending'}
          className="audit-btn-outline shrink-0"
        >
          {state === 'sending' ? 'Sending…' : 'Email my fix plan'}
        </button>
      </div>
      {state === 'error' ? (
        <p className="mt-2 text-sm text-[var(--audit-bad)]" role="alert">
          {errorMessage}
        </p>
      ) : null}
      <p className="mt-2 text-xs text-[var(--audit-muted)]">
        We will email your grade, result link and step-by-step fix plan.
        The result link expires {SHARE_TTL_DAYS} days after the run — the
        step-by-step plan stays in the email, so keep it. Requesting it
        also adds this address to the whoisalfaz.me list,
        unless it was unsubscribed before. Unsubscribe anytime.
      </p>
    </form>
  );
}
