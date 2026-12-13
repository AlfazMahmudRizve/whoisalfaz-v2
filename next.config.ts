import type { NextConfig } from "next";
import path from "path";

const isOffline = process.env.OFFLINE_BUILD === "true";

const nextConfig: NextConfig = {
  webpack: (config, { isServer }) => {
    if (isOffline) {
      config.resolve.alias["@/app/fonts"] = path.resolve(__dirname, "./lib/mock-google-fonts.ts");
    }
    return config;
  },
  turbopack: {
    resolveAlias: isOffline ? {
      "@/app/fonts": "./lib/mock-google-fonts.ts",
    } : {},
  },
  images: {
    dangerouslyAllowSVG: true,
    contentDispositionType: 'attachment',
    contentSecurityPolicy: "default-src 'self'; script-src 'none'; sandbox;",
    formats: ['image/avif', 'image/webp'],
    qualities: [75, 85],
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'cdn.sanity.io',
      },
    ],
  },
  trailingSlash: true,
  output: 'standalone',
  async redirects() {
    return [
      // 0. Domain Canonicalization: www to non-www apex domain
      {
        source: '/:path*',
        has: [
          {
            type: 'host',
            value: 'www.whoisalfaz.me',
          },
        ],
        destination: 'https://whoisalfaz.me/:path*',
        permanent: true,
      },
      // Sitemap redirects to prevent GSC crawler 404s
      {
        source: '/sitemap_index.xml',
        destination: '/sitemap.xml',
        permanent: true,
      },
      {
        source: '/sitemap-index.xml',
        destination: '/sitemap.xml',
        permanent: true,
      },
      // 1. Redirect old Date-based WP URLs (Day precision)
      // Example: /2025/12/17/my-post -> /blog/my-post
      {
        source: '/:year(\\d{4})/:month(\\d{2})/:day(\\d{2})/:slug',
        destination: '/blog/:slug/',
        permanent: true,
      },
      // 2. Redirect old Month-based WP URLs
      // Example: /2025/12/my-post -> /blog/my-post
      {
        source: '/:year(\\d{4})/:month(\\d{2})/:slug',
        destination: '/blog/:slug/',
        permanent: true,
      },
      // 2b. Date Archive Fallbacks (when no post slug is present)
      {
        source: '/:year(\\d{4})/:month(\\d{2})/:day(\\d{2})',
        destination: '/blog/',
        permanent: true,
      },
      {
        source: '/:year(\\d{4})/:month(\\d{2})',
        destination: '/blog/',
        permanent: true,
      },
      {
        source: '/:year(\\d{4})',
        destination: '/blog/',
        permanent: true,
      },
      // 3. Redirect generic "Author" archives to homepage
      {
        source: '/author/:path*',
        destination: '/',
        permanent: true,
      },
      // 3b. WP Spam & Movie Taxonomy Cleanups
      {
        source: '/cast/:path*',
        destination: '/',
        permanent: true,
      },
      {
        source: '/director/:path*',
        destination: '/',
        permanent: true,
      },
      {
        source: '/tag/:path*',
        destination: '/',
        permanent: true,
      },
      {
        source: '/category/uncategorized/:path*',
        destination: '/blog/',
        permanent: true,
      },
      // 4. Redirect legacy portfolio page
      {
        source: '/who-is-alfaz-mahmud-rizve',
        destination: '/portfolio/',
        permanent: true,
      },
      // 5. Redirect root-level legacy blog posts (Catch-all for known old URLs)
      {
        source: '/:slug(n8n-global-error-handling|automate-personal-branding-with-n8n|facebook-lead-ads-automation-by-alfaz-mahmud-rizve|automation-operating-system-for-saas|how-to-build-an-api-with-n8n|what-is-n8n-and-how-to-set-it-up|n8n-tips-and-tricks-by-alfaz-mahmud-rizve|build-an-automated-rank-tracker-tool-with-n8n|n8n-data-privacy-security-guide|essential-n8n-core-nodes-by-alfaz-mahmud-rizve|n8n-slack-notifications-by-alfaz-mahmud-rizve|n8n-debugging-error-handling-basics|n8n-automation-service-by-alfaz-mahmud-rizve|lead-scoring-automation-with-alfaz-mahmud-rizve|capture-n8n-lead-data-from-wordpress-elementor|n8n-production-workflows-by-alfaz-mahmud-rizve|n8n-ai-receptionist|free-n8n-practical-guide|ai-automation-for-saas-agencies-blog|ai-automation-services-for-saas-agencies|professional-n8n-automation-services|n8n-workflow-design-best-practices|what-is-n8n-by-alfaz-mahmud-rizve|lead-enrichment-with-n8n|outstanding-ideas-for-youtube-shorts|outstanding-ideas-for-b2b-lead-generation|outstanding-ideas-for-saas-mvps|advanced-n8n-automation-the-ultimate-2025-seo-integration-masterclass|automated-content-research-by-alfaz-mahmud-rizve|automated-email-follow-up-n8n-brevo|n8n-google-analytics-4-pipeline)',
        destination: '/blog/:slug/',
        permanent: true,
      },
      // 5b. Redirect old static pages
      {
        source: '/terms-and-conditions',
        destination: '/terms/',
        permanent: true,
      },
      {
        source: '/termsandconditions',
        destination: '/terms/',
        permanent: true,
      },
      {
        source: '/contact-alfaz-mahmud-rizve',
        destination: '/contact/',
        permanent: true,
      },
      {
        source: '/about-me',
        destination: '/about/',
        permanent: true,
      },
      {
        source: '/about/alfaz-mahmud-rizve/:path*',
        destination: '/about/',
        permanent: true,
      },
      {
        source: '/about/alfaz-mahmud-rizve',
        destination: '/about/',
        permanent: true,
      },
      // 6. Redirect legacy /category/ root path to /blog/category/
      {
        source: '/category/:slug',
        destination: '/blog/category/:slug/',
        permanent: true,
      },
      // 6b. Fix: Redirect old double-dash category slug to clean single-dash
      {
        source: '/blog/category/30-days-of-n8n--automation/',
        destination: '/blog/category/30-days-of-n8n-automation/',
        permanent: true,
      },
      {
        source: '/blog/category/technology',
        destination: '/blog/category/architecture-teardowns/',
        permanent: true,
      },
      // 6c. Strip /feed/ from any path
      {
        source: '/:path*/feed',
        destination: '/:path*',
        permanent: true,
      },
      {
        source: '/feed',
        destination: '/',
        permanent: true,
      },
      // 6d. Legacy Service Pages Redirects (404 mapping)
      {
        source: '/services/technical-seo',
        destination: '/services/seo-organic-growth/',
        permanent: true,
      },
      {
        source: '/services/n8n-automation-workflows',
        destination: '/services/n8n-automation/',
        permanent: true,
      },
      {
        source: '/services/strategy-consulting',
        destination: '/services/growth-consulting/',
        permanent: true,
      },
      {
        source: '/services/strategy-growth-consulting',
        destination: '/services/growth-consulting/',
        permanent: true,
      },
      {
        source: '/services/business-strategy-consulting',
        destination: '/services/growth-consulting/',
        permanent: true,
      },
      {
        source: '/services/wordpress-websites',
        destination: '/services/headless-architecture/',
        permanent: true,
      },
      {
        source: '/services/wordpress-websites-funnels',
        destination: '/services/headless-architecture/',
        permanent: true,
      },
      {
        source: '/services/ugc-videos',
        destination: '/services/',
        permanent: true,
      },
      {
        source: '/services/ugc-product-videos',
        destination: '/services/',
        permanent: true,
      },
      {
        source: '/services/custom-prompts',
        destination: '/services/',
        permanent: true,
      },
      {
        source: '/services/custom-prompt-design',
        destination: '/services/',
        permanent: true,
      },
      {
        source: '/services-2-2',
        destination: '/services/',
        permanent: true,
      },
      // 6e. Legacy renamed or missing blog posts (404/Soft 404 cleanups)
      {
        source: '/blog/what-stripe-takes-from-100-payment/:path*',
        destination: '/blog/how-stripe-quietly-takes-more-fees-than-advertised/',
        permanent: true,
      },
      {
        source: '/blog/what-stripe-takes-from-100-payment',
        destination: '/blog/how-stripe-quietly-takes-more-fees-than-advertised/',
        permanent: true,
      },
      {
        source: '/blog/corrective-rag-crag-n8n-blueprint/:path*',
        destination: '/blog/corrective-rag-crag-blueprint-n8n-tavily-fallback/',
        permanent: true,
      },
      {
        source: '/blog/corrective-rag-crag-n8n-blueprint',
        destination: '/blog/corrective-rag-crag-blueprint-n8n-tavily-fallback/',
        permanent: true,
      },
      // Cannibalisation cleanup (2026-11-29): namespaces page merged into the
      // serverless latency benchmark (its one unique FAQ section moved there;
      // canonical override added in lib/seo-constants.ts).
      {
        source: '/blog/pinecone-namespaces-vs-qdrant-payload-filters-comparison/:path*',
        destination: '/blog/pinecone-serverless-vs-qdrant-vultr-latency-benchmark/',
        permanent: true,
      },
      {
        source: '/blog/pinecone-namespaces-vs-qdrant-payload-filters-comparison',
        destination: '/blog/pinecone-serverless-vs-qdrant-vultr-latency-benchmark/',
        permanent: true,
      },
      // Phase 3 O2 (2026-12-02): n8n multi-tenant vector schema guide merged
      // into the multi-tenant vector search blueprint (schema sections folded
      // into the keeper; this URL now redirects there).
      {
        source: '/blog/n8n-multi-tenant-vector-schema/:path*',
        destination: '/blog/building-multi-tenant-vector-search-n8n-qdrant/',
        permanent: true,
      },
      {
        source: '/blog/n8n-multi-tenant-vector-schema',
        destination: '/blog/building-multi-tenant-vector-search-n8n-qdrant/',
        permanent: true,
      },
      // Phase 3 (O7, 2026-12-02): lead-enrichment-with-n8n merged into the
      // waterfall data enrichment pipeline guide (folded content kept there).
      {
        source: '/blog/lead-enrichment-with-n8n/:path*',
        destination: '/blog/waterfall-data-enrichment-pipeline-n8n-guide/',
        permanent: true,
      },
      {
        source: '/blog/lead-enrichment-with-n8n',
        destination: '/blog/waterfall-data-enrichment-pipeline-n8n-guide/',
        permanent: true,
      },
      {
        source: '/blog/outstanding-ideas-for-youtube-shorts',
        destination: '/blog/automated-youtube-shorts-generator/',
        permanent: true,
      },
      {
        source: '/blog/outstanding-ideas-for-saas-mvps',
        destination: '/blog/build-personal-ai-assistant/',
        permanent: true,
      },
      {
        source: '/blog/outstanding-ideas-for-b2b-lead-generation',
        destination: '/blog/',
        permanent: true,
      },
      {
        source: '/blog/outstanding-ideas-for-b2b-lead-capture',
        destination: '/blog/',
        permanent: true,
      },
      {
        source: '/blog/free-n8n-practical-guide',
        destination: '/blog/',
        permanent: true,
      },
      {
        source: '/blog/who-is-alfaz-mahmud-rizve',
        destination: '/portfolio/',
        permanent: true,
      },
      {
        source: '/blog/contact-alfaz-mahmud-rizve',
        destination: '/contact/',
        permanent: true,
      },
      {
        source: '/blog/automated-facebook-leads-n8n',
        destination: '/blog/facebook-lead-ads-automation-by-alfaz-mahmud-rizve/',
        permanent: true,
      },
      {
        source: '/blog/capture-n8n-lead-data',
        destination: '/blog/capture-n8n-lead-data-from-wordpress-elementor/',
        permanent: true,
      },
      {
        source: '/blog/capture-n8n-lead-data-from-wordpress-elementor/:path+',
        destination: '/blog/capture-n8n-lead-data-from-wordpress-elementor/',
        permanent: true,
      },
      // 6f. Legacy general 404 mappings
      {
        source: '/pricing',
        destination: '/services/',
        permanent: true,
      },
      {
        source: '/resources',
        destination: '/blog/',
        permanent: true,
      },
      {
        source: '/free-tools',
        destination: '/labs/',
        permanent: true,
      },
      {
        source: '/get-in-touch',
        destination: '/contact/',
        permanent: true,
      },
      {
        source: '/free-resources/wordpress-gpl-library',
        destination: '/blog/',
        permanent: true,
      },
      {
        source: '/free-resources/n8n-workflow-templates',
        destination: '/blog/',
        permanent: true,
      },
      {
        source: '/free-resources/mini-seo-audit',
        destination: '/audit/',
        permanent: true,
      },
      {
        source: '/dashboard',
        destination: '/',
        permanent: true,
      },
      {
        source: '/v2/everything',
        destination: '/',
        permanent: true,
      },
      {
        source: '/wp-admin/:path*',
        destination: '/',
        permanent: true,
      },
      {
        source: '/rest/oauth2-credential/callback',
        destination: '/',
        permanent: true,
      },
      // 7. Affiliate Link Cloaking: Managed dynamically by app/go/[slug]/route.ts (HTTP 307 + Telemetry + SEO noindex)
      // 404 / Legacy Internal Link Safeguard Redirects
      {
        source: '/services/-architecture/:path*',
        destination: '/services/',
        permanent: true,
      },
      {
        source: '/services/-architecture',
        destination: '/services/',
        permanent: true,
      },
      {
        source: '/services/headless/:path*',
        destination: '/services/headless-architecture/',
        permanent: true,
      },
      {
        source: '/services/headless',
        destination: '/services/headless-architecture/',
        permanent: true,
      },
      {
        source: '/blog/category/learn-automation-in-30-days/:path*',
        destination: '/blog/category/30-days-of-n8n-automation/',
        permanent: true,
      },
      {
        source: '/blog/category/learn-automation-in-30-days',
        destination: '/blog/category/30-days-of-n8n-automation/',
        permanent: true,
      },
      {
        source: '/blog/self-healing-n8n-automation-architecture/:path*',
        destination: '/blog/n8n-global-error-handling/',
        permanent: true,
      },
      {
        source: '/blog/self-healing-n8n-automation-architecture',
        destination: '/blog/n8n-global-error-handling/',
        permanent: true,
      },
      {
        source: '/blog/lusha-vs-apollo-contact-enrichment-n8n-api/:path*',
        destination: '/blog/apollo-vs-lusha-vs-aisdr-comparison/',
        permanent: true,
      },
      {
        source: '/blog/lusha-vs-apollo-contact-enrichment-n8n-api',
        destination: '/blog/apollo-vs-lusha-vs-aisdr-comparison/',
        permanent: true,
      },
      {
        source: '/blog/automate-trainual-sops-n8n-api-onboarding/:path*',
        destination: '/blog/trainual-alternatives-active-agency-sop-engine/',
        permanent: true,
      },
      {
        source: '/blog/automate-trainual-sops-n8n-api-onboarding',
        destination: '/blog/trainual-alternatives-active-agency-sop-engine/',
        permanent: true,
      },
      {
        source: '/blog/manychat-instagram-dm-funnel-architecture/:path*',
        destination: '/blog/manychat-to-n8n-integration-lead-scoring/',
        permanent: true,
      },
      {
        source: '/blog/manychat-instagram-dm-funnel-architecture',
        destination: '/blog/manychat-to-n8n-integration-lead-scoring/',
        permanent: true,
      },
      {
        source: '/blog/dify-n8n-integration-self-hosted-ai-agent/:path*',
        destination: '/blog/dify-ai-workflow-orchestration-vs-n8n-ai-agent-nodes/',
        permanent: true,
      },
      {
        source: '/blog/dify-n8n-integration-self-hosted-ai-agent',
        destination: '/blog/dify-ai-workflow-orchestration-vs-n8n-ai-agent-nodes/',
        permanent: true,
      },
      {
        source: '/case-studies/tempmail10min-seo-audit/:path*',
        destination: '/blog/tempmail10min-seo-case-study/',
        permanent: true,
      },
      {
        source: '/case-studies/tempmail10min-seo-audit',
        destination: '/blog/tempmail10min-seo-case-study/',
        permanent: true,
      },
      {
        source: '/blog/tempmail10min-seo-audit/:path*',
        destination: '/blog/tempmail10min-seo-case-study/',
        permanent: true,
      },
      {
        source: '/blog/tempmail10min-seo-audit',
        destination: '/blog/tempmail10min-seo-case-study/',
        permanent: true,
      },
      {
        source: '/blog/tempmail10min-technical-seo/:path*',
        destination: '/blog/tempmail10min-seo-case-study/',
        permanent: true,
      },
      {
        source: '/blog/tempmail10min-technical-seo',
        destination: '/blog/tempmail10min-seo-case-study/',
        permanent: true,
      },
      // Deep-audit consolidation redirects (2026-09-25): merged clone posts -> canonical pillars
      {
        source: '/blog/scaling-qdrant-vector-database-to-10-million-embeddings/:path*',
        destination: '/blog/the-ultimate-2026-self-hosted-ai-stack-vultr-qdrant-dify-n8n/',
        permanent: true,
      },
      {
        source: '/blog/scaling-qdrant-vector-database-to-10-million-embeddings',
        destination: '/blog/the-ultimate-2026-self-hosted-ai-stack-vultr-qdrant-dify-n8n/',
        permanent: true,
      },
      {
        source: '/blog/self-hosted-qdrant-cluster-vultr-docker-sop/:path*',
        destination: '/blog/the-ultimate-2026-self-hosted-ai-stack-vultr-qdrant-dify-n8n/',
        permanent: true,
      },
      {
        source: '/blog/self-hosted-qdrant-cluster-vultr-docker-sop',
        destination: '/blog/the-ultimate-2026-self-hosted-ai-stack-vultr-qdrant-dify-n8n/',
        permanent: true,
      },
      {
        source: '/blog/n8n-ai-agent-memory-persistence-qdrant-vector-store/:path*',
        destination: '/blog/n8n-vector-store-memory-management-production-guide/',
        permanent: true,
      },
      {
        source: '/blog/n8n-ai-agent-memory-persistence-qdrant-vector-store',
        destination: '/blog/n8n-vector-store-memory-management-production-guide/',
        permanent: true,
      },
      {
        source: '/blog/apollo-to-brevo-n8n-pipeline-guide/:path*',
        destination: '/blog/apollo-n8n-outreach/',
        permanent: true,
      },
      {
        source: '/blog/apollo-to-brevo-n8n-pipeline-guide',
        destination: '/blog/apollo-n8n-outreach/',
        permanent: true,
      },
      // Phase 3 O6 (2026-12-02): Apollo posts merged into the keeper
      // /blog/apollo-n8n-outreach/ — Brevo/outbound + enrichment angles folded in.
      {
        source: '/blog/apollo-brevo-n8n-outbound-pipeline/:path*',
        destination: '/blog/apollo-n8n-outreach/',
        permanent: true,
      },
      {
        source: '/blog/apollo-brevo-n8n-outbound-pipeline',
        destination: '/blog/apollo-n8n-outreach/',
        permanent: true,
      },
      {
        source: '/blog/n8n-apollo-lead-enrichment-pipeline/:path*',
        destination: '/blog/apollo-n8n-outreach/',
        permanent: true,
      },
      {
        source: '/blog/n8n-apollo-lead-enrichment-pipeline',
        destination: '/blog/apollo-n8n-outreach/',
        permanent: true,
      },
      {
        source: '/blog/aisdr-vs-human-sdr-unit-economics-benchmark/:path*',
        destination: '/blog/aisdr-vs-human-sdr-performance-teardown/',
        permanent: true,
      },
      {
        source: '/blog/aisdr-vs-human-sdr-unit-economics-benchmark',
        destination: '/blog/aisdr-vs-human-sdr-performance-teardown/',
        permanent: true,
      },
    ];
  },
  async rewrites() {
    return [
      {
        source: '/vault/',
        destination: '/store/',
      },
    ];
  },
  async headers() {
    const isDev = process.env.NODE_ENV === 'development';

    const cspHeader = `
        default-src 'self';
        script-src 'self' 'unsafe-inline' 'unsafe-eval' https://www.googletagmanager.com https://analytics.ahrefs.com https://static.cloudflareinsights.com;
        style-src 'self' 'unsafe-inline' https://fonts.googleapis.com;
        img-src 'self' data: https://whoisalfaz.me https://www.googletagmanager.com https://cdn.sanity.io;
        font-src 'self' https://fonts.gstatic.com data:;
        connect-src 'self' https://pagespeedonline.googleapis.com https://*.google-analytics.com https://www.google-analytics.com https://*.analytics.google.com https://analytics.ahrefs.com https://cloudflareinsights.com https://*.sanity.io;
        frame-src 'self';
        object-src 'none';
        ${isDev ? '' : 'upgrade-insecure-requests;'}
    `.replace(/\s{2,}/g, ' ').trim();

    const securityHeaders = [
      { key: 'Content-Security-Policy', value: cspHeader },
      { key: 'X-Content-Type-Options', value: 'nosniff' },
      { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
      { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
      { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
    ];

    // HSTS should only be sent in production — it forces HTTPS which breaks localhost
    if (!isDev) {
      securityHeaders.push({
        key: 'Strict-Transport-Security',
        value: 'max-age=63072000; includeSubDomains; preload',
      });
    }

    // /audit/embed/ is the one route opened to framing, for
    // https://fasttools.me only: same security headers, but no
    // X-Frame-Options and a CSP ancestor directive naming that origin.
    // The general rule below excludes this exact path only (not
    // /audit/embedded… or /audit/embed/<anything>), so the rest of the
    // site — /audit/ included — keeps X-Frame-Options: SAMEORIGIN.
    const embedSecurityHeaders = securityHeaders
      .filter((header) => header.key !== 'X-Frame-Options')
      .map((header) =>
        header.key === 'Content-Security-Policy'
          ? {
              ...header,
              value: `${cspHeader} frame-ancestors https://fasttools.me;`,
            }
          : header,
      );

    return [
      {
        source: '/((?!api|_next|studio|go|audit/embed/?$).*)',
        headers: [
          ...securityHeaders,
          {
            key: 'Cache-Control',
            value: 'public, max-age=0, s-maxage=86400, stale-while-revalidate=86400',
          },
        ],
      },
      {
        // :path(embed/?) matches /audit/embed and /audit/embed/ only —
        // not /audit/embedded, /audit/embed/<nested> or a double slash —
        // so the no-slash redirect carries the embed headers too.
        source: '/audit/:path(embed/?)',
        headers: [
          ...embedSecurityHeaders,
          {
            key: 'Cache-Control',
            value: 'public, max-age=0, s-maxage=86400, stale-while-revalidate=86400',
          },
        ],
      },
      {
        source: '/blog/:path*',
        headers: [
          ...securityHeaders,
          {
            key: 'Cache-Control',
            value: 'public, max-age=3600, s-maxage=604800, stale-while-revalidate=86400',
          },
        ],
      },
      {
        source: '/go/:path*',
        headers: [
          {
            key: 'X-Robots-Tag',
            value: 'noindex, nofollow',
          },
        ],
      },
      {
        source: '/_next/static/:path*',
        headers: [
          {
            key: 'X-Robots-Tag',
            value: 'noindex',
          },
        ],
      },
    ];
  },
};

export default nextConfig;