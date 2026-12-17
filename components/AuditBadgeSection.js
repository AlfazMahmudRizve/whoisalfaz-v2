'use client';

import { useEffect, useState, useSyncExternalStore } from 'react';
import { Check, Copy } from 'lucide-react';
import { SHARE_TTL_DAYS } from '@/lib/audit-share';
import { badgeLines, badgeSnippetHtml } from './audit/presentation';
import { recallLatestSnapshot } from './audit/share';
import { trackAudit } from './audit/track';

/**
 * Dated audit badge. When a result exists on this page (run just now, or
 * carried in sessionStorage), the snippet carries that score, grade and
 * date and links to the stored result. Before any run it links to the tool
 * with no score claimed. No seal-style endorsement language.
 */
export default function AuditBadgeSection({ result: resultProp, resultId: resultIdProp }) {
  const storedResult = useSyncExternalStore(
    () => () => {},
    recallLatestSnapshot,
    () => null,
  );
  const [liveResult, setLiveResult] = useState(null);
  const result = resultProp ?? liveResult ?? storedResult;
  const [resultId, setResultId] = useState(resultIdProp ?? null);
  const [format, setFormat] = useState('html');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    function onResult(event) {
      if (event.detail?.result) setLiveResult(event.detail.result);
      // Always sync the id — a new run without a stored id must clear
      // the previous run's id, or the badge links to a stale result.
      setResultId(event.detail?.resultId ?? null);
    }
    window.addEventListener('whoisalfaz:audit-result', onResult);
    return () => window.removeEventListener('whoisalfaz:audit-result', onResult);
  }, []);

  const href = resultId
    ? `https://whoisalfaz.me/audit/results/${resultId}/`
    : 'https://whoisalfaz.me/audit/';

  const lines = result
    ? badgeLines(result.score, result.grade, result.checkedAt)
    : [
        'Site audit: run the free checks',
        'whoisalfaz.me',
        'Technical checks only. Re-run for a current score.',
      ];

  const snippet = result
    ? format === 'markdown'
      ? `[${lines[0]} — ${lines[1]}. ${lines[2]}](${href})`
      : badgeSnippetHtml(result.score, result.grade, result.checkedAt, href)
    : format === 'markdown'
      ? `[${lines[0]} — ${lines[2]}](${href})`
      : `<a href="${href}" target="_blank" rel="noopener noreferrer" style="display:inline-block;padding:10px 14px;border:1px solid #0d9488;border-radius:10px;font-family:sans-serif;text-decoration:none;color:inherit;line-height:1.45"><strong>${lines[0]}</strong><br><span>${lines[1]}</span><br><span>${lines[2]}</span></a>`;

  async function copySnippet() {
    try {
      await navigator.clipboard.writeText(snippet);
      trackAudit('audit_badge_copied', { source: 'badge-section', format });
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard blocked — the snippet stays selectable in the code box.
    }
  }

  return (
    <section id="embed-badge" className="@container my-16 scroll-mt-28">
      <div className="audit-panel p-6 @md:p-10">
        <h2 className="text-2xl font-black tracking-tight text-[var(--audit-text)] @md:text-3xl">
          Add the dated badge to your site
        </h2>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[var(--audit-muted)] @md:text-base">
          {result && resultId
            ? 'This snippet carries the score, grade and date from the audit above, and links back to that result. Scores go stale, so the date stays on the badge.'
            : result
              ? 'This snippet carries the score, grade and date from the audit above. Sharing is temporarily unavailable for this run, so it links to the audit tool instead of the stored result.'
              : 'Run the audit above and this snippet fills in with your score, grade and the date it was checked. Until then it claims no score.'}
        </p>
        {result && resultId ? (
          <p className="mt-2 max-w-2xl text-xs leading-relaxed text-[var(--audit-muted)]">
            New result links work for {SHARE_TTL_DAYS} days from the run,
            then expire — this badge links to that result, so re-run the
            audit and swap in a fresh badge before then.
          </p>
        ) : null}

        <div className="mt-8 grid gap-8 @lg:grid-cols-2">
          <div>
            <p className="mb-3 text-sm font-semibold text-[var(--audit-text)]">Preview</p>
            <a
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-block rounded-[var(--audit-radius)] border border-[var(--audit-accent)] px-4 py-3 leading-relaxed"
            >
              <span className="block font-bold text-[var(--audit-text)]">{lines[0]}</span>
              <span className="block text-sm text-[var(--audit-muted)]">{lines[1]}</span>
              <span className="block text-sm text-[var(--audit-muted)]">{lines[2]}</span>
            </a>
            <p className="mt-3 text-xs text-[var(--audit-muted)]">
              Technical checks only. It is a dated result, not a guarantee —
              re-run for a current score.
            </p>
          </div>

          <div>
            <div className="mb-3 flex gap-2" role="tablist" aria-label="Snippet format">
              {[
                ['html', 'HTML'],
                ['markdown', 'Markdown'],
              ].map(([value, label]) => (
                <button
                  key={value}
                  type="button"
                  role="tab"
                  aria-selected={format === value}
                  onClick={() => setFormat(value)}
                  className={`rounded-[var(--audit-radius)] border px-3.5 py-2 text-xs font-bold transition-colors motion-reduce:transition-none ${
                    format === value
                      ? 'border-[var(--audit-accent)] bg-[var(--audit-accent)] text-[var(--audit-on-accent)]'
                      : 'border-[var(--audit-border)] text-[var(--audit-muted)] hover:text-[var(--audit-text)]'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
            <pre className="max-h-40 overflow-auto whitespace-pre-wrap break-all rounded-[var(--audit-radius)] bg-[var(--audit-surface-muted)] p-4 font-mono text-xs leading-relaxed text-[var(--audit-muted)] select-all">
              {snippet}
            </pre>
            <button type="button" onClick={copySnippet} className="audit-btn-outline mt-3 w-full">
              {copied ? (
                <>
                  <Check size={16} aria-hidden /> Snippet copied
                </>
              ) : (
                <>
                  <Copy size={16} aria-hidden /> Copy {format === 'html' ? 'HTML' : 'Markdown'} snippet
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
