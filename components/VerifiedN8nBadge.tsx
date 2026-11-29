'use client';

import React from 'react';
import { CheckCircle, ExternalLink } from 'lucide-react';

interface VerifiedN8nBadgeProps {
  className?: string;
  variant?: 'compact' | 'full';
}

export default function VerifiedN8nBadge({ className = '', variant = 'compact' }: VerifiedN8nBadgeProps) {
  const creatorUrl = "https://n8n.io/creators/whoisalfaz/";

  if (variant === 'full') {
    return (
      <a
        href={creatorUrl}
        target="_blank"
        rel="noopener noreferrer"
        className={`inline-flex items-center gap-3 px-4 py-2.5 rounded-xl bg-[#fdfbf7] dark:bg-[#1c1a18] border border-black/10 dark:border-white/10 transition-colors ${className}`}
      >
        <div className="flex items-center justify-center w-7 h-7 rounded-lg bg-[#EA4B71]/10 text-[#EA4B71] border border-[#EA4B71]/20">
          <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M21.4737 5.6842c-1.1772 0-2.1663.8051-2.4468 1.8947h-2.8955c-1.235 0-2.289.893-2.492 2.111l-.1038.623a1.263 1.263 0 0 1-1.246 1.0555H11.289c-.2805-1.0896-1.2696-1.8947-2.4468-1.8947s-2.1663.8051-2.4467 1.8947H4.973c-.2805-1.0896-1.2696-1.8947-2.4468-1.8947C1.1311 9.4737 0 10.6047 0 12s1.131 2.5263 2.5263 2.5263c1.1772 0 2.1663-.8051 2.4468-1.8947h1.4223c.2804 1.0896 1.2696 1.8947 2.4467 1.8947 1.1772 0 2.1663-.8051 2.4468-1.8947h1.0008a1.263 1.263 0 0 1 1.2459 1.0555l.1038.623c.203 1.218 1.257 2.111 2.492 2.111h.3692c.2804 1.0895 1.2696 1.8947 2.4468 1.8947 1.3952 0 2.5263-1.131 2.5263-2.5263s-1.131-2.5263-2.5263-2.5263" />
          </svg>
        </div>

        <div className="flex flex-col text-left">
          <div className="flex items-center gap-1.5 text-xs font-medium text-[#1f1b16] dark:text-[#efe9de]">
            <span>Official Verified n8n Creator</span>
            <CheckCircle className="w-3.5 h-3.5 text-[#16a34a] dark:text-[#4cc38a]" aria-hidden="true" />
          </div>
          <span className="text-xs text-[#7b7266] dark:text-[#8a847a] flex items-center gap-1">
            3 Published Blueprints on n8n.io <ExternalLink className="w-3 h-3" aria-hidden="true" />
          </span>
        </div>
      </a>
    );
  }

  // Compact stamp variant
  return (
    <a
      href={creatorUrl}
      target="_blank"
      rel="noopener noreferrer"
      className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-md bg-[#fdfbf7] dark:bg-[#1c1a18] border border-black/10 dark:border-white/10 transition-colors ${className}`}
    >
      <div className="w-4 h-4 rounded bg-[#EA4B71]/10 flex items-center justify-center text-[#EA4B71] shrink-0">
        <svg className="w-2.5 h-2.5 fill-current" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M21.4737 5.6842c-1.1772 0-2.1663.8051-2.4468 1.8947h-2.8955c-1.235 0-2.289.893-2.492 2.111l-.1038.623a1.263 1.263 0 0 1-1.246 1.0555H11.289c-.2805-1.0896-1.2696-1.8947-2.4468-1.8947s-2.1663.8051-2.4467 1.8947H4.973c-.2805-1.0896-1.2696-1.8947-2.4468-1.8947C1.1311 9.4737 0 10.6047 0 12s1.131 2.5263 2.5263 2.5263c1.1772 0 2.1663-.8051 2.4468-1.8947h1.4223c.2804 1.0896 1.2696 1.8947 2.4467 1.8947 1.1772 0 2.1663-.8051 2.4468-1.8947h1.0008a1.263 1.263 0 0 1 1.2459 1.0555l.1038.623c.203 1.218 1.257 2.111 2.492 2.111h.3692c.2804 1.0895 1.2696 1.8947 2.4468 1.8947 1.3952 0 2.5263-1.131 2.5263-2.5263s-1.131-2.5263-2.5263-2.5263" />
        </svg>
      </div>
      <span className="text-xs font-medium text-[#1f1b16] dark:text-[#efe9de] flex items-center gap-1">
        Verified n8n Creator
        <CheckCircle className="w-3 h-3 text-[#16a34a] dark:text-[#4cc38a]" aria-hidden="true" />
      </span>
    </a>
  );
}
