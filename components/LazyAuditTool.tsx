'use client';

import dynamic from 'next/dynamic';

function AuditToolSkeleton() {
  return (
    <div className="grid lg:grid-cols-[1fr_1.3fr] gap-8 items-start w-full transition-colors duration-300 animate-pulse">
      {/* LEFT COLUMN: FORM SKELETON */}
      <div className="w-full bg-[var(--surface-card)] border border-black/10 dark:border-white/10 rounded-2xl p-8 relative overflow-hidden min-h-[440px] flex flex-col justify-between">
        <div className="space-y-6">
          <div className="space-y-2 text-center lg:text-left">
            <div className="h-8 w-48 bg-black/10 dark:bg-white/10 rounded-lg mx-auto lg:mx-0"></div>
            <div className="h-4 w-64 bg-black/[0.06] dark:bg-white/[0.06] rounded mx-auto lg:mx-0"></div>
          </div>
          <div className="space-y-4">
            <div className="space-y-2">
              <div className="h-4 w-24 bg-black/10 dark:bg-white/10 rounded"></div>
              <div className="h-12 w-full bg-black/[0.06] dark:bg-white/[0.06] rounded-xl"></div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <div className="h-4 w-12 bg-black/10 dark:bg-white/10 rounded"></div>
                <div className="h-12 w-full bg-black/[0.06] dark:bg-white/[0.06] rounded-xl"></div>
              </div>
              <div className="space-y-2">
                <div className="h-4 w-12 bg-black/10 dark:bg-white/10 rounded"></div>
                <div className="h-12 w-full bg-black/[0.06] dark:bg-white/[0.06] rounded-xl"></div>
              </div>
            </div>
          </div>
        </div>
        <div className="h-12 w-full bg-black/10 dark:bg-white/10 rounded-xl mt-6"></div>
      </div>

      {/* RIGHT COLUMN SKELETON */}
      <div className="hidden lg:flex relative h-full min-h-[440px] w-full bg-[var(--surface-card)] rounded-2xl border border-black/10 dark:border-white/10 p-8 flex-col justify-center gap-6">
        {[1, 2, 3].map((i) => (
          <div key={i} className="flex items-center gap-4 p-5 bg-[var(--surface-raised)] dark:bg-white/[0.02] rounded-2xl border border-black/10 dark:border-white/10">
            <div className="w-14 h-14 rounded-2xl bg-black/10 dark:bg-white/10 flex-shrink-0"></div>
            <div className="space-y-2 flex-grow">
              <div className="h-3 w-24 bg-black/10 dark:bg-white/10 rounded"></div>
              <div className="h-5 w-40 bg-black/[0.06] dark:bg-white/[0.06] rounded"></div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

const AuditTool = dynamic(() => import('./AuditTool'), { 
  ssr: false,
  loading: () => <AuditToolSkeleton />
});

export default function LazyAuditTool() {
  return <AuditTool />;
}
