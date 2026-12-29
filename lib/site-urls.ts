import { getSanityPosts, getSanityCategories, normalizePostSlug } from '@/lib/sanity.client';
import { NON_CANONICAL_SLUGS } from '@/lib/seo-constants';
import { serviceData } from '@/lib/serviceData';

export const SITE_BASE_URL = 'https://whoisalfaz.me';

export const CORE_SITE_ROUTES = [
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
    '/claim-manychat-bonus/',
] as const;

const EXCLUDED_LEGACY_POST_SLUGS = new Set([
    'outstanding-ideas-for-b2b-lead-generation',
    'outstanding-ideas-for-b2b-lead-capture',
]);

const EXCLUDED_CATEGORY_SLUGS = new Set([
    'learn-automation-in-30-days',
]);

export function ensureTrailingSlash(url: string): string {
    return url.endsWith('/') ? url : `${url}/`;
}

export interface CanonicalPostEntry {
    slug: string;
    url: string;
    title: string;
    description?: string;
    date: string;
    modified?: string;
}

export interface CanonicalCategoryEntry {
    slug: string;
    url: string;
    count: number;
}

export interface CanonicalSiteData {
    baseUrl: string;
    coreRoutes: readonly string[];
    serviceSlugs: string[];
    posts: CanonicalPostEntry[];
    categories: CanonicalCategoryEntry[];
    allUrls: string[];
}

export function buildCanonicalSiteData(
    rawPosts: any[],
    rawCategories: any[]
): CanonicalSiteData {
    const serviceSlugs = Object.keys(serviceData).filter((slug) => slug !== 'technical-seo');

    const seenPostUrls = new Set<string>();
    const posts: CanonicalPostEntry[] = [];

    for (const post of rawPosts || []) {
        const originalSlug = post?.rawSlug ?? post?.slug?.current;
        if (!originalSlug) continue;

        if (
            EXCLUDED_LEGACY_POST_SLUGS.has(originalSlug) ||
            NON_CANONICAL_SLUGS.has(originalSlug)
        ) {
            continue;
        }

        const slug = normalizePostSlug(originalSlug);
        if (!slug || NON_CANONICAL_SLUGS.has(slug)) {
            continue;
        }

        const url = ensureTrailingSlash(`${SITE_BASE_URL}/blog/${slug}`);
        if (seenPostUrls.has(url)) continue;
        seenPostUrls.add(url);

        posts.push({
            slug,
            url,
            title: post.title || '',
            description: post.description || '',
            date: post.date,
            modified: post.modified,
        });
    }

    const categories: CanonicalCategoryEntry[] = (rawCategories || [])
        .filter(
            (cat: any) =>
                cat?.slug?.current &&
                cat.count > 0 &&
                !EXCLUDED_CATEGORY_SLUGS.has(cat.slug.current)
        )
        .map((cat: any) => ({
            slug: cat.slug.current,
            url: ensureTrailingSlash(`${SITE_BASE_URL}/blog/category/${cat.slug.current}`),
            count: cat.count,
        }));

    const coreUrls = CORE_SITE_ROUTES.map((route) =>
        ensureTrailingSlash(`${SITE_BASE_URL}${route}`)
    );
    const serviceUrls = serviceSlugs.map((slug) =>
        ensureTrailingSlash(`${SITE_BASE_URL}/services/${slug}`)
    );

    const allUrls = [
        ...coreUrls,
        ...serviceUrls,
        ...posts.map((p) => p.url),
        ...categories.map((c) => c.url),
    ];

    return {
        baseUrl: SITE_BASE_URL,
        coreRoutes: CORE_SITE_ROUTES,
        serviceSlugs,
        posts,
        categories,
        allUrls,
    };
}

export async function getCanonicalSiteData(): Promise<CanonicalSiteData> {
    const [rawPosts, rawCategories] = await Promise.all([
        getSanityPosts().catch((err) => {
            console.error('[site-urls] Failed to fetch blog posts from Sanity:', err);
            throw err;
        }),
        getSanityCategories().catch((err) => {
            console.error('[site-urls] Failed to fetch categories from Sanity:', err);
            throw err;
        }),
    ]);

    return buildCanonicalSiteData(rawPosts, rawCategories);
}
