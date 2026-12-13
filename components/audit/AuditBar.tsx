'use client';

import { useState, useSyncExternalStore } from 'react';

interface AuditBarProps {
  running: boolean;
  allowCompare: boolean;
  onRun: (url: string, rivalUrl?: string) => void;
}

/**
 * Full-width audit bar. No email or name fields before the run — results
 * first, email only if the visitor wants the fix list sent.
 * Hydration guard: disabled with "Loading tool…" until mounted, so a click
 * before JS loads never submits a dead form.
 */
export default function AuditBar({ running, allowCompare, onRun }: AuditBarProps) {
  const [url, setUrl] = useState('');
  const [compare, setCompare] = useState(false);
  const [rivalUrl, setRivalUrl] = useState('');

  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );

  const disabled = !mounted || running;

  return (
    <form
      className="w-full"
      onSubmit={(event) => {
        event.preventDefault();
        if (disabled) return;
        onRun(url, compare ? rivalUrl : undefined);
      }}
    >
      <div className="flex flex-col gap-3 @md:flex-row @md:items-stretch">
        <label className="flex-1 min-w-0">
          <span className="sr-only">Your website address</span>
          <input
            type="text"
            inputMode="url"
            autoComplete="url"
            placeholder="https://your-site.com"
            value={url}
            disabled={disabled}
            onChange={(event) => setUrl(event.target.value)}
            className="audit-input w-full"
          />
        </label>
        {allowCompare && compare ? (
          <label className="flex-1 min-w-0">
            <span className="sr-only">Rival website address</span>
            <input
              type="text"
              inputMode="url"
              autoComplete="url"
              placeholder="Rival site, e.g. competitor.com"
              value={rivalUrl}
              disabled={disabled}
              onChange={(event) => setRivalUrl(event.target.value)}
              className="audit-input w-full"
            />
          </label>
        ) : null}
        <button
          type="submit"
          disabled={disabled}
          className="audit-btn-primary shrink-0 @md:min-w-40"
        >
          {!mounted
            ? 'Loading tool…'
            : running
              ? 'Running checks…'
              : compare
                ? 'Compare sites'
                : 'Run audit'}
        </button>
      </div>
      {allowCompare ? (
        <label className="mt-3 flex cursor-pointer items-center gap-2 text-sm text-[var(--audit-muted)]">
          <input
            type="checkbox"
            checked={compare}
            disabled={disabled}
            onChange={(event) => setCompare(event.target.checked)}
            className="h-4 w-4 accent-teal-600"
          />
          Compare with a rival site
        </label>
      ) : null}
    </form>
  );
}
