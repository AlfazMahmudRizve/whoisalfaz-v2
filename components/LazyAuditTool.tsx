'use client';

import dynamic from 'next/dynamic';

/**
 * Skeleton mirrors the real bar geometry (heading, full-width bar, factual
 * strip) so the page does not jump when the tool loads. Static blocks only —
 * no pulse, no blur.
 */
function AuditToolSkeleton() {
  return (
    <div className="@container w-full text-left" data-audit-skeleton>
      {/* Decorative blocks are aria-hidden; the status line sits outside
          that subtree so assistive tech actually announces it. */}
      <div className="audit-panel p-5 @md:p-8" aria-hidden="true">
        <div className="h-8 w-40 rounded-lg bg-[var(--audit-surface-muted)]" />
        <div className="mt-5 flex flex-col gap-3 @md:flex-row">
          <div className="h-12 flex-1 rounded-[var(--audit-radius)] border border-[var(--audit-border)] bg-[var(--audit-surface-muted)]" />
          <div className="h-12 shrink-0 rounded-[var(--audit-radius)] bg-[var(--audit-surface-muted)] @md:min-w-40" />
        </div>
        <div className="mt-5 space-y-2 border-y border-[var(--audit-border)] py-3">
          <div className="h-4 w-3/4 max-w-md rounded bg-[var(--audit-surface-muted)]" />
          <div className="h-4 w-2/3 max-w-sm rounded bg-[var(--audit-surface-muted)]" />
          <div className="h-4 w-1/2 max-w-xs rounded bg-[var(--audit-surface-muted)]" />
        </div>
      </div>
      <p className="sr-only" role="status">Loading tool…</p>
    </div>
  );
}

const AuditTool = dynamic(() => import('./audit/AuditTool'), {
  ssr: false,
  loading: () => <AuditToolSkeleton />,
});

export default function LazyAuditTool({
  variant = 'full',
  embed = false,
}: {
  variant?: 'full' | 'compact';
  /** Framed on fasttools.me (/audit/embed/): outbound links target _top. */
  embed?: boolean;
}) {
  return <AuditTool variant={variant} embed={embed} />;
}
