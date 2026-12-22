import { getSanityPostSlugs } from '@/lib/sanity.client';
import { permanentRedirect } from 'next/navigation';

export const dynamicParams = false;
export const revalidate = false; // Fully static — use on-demand revalidation via /api/revalidate
export const dynamic = 'force-static';

export async function generateStaticParams() {
    // Statically build redirect pages for all active posts for maximum redirect speed
    return getSanityPostSlugs();
}

export default async function DynamicRootPage({ params }) {
    const { slug } = await params;

    // dynamicParams = false guarantees only generated slugs reach this page
    permanentRedirect(`/blog/${slug}/`);
}
