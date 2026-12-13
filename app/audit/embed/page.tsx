import type { Metadata } from 'next';
import LazyAuditTool from '../../../components/LazyAuditTool';
import EmbedHeightSync from './EmbedHeightSync';

export const metadata: Metadata = {
  title: 'Website Audit Tool (Embed) | whoisalfaz',
  description:
    'Embeddable free website audit: Performance, SEO Basics, AI crawler access, Crawlability and Security headers, with a ranked fix list. No signup — results first.',
  // Bare duplicate of /audit/ for the fasttools.me iframe: keep it out
  // of the index. Canonical/OG/Twitter are nulled, not just omitted —
  // omitted fields inherit the root layout's homepage canonical and
  // social cards, which would conflict with noindex.
  robots: { index: false, follow: true },
  alternates: { canonical: null },
  openGraph: null,
  twitter: null,
};

/**
 * Bare embed surface for fasttools.me: the Phase 2 compact audit variant
 * (top 5 fixes, full report on /audit/) with no site chrome — Navbar,
 * Footer and the chat widget are gated off this route in the root layout.
 * Framing is opened for https://fasttools.me only, in next.config.ts
 * headers(); every other route keeps X-Frame-Options: SAMEORIGIN.
 */
export default function AuditEmbedPage() {
  return (
    // -mt-20 cancels the root layout's pt-20 (which clears the fixed
    // Navbar that this route does not render).
    <EmbedHeightSync className="-mt-20 px-4 py-5">
      <h1 className="sr-only">Free website audit</h1>
      <LazyAuditTool variant="compact" embed />
    </EmbedHeightSync>
  );
}
