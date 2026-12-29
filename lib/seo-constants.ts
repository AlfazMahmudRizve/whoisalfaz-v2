/**
 * Centralized SEO Constants & Canonical Overrides for whoisalfaz.me
 * Any slug registered here has its rel="canonical" pointed to the primary canonical URL
 * and is automatically excluded from sitemap.xml to prevent Google Search Console
 * "Submitted URL not selected as canonical" warnings.
 */

export const CANONICAL_OVERRIDES: Record<string, string> = {
  // Deep-audit Phase 1 consolidations (2026-09-25): 3 clone posts merged into canonicals
  'scaling-qdrant-vector-database-to-10-million-embeddings': 'https://whoisalfaz.me/blog/the-ultimate-2026-self-hosted-ai-stack-vultr-qdrant-dify-n8n/',
  'self-hosted-qdrant-cluster-vultr-docker-sop': 'https://whoisalfaz.me/blog/the-ultimate-2026-self-hosted-ai-stack-vultr-qdrant-dify-n8n/',
  'n8n-ai-agent-memory-persistence-qdrant-vector-store': 'https://whoisalfaz.me/blog/n8n-vector-store-memory-management-production-guide/',
  // Deep-audit Phase 2 consolidations (2026-09-25): Apollo-Brevo + AiSDR pairs
  'apollo-to-brevo-n8n-pipeline-guide': 'https://whoisalfaz.me/blog/apollo-n8n-outreach/',
  'aisdr-vs-human-sdr-unit-economics-benchmark': 'https://whoisalfaz.me/blog/aisdr-vs-human-sdr-performance-teardown/',
  // Cannibalisation cleanup (2026-11-29): redirected duplicates that were
  // missing here, so the sitemap kept listing them. The Stripe and CRAG
  // 301s already exist in next.config.ts; the namespaces 301 is added
  // with this change.
  'what-stripe-takes-from-100-payment': 'https://whoisalfaz.me/blog/how-stripe-quietly-takes-more-fees-than-advertised/',
  'corrective-rag-crag-n8n-blueprint': 'https://whoisalfaz.me/blog/corrective-rag-crag-blueprint-n8n-tavily-fallback/',
  'pinecone-namespaces-vs-qdrant-payload-filters-comparison': 'https://whoisalfaz.me/blog/pinecone-serverless-vs-qdrant-vultr-latency-benchmark/',
  // Semrush C1 fix (2026-12-02): Phase 3 merges (O2/O6/O7) — folded slugs
  // that 308 to keepers; without these entries the sitemap kept listing
  // them as live URLs.
  'n8n-multi-tenant-vector-schema': 'https://whoisalfaz.me/blog/building-multi-tenant-vector-search-n8n-qdrant/',
  'n8n-apollo-lead-enrichment-pipeline': 'https://whoisalfaz.me/blog/apollo-n8n-outreach/',
  'apollo-brevo-n8n-outbound-pipeline': 'https://whoisalfaz.me/blog/apollo-n8n-outreach/',
  'lead-enrichment-with-n8n': 'https://whoisalfaz.me/blog/waterfall-data-enrichment-pipeline-n8n-guide/',
};

export const NON_CANONICAL_SLUGS = new Set(Object.keys(CANONICAL_OVERRIDES));

/**
 * Render-time guard for internal links inside blog content (Sanity/MDX),
 * so stored copy never sends readers or crawlers through a redirect:
 * - links to merged/renamed blog slugs (CANONICAL_OVERRIDES) point
 *   straight at the canonical keeper URL instead of the 301 source;
 * - affiliate /go/<slug> links get the trailing slash the site's
 *   trailingSlash config would otherwise 308-redirect to.
 * External, anchor, mailto and already-canonical hrefs pass through
 * unchanged. Query strings and fragments are preserved.
 */
export function normalizeInternalHref(href: string): string {
  if (!href || typeof href !== 'string') return href;

  const suffixMatch = href.match(/^([^?#]*)([?#].*)?$/);
  if (!suffixMatch) return href;
  const [, path, suffix = ''] = suffixMatch;

  const blogMatch = path.match(
    /^(?:https?:\/\/(?:www\.)?whoisalfaz\.me)?\/blog\/([^/]+)\/?$/
  );
  if (blogMatch && CANONICAL_OVERRIDES[blogMatch[1]]) {
    return `${CANONICAL_OVERRIDES[blogMatch[1]]}${suffix}`;
  }

  if (/^(?:https?:\/\/(?:www\.)?whoisalfaz\.me)?\/go\/[^/]+$/.test(path)) {
    return `${path}/${suffix}`;
  }

  return href;
}
