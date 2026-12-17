'use client';

import { useCallback, useRef, useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { SHARE_TTL_DAYS } from '@/lib/audit-share';
import { badgeLines, badgeSnippetHtml, hostOf } from './presentation';
import { requestShare, type ShareTarget } from './share';
import { trackAudit } from './track';
import type { AuditResult } from './types';

/**
 * Share row: stored-id result link, social intents, dated badge snippet.
 * The share target is requested once and memoised — repeated clicks reuse
 * the same stored id instead of storing the result again.
 */
export default function ShareActions({
  result,
  resultId,
}: {
  result: AuditResult;
  resultId?: string;
}) {
  const [share, setShare] = useState<ShareTarget | null>(null);
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState<'link' | 'badge' | null>(null);
  const [showBadge, setShowBadge] = useState(false);
  const [error, setError] = useState('');
  const pendingRef = useRef<Promise<ShareTarget | null> | null>(null);

  const ensureShare = useCallback(async (): Promise<ShareTarget | null> => {
    if (share) return share;
    if (!pendingRef.current) {
      pendingRef.current = requestShare(result, resultId);
    }
    setBusy(true);
    const target = await pendingRef.current;
    setBusy(false);
    if (target) {
      setShare(target);
      setError('');
    } else {
      pendingRef.current = null;
      setError(
        'Sharing is temporarily unavailable for this result. Re-run the audit and try again.',
      );
    }
    return target;
  }, [result, resultId, share]);

  async function copyLink() {
    const target = await ensureShare();
    if (!target) return;
    try {
      await navigator.clipboard.writeText(target.url);
      trackAudit('audit_shared', { method: 'copy-link' });
      setCopied('link');
      window.setTimeout(() => setCopied(null), 2000);
    } catch {
      setError(`Copy this link: ${target.url}`);
    }
  }

  async function social(network: 'x' | 'linkedin' | 'facebook') {
    const target = await ensureShare();
    if (!target) return;
    const text = `${hostOf(result.finalUrl || result.url)} scored ${result.score}/100 (Grade ${result.grade}) on the whoisalfaz.me site audit.`;
    const intent =
      network === 'x'
        ? `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(target.url)}`
        : network === 'linkedin'
          ? `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(target.url)}`
          : `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(target.url)}`;
    trackAudit('audit_social_share', { network });
    window.open(intent, '_blank', 'noopener,noreferrer,width=640,height=560');
  }

  async function toggleBadge() {
    if (!showBadge) {
      const target = await ensureShare();
      if (!target) return;
    }
    setShowBadge((value) => !value);
  }

  async function copyBadge() {
    const target = await ensureShare();
    if (!target) return;
    try {
      await navigator.clipboard.writeText(
        badgeSnippetHtml(result.score, result.grade, result.checkedAt, target.url),
      );
      trackAudit('audit_badge_copied', { source: 'tool' });
      setCopied('badge');
      window.setTimeout(() => setCopied(null), 2000);
    } catch {
      setError('The badge snippet could not be copied. Select it and copy manually.');
    }
  }

  const [badgeLine1, badgeLine2, badgeLine3] = badgeLines(
    result.score,
    result.grade,
    result.checkedAt,
  );

  if (!resultId) {
    return (
      <p className="text-sm text-[var(--audit-muted)]" role="note">
        Sharing is temporarily unavailable for this run (result storage is
        down), so there is no share link or badge for it yet. Re-run the
        audit later to share the score.
      </p>
    );
  }

  return (
    <div>
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm font-medium">
        <button
          type="button"
          onClick={copyLink}
          disabled={busy}
          className="inline-flex items-center gap-1.5 text-[var(--audit-accent)] hover:underline disabled:opacity-60"
        >
          {copied === 'link' ? <Check size={15} aria-hidden /> : <Copy size={15} aria-hidden />}
          {copied === 'link' ? 'Link copied' : busy ? 'Creating link…' : 'Share score'}
        </button>
        <button type="button" onClick={() => social('x')} disabled={busy} className="text-[var(--audit-muted)] hover:text-[var(--audit-text)] hover:underline disabled:opacity-60">
          Post to X
        </button>
        <button type="button" onClick={() => social('linkedin')} disabled={busy} className="text-[var(--audit-muted)] hover:text-[var(--audit-text)] hover:underline disabled:opacity-60">
          Share on LinkedIn
        </button>
        <button type="button" onClick={() => social('facebook')} disabled={busy} className="text-[var(--audit-muted)] hover:text-[var(--audit-text)] hover:underline disabled:opacity-60">
          Share on Facebook
        </button>
        <button
          type="button"
          onClick={toggleBadge}
          disabled={busy}
          aria-expanded={showBadge}
          className="text-[var(--audit-muted)] hover:text-[var(--audit-text)] hover:underline disabled:opacity-60"
        >
          Get dated badge
        </button>
      </div>

      <p className="mt-2 text-xs text-[var(--audit-muted)]">
        This result link works for {SHARE_TTL_DAYS} days from the run, then
        expires. Re-run the audit any time for a current score. The dated
        badge links to this result, so it stops resolving after{' '}
        {SHARE_TTL_DAYS} days too.
      </p>

      {error ? (
        <p className="mt-2 text-sm text-[var(--audit-bad)]" role="alert">{error}</p>
      ) : null}

      {showBadge && share ? (
        <div className="audit-rise mt-4 space-y-3">
          <div className="inline-block rounded-[var(--audit-radius)] border border-[var(--audit-accent)] px-4 py-3 leading-relaxed">
            <p className="font-bold text-[var(--audit-text)]">{badgeLine1}</p>
            <p className="text-sm text-[var(--audit-muted)]">{badgeLine2}</p>
            <p className="text-sm text-[var(--audit-muted)]">{badgeLine3}</p>
          </div>
          <pre className="max-h-32 overflow-auto whitespace-pre-wrap break-all rounded-[var(--audit-radius)] bg-[var(--audit-surface-muted)] p-3 font-mono text-xs text-[var(--audit-muted)]">
            {badgeSnippetHtml(result.score, result.grade, result.checkedAt, share.url)}
          </pre>
          <button type="button" onClick={copyBadge} className="audit-btn-outline">
            {copied === 'badge' ? 'Badge snippet copied' : 'Copy badge snippet'}
          </button>
        </div>
      ) : null}
    </div>
  );
}
