import { MetadataRoute } from 'next';
import { getSanityPosts, getSanityCategories } from '@/lib/sanity.client';
import { serviceData } from '@/lib/serviceData';
import { NON_CANONICAL_SLUGS } from '@/lib/seo-constants';

// Cache the sitemap for 24 hours to avoid cold Sanity CDN hits on every Googlebot crawl.
// Without this, each Googlebot fetch re-runs the async Sanity queries live, causing
// "Temporary processing error" if Sanity is slow or returning a non-200 at that moment.
export const revalidate = 86400; // 24 hours — sitemap only needs daily regeneration

interface SanityPost {
    slug: { current: string };
    date: string;
    modified?: string;
}

// 5 High-Impact Diamond Posts for Maximum Search Authority & Crawl Prioritization
const DIAMOND_POST_SLUGS = new Set([
    'screaming-frog-alternatives-free-seo-audit-tools',
    'manychat-pricing-2026',
    'dify-ai-workflow-orchestration-vs-n8n-ai-agent-nodes',
    'ai-automation-agency-business-model',
    'pinecone-vs-qdrant-vultr-benchmark',
]);

interface SanityCategory {
    slug: { current: string };
    count: number;
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
    const baseUrl = 'https://whoisalfaz.me';

    // Last genuine change per route from git log on main and Sanity content updates.
    // Verified genuine /store/ change on 2026-12-02 (copy expanded); undated routes fall back cleanly.
    const ROUTE_LAST_MODIFIED: Record<string, string> = {
        '/': '2026-11-16T13:08:19+06:00',
        '/about/': '2026-11-16T13:08:19+06:00',
        '/portfolio/': '2026-10-02T22:24:10+06:00',
        '/store/': '2026-12-02T07:22:00.000Z',
        '/blog/': '2026-11-26T22:26:12+06:00',
        '/blog/30-days-of-n8n/': '2026-10-23T12:30:42+06:00',
        '/case-studies/': '2026-10-02T22:24:10+06:00',
        '/contact/': '2026-10-02T22:24:10+06:00',
        '/services/': '2026-11-27T09:49:33+06:00',
        '/partners/': '2026-11-26T23:02:06+06:00',
        '/labs/': '2026-10-02T22:24:10+06:00',
        '/labs/roi/': '2026-10-02T22:24:10+06:00',
        '/audit/': '2026-10-02T22:24:10+06:00',
        '/terms/': '2026-10-02T22:24:10+06:00',
        '/privacy-policy/': '2026-10-02T22:24:10+06:00',
        '/editorial-policy/': '2026-11-26T23:02:06+06:00',
        '/services/n8n-automation/': '2026-11-27T09:49:33+06:00',
        '/services/custom-full-stack/': '2026-11-27T09:49:33+06:00',
        '/services/headless-architecture/': '2026-11-27T09:49:33+06:00',
        '/services/growth-consulting/': '2026-11-27T09:49:33+06:00',
        '/services/seo-organic-growth/': '2026-11-27T09:49:33+06:00',
    };

    // 1. Static Routes (Core Pages)
    const coreRoutes = [
        '/',
        '/about/',
        '/portfolio/',
        '/store/',
        '/blog/',
        '/blog/30-days-of-n8n/',
        '/case-studies/',
        '/contact/',
        '/services/',
        '/partners/',
        '/labs/',
        '/labs/roi/',
        '/audit/',
        '/terms/',
        '/privacy-policy/',
        '/editorial-policy/',
    ].map((route) => ({
        url: route === '/' ? `${baseUrl}/` : `${baseUrl}${route}`,
        lastModified: new Date(ROUTE_LAST_MODIFIED[route] ?? '2026-12-02T07:22:00.000Z'),
        changeFrequency: 'weekly' as const,
        priority: route === '/' ? 1 : 0.8,
    }));

    // 2. Dynamic Service Pages (only canonical slugs)
    const serviceSlugs = Object.keys(serviceData).filter((slug) => slug !== 'technical-seo');
    const serviceRoutes = serviceSlugs.map((slug) => ({
        url: `${baseUrl}/services/${slug}/`,
        lastModified: new Date(ROUTE_LAST_MODIFIED[`/services/${slug}/`] ?? '2026-12-02T07:22:00.000Z'),
        changeFrequency: 'monthly' as const,
        priority: 0.8,
    }));

    // 3. Dynamic Blog Posts — fallback to [] if Sanity is unavailable
    let posts: SanityPost[] = [];
    try {
        posts = await getSanityPosts();
    } catch (err) {
        console.error('[sitemap] Failed to fetch blog posts from Sanity:', err);
    }
    const seenBlogUrls = new Set<string>();
    const blogRoutes: MetadataRoute.Sitemap = [];

    for (const post of posts) {
        let slug = post.slug?.current;
        if (!slug) continue;

        // Exclude legacy slugs that redirect to /blog/
        if (slug === 'outstanding-ideas-for-b2b-lead-generation' || slug === 'outstanding-ideas-for-b2b-lead-capture') {
            continue;
        }

        // Exclude slugs that have canonical overrides to ensure only self-referencing canonicals are in sitemap
        if (NON_CANONICAL_SLUGS.has(slug)) {
            continue;
        }

        // Map legacy slugs to active slugs
        if (slug === 'outstanding-ideas-for-youtube-shorts') {
            slug = 'automated-youtube-shorts-generator';
        } else if (slug === 'outstanding-ideas-for-saas-mvps') {
            slug = 'build-personal-ai-assistant';
        }

        const url = `${baseUrl}/blog/${slug}/`;
        if (seenBlogUrls.has(url)) {
            continue;
        }
        seenBlogUrls.add(url);

        const isDiamond = DIAMOND_POST_SLUGS.has(slug);
        blogRoutes.push({
            url,
            lastModified: new Date(post.modified || post.date || new Date().toISOString()),
            changeFrequency: 'weekly' as const,
            priority: isDiamond ? 1.0 : 0.7,
        });
    }

    // 4. Dynamic Blog Categories — fallback to [] if Sanity is unavailable
    let categories: SanityCategory[] = [];
    try {
        categories = await getSanityCategories();
    } catch (err) {
        console.error('[sitemap] Failed to fetch categories from Sanity:', err);
    }
    const CATEGORY_LAST_MODIFIED: Record<string, string> = {
        'tool-comparisons': '2026-11-20T10:00:00.000Z',
        'n8n-automation': '2026-11-21T16:00:00.000Z',
        '30-days-of-n8n-automation': '2026-11-01T00:00:00.000Z',
        'automation-tools': '2026-12-01T10:00:00.000Z',
        'ai-content-systems': '2026-11-24T10:00:00.000Z',
        'revops-architecture': '2026-10-09T20:23:39.875Z',
        'ai-lead-generation': '2026-07-25T13:20:00.000Z',
        'seo-optimization': '2026-12-04T10:00:00.000Z',
        'architecture-teardowns': '2026-11-27T10:00:00.000Z',
    };
    const categoryRoutes = categories
        .filter((cat) => cat.slug?.current && cat.count > 0 && cat.slug.current !== 'learn-automation-in-30-days')
        .map((cat) => ({
            url: `${baseUrl}/blog/category/${cat.slug.current}/`,
            lastModified: new Date(CATEGORY_LAST_MODIFIED[cat.slug.current] ?? '2026-12-02T07:22:00.000Z'),
            changeFrequency: 'weekly' as const,
            priority: 0.6,
        }));

    return [...coreRoutes, ...serviceRoutes, ...blogRoutes, ...categoryRoutes];
}

