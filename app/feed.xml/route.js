import { getSanityPosts } from '@/lib/sanity.client';
import { NON_CANONICAL_SLUGS } from '@/lib/seo-constants';

export const revalidate = 86400;

const escapeXml = (unsafe) => {
    return unsafe.replace(/[<>&'"]/g, (c) => {
        switch (c) {
            case '<': return '&lt;';
            case '>': return '&gt;';
            case '&': return '&amp;';
            case '\'': return '&apos;';
            case '"': return '&quot;';
        }
    });
};

export async function GET() {
    const rawPosts = await getSanityPosts();
    const posts = (rawPosts || []).filter(
        (post) => post?.slug?.current && !NON_CANONICAL_SLUGS.has(post.slug.current)
    );
    const baseUrl = 'https://whoisalfaz.me';
    const latest = posts.reduce((max, post) => Math.max(max, new Date(post.modified || post.date).getTime() || 0), 0);
    const lastBuildDate = new Date(latest || 0).toUTCString();

    let rss = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>Alfaz Mahmud Rizve | Blog</title>
    <link>${baseUrl}</link>
    <description>Insights on AI Automation, Business Growth, and Technical SEO.</description>
    <language>en-us</language>
    <lastBuildDate>${lastBuildDate}</lastBuildDate>
    <atom:link href="${baseUrl}/feed.xml" rel="self" type="application/rss+xml" />`;

    posts.forEach((post) => {
        const link = `${baseUrl}/blog/${post.slug.current}/`;
        rss += `
    <item>
      <title>${escapeXml(post.title)}</title>
      <link>${link}</link>
      <guid>${link}</guid>
      <pubDate>${new Date(post.date).toUTCString()}</pubDate>
      <description>${escapeXml(post.description || '')}</description>
    </item>`;
    });

    rss += `
  </channel>
</rss>`;

    return new Response(rss, {
        headers: {
            'Content-Type': 'text/xml',
            'Cache-Control': 'public, s-maxage=86400',
        },
    });
}
