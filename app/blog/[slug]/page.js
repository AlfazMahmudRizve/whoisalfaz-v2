import { Suspense } from 'react';
import { getSanityPosts, getSanityPostBySlug, getSanityCategories, sanityImageUrl } from '@/lib/sanity.client';
import { generateUnifiedArticleGraph } from '@/lib/seo-schema';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowLeft, Calendar, Clock } from 'lucide-react';
import TableOfContents from '@/components/TableOfContents';
import NewsletterForm from '@/components/NewsletterForm';
import CodeBlock from '@/components/CodeBlock';
import Callout from '@/components/Callout';
import ShareButtons from '@/components/ShareButtons';
import BlogImage from '@/components/BlogImage';
import StepList from '@/components/StepList';
import SearchWidget from '@/components/SearchWidget';
import DeployingTheStacks from '@/components/DeployingTheStacks';
import WhopProductCard from '@/components/WhopProductCard';
import SeriesNavigation from '@/components/SeriesNavigation';
import ManyChatSummitBanner from '@/components/ManyChatSummitBanner';
import { MDXRemote } from 'next-mdx-remote/rsc';
import rehypeRaw from 'rehype-raw';
import remarkGfm from 'remark-gfm';
import Breadcrumbs from '@/components/Breadcrumbs';
import { CANONICAL_OVERRIDES } from '@/lib/seo-constants';

export const dynamicParams = false;
export const revalidate = false; // Fully static — use on-demand revalidation via /api/revalidate


export async function generateStaticParams() {
  const posts = await getSanityPosts();
  return posts.map((post) => ({
    slug: post.slug.current,
  }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const post = await getSanityPostBySlug(slug);

  if (!post) {
    return {
      title: 'Post Not Found',
      description: 'The requested article could not be loaded at this time.',
    };
  }

  let rawTitle = post.seoTitle;
  if (!rawTitle || rawTitle === post.title) {
    const titleText = post.title || '';
    const hasYearOrGuide = /2026|blueprint|guide/i.test(titleText);
    if (titleText.length <= 48) {
      rawTitle = `${titleText} | Alfaz`;
    } else if (hasYearOrGuide) {
      rawTitle = titleText;
    } else {
      rawTitle = `${titleText} (2026 Guide)`;
    }
  }

  const cleanTruncateDesc = (str, maxLen = 155) => {
    if (!str || str.length <= maxLen) return str;
    const sliced = str.slice(0, maxLen);
    const lastSpace = sliced.lastIndexOf(' ');
    const trimmed = (lastSpace > 0 ? sliced.slice(0, lastSpace) : sliced).trim();
    return trimmed.endsWith('.') ? trimmed : `${trimmed}.`;
  };

  // Full title, untruncated: the old 60-char cleanTruncate cut long
  // titles mid-phrase in <title>/og:title/twitter:title (e.g.
  // ai-readiness-audit ended at "Machine-Readability,"). A distinct
  // seoTitle is used as authored; derived titles keep the suffix
  // logic above. Search engines may shorten display, but the served
  // metadata carries the complete title.
  const finalTitle = rawTitle;
  const rawDesc = post.seoDescription || post.description || '';
  const finalDesc = cleanTruncateDesc(rawDesc, 155);
  const canonicalUrl = CANONICAL_OVERRIDES[slug] || `https://whoisalfaz.me/blog/${slug}/`;

  const rawOgImage = post.image || '/featured-image.png';
  const ogImageUrl = rawOgImage.startsWith('http')
    ? rawOgImage
    : `https://whoisalfaz.me${rawOgImage.startsWith('/') ? '' : '/'}${rawOgImage}`;

  return {
    title: finalTitle,
    description: finalDesc,
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      title: finalTitle,
      description: finalDesc,
      url: canonicalUrl,
      type: 'article',
      publishedTime: post.date ? new Date(post.date).toISOString() : undefined,
      authors: ['Alfaz Mahmud Rizve'],
      section: post.categories?.[0] || 'Technology',
      images: [
        {
          url: ogImageUrl,
          width: 1200,
          height: 630,
          alt: finalTitle,
        },
      ],
    },
    // Per-article Twitter card — overrides the global site-level twitter defaults in layout.tsx
    twitter: {
      card: 'summary_large_image',
      creator: '@whois_alfaz',
      title: finalTitle,
      description: finalDesc,
      images: [ogImageUrl],
    },
  };
}

export default async function Post({ params }) {
  const { slug } = await params;
  const post = await getSanityPostBySlug(slug);
  const posts = await getSanityPosts();
  const rawCategories = await getSanityCategories();
  const defaultRequiredCategories = [
    { name: "AI Content Systems", slug: { current: "ai-content-systems" } },
    { name: "30 Days of n8n Automation", slug: { current: "30-days-of-n8n-automation" } }
  ];
  const categories = [...(rawCategories || [])];
  defaultRequiredCategories.forEach(req => {
    if (!categories.some(c => c.slug?.current === req.slug.current)) {
      categories.push(req);
    }
  });

  const recentPosts = posts.filter(p => p.slug.current !== slug).slice(0, 5);

  const currentIndex = posts.findIndex(p => p.slug.current === slug);
  const nextPost = currentIndex > 0 ? posts[currentIndex - 1] : null;
  const prevPost = currentIndex !== -1 && currentIndex < posts.length - 1 ? posts[currentIndex + 1] : null;

  if (!post) {
    // Return a strict 404 to explicitly drop dead/missing legacy URLs from Google's index, solving the duplicate content soft-404 issue.
    notFound();
  }

  // Convert Sanity PortableText array blocks or string MDX to clean Markdown for MDXRemote
  const portableTextToMarkdown = (body) => {
    if (!body) return '';
    if (typeof body === 'string') return body;
    if (!Array.isArray(body)) return '';

    return body.map(block => {
      if (!block) return '';

      // Handle Code Blocks
      if (block._type === 'code' || block.style === 'code') {
        const lang = block.language || block.lang || '';
        const codeText = block.code || (block.children ? block.children.map(c => c.text).join('') : '');
        return `\`\`\`${lang}\n${codeText}\n\`\`\`\n\n`;
      }

      // Handle Standard Blocks (headings, paragraphs, lists, blockquotes)
      if (block._type === 'block') {
        let markDefsMap = {};
        if (Array.isArray(block.markDefs)) {
          block.markDefs.forEach(def => {
            if (def && def._key) markDefsMap[def._key] = def;
          });
        }

        let inlineText = '';
        if (Array.isArray(block.children)) {
          inlineText = block.children.map(child => {
            let text = child.text || '';
            if (Array.isArray(child.marks)) {
              child.marks.forEach(markKey => {
                if (markKey === 'bold') {
                  text = `**${text}**`;
                } else if (markKey === 'italic') {
                  text = `*${text}*`;
                } else if (markKey === 'code') {
                  text = `\`${text}\``;
                } else if (markDefsMap[markKey]) {
                  const def = markDefsMap[markKey];
                  if (def._type === 'link' && def.href) {
                    text = `[${text}](${def.href})`;
                  }
                }
              });
            }
            return text;
          }).join('');
        }

        const style = block.style || 'normal';
        if (style === 'h1') return `# ${inlineText}\n\n`;
        if (style === 'h2') return `## ${inlineText}\n\n`;
        if (style === 'h3') return `### ${inlineText}\n\n`;
        if (style === 'h4') return `#### ${inlineText}\n\n`;
        if (style === 'blockquote') return `> ${inlineText}\n\n`;
        if (block.listItem === 'bullet') return `* ${inlineText}\n`;
        if (block.listItem === 'number') return `1. ${inlineText}\n`;

        return `${inlineText}\n\n`;
      }

      return '';
    }).join('');
  };

  const contentMarkdown = portableTextToMarkdown(post.body);

  // Calculate read time safely
  const getWordCount = (text) => {
    if (!text) return 0;
    return text.split(/\s+/g).filter(Boolean).length;
  };

  const wordCount = getWordCount(contentMarkdown);
  const readTime = Math.max(1, Math.ceil(wordCount / 200));

  const canonicalUrl = CANONICAL_OVERRIDES[slug] || `https://whoisalfaz.me/blog/${slug}/`;

  const primaryCategory = post.categories?.[0] || 'Technology';
  const categorySlug = primaryCategory.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
  const breadcrumbItems = [
    { name: 'Blog', url: '/blog/' },
    { name: primaryCategory, url: `/blog/category/${categorySlug}/` },
    { name: post.seoTitle || post.title, url: canonicalUrl },
  ];

  const unifiedSchemaGraph = generateUnifiedArticleGraph({
    title: post.seoTitle || post.title,
    description: post.seoDescription || post.description,
    slug,
    canonicalUrl,
    datePublished: post.date,
    dateModified: post.modified || post.date,
    image: post.image,
    category: primaryCategory,
    categories: post.categories,
    wordCount,
    markdownContent: contentMarkdown,
    schemaMarkup: post.schemaMarkup,
  });

  return (
    <article className="min-h-screen bg-slate-50 dark:bg-[#0a0a0a] transition-colors duration-300 selection:bg-teal-500/30 selection:text-teal-900 dark:selection:text-teal-200 pb-20 pt-24">

      {/* AMBIENT GLOWS */}
      <div className="fixed top-0 left-0 w-full h-[500px] bg-gradient-to-b from-teal-500/5 to-transparent dark:from-teal-900/10 dark:to-transparent -z-10 transition-colors duration-300" />

      {/* Unified Schema.org Interconnected Entity Graph (WebSite, Person, Organization, WebPage, BreadcrumbList, TechArticle, FAQPage) */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(unifiedSchemaGraph),
        }}
      />

      {/* --- HERO SECTION: HEADER CARD --- */}
      <header className="max-w-7xl mx-auto px-6 mb-10 animate-in fade-in slide-in-from-bottom-8 duration-1000">

        {/* Navigation Bar: Breadcrumbs & Back Link */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
          <Breadcrumbs items={breadcrumbItems} className="mb-0" />
          <Link href="/blog/" prefetch={false} className="inline-flex items-center gap-2 text-slate-500 font-bold uppercase tracking-widest hover:text-slate-900 dark:hover:text-white transition-colors text-xs group">
            <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform" /> Back to Library
          </Link>
        </div>

        <div className="bg-white dark:bg-gradient-to-br dark:from-slate-900 dark:via-[#0f172a] dark:to-slate-900 border border-slate-200 dark:border-white/10 rounded-[3rem] p-8 md:p-12 relative overflow-hidden shadow-2xl dark:shadow-xl transition-colors duration-300">

          {/* Decorative Blur */}
          <div className="absolute top-0 right-0 w-64 h-64 bg-teal-500/10 dark:bg-teal-500/10 rounded-full blur-[100px] -mr-16 -mt-16 pointer-events-none" />

          <div className="relative z-10 max-w-4xl">
            {/* Meta Badges */}
            <div className="flex gap-3 mb-8">
              <span className="px-4 py-1.5 rounded-lg bg-teal-50 dark:bg-teal-500/10 border border-teal-100 dark:border-teal-500/20 text-teal-600 dark:text-teal-400 text-[10px] font-black uppercase tracking-widest shadow-sm dark:shadow-none">
                Tech Deep Dive
              </span>
              <span className="px-4 py-1.5 rounded-lg bg-purple-50 dark:bg-purple-500/10 border border-purple-100 dark:border-purple-500/20 text-purple-600 dark:text-purple-400 text-[10px] font-black uppercase tracking-widest shadow-sm dark:shadow-none">
                Engineering
              </span>
            </div>

            <h1 className="text-4xl md:text-5xl lg:text-6xl font-black text-slate-900 dark:text-white mb-8 leading-[1.1] tracking-tight uppercase text-balance">
              {post.title}
            </h1>

            {/* Author & Meta Grid */}
            <div className="flex flex-wrap items-center gap-8 text-[13px] font-bold uppercase tracking-widest text-slate-500 dark:text-slate-400 mt-14 pb-2">

              <Link href="/about/" className="flex items-center gap-4 group cursor-pointer hover:bg-slate-100 dark:hover:bg-white/5 p-2 -m-2 rounded-xl transition-colors">
                <div className="w-14 h-14 rounded-full bg-slate-100 dark:bg-slate-800 p-0.5 ring-2 ring-slate-200 dark:ring-white/10 group-hover:ring-teal-500/50 transition-all">
                  <div className="w-full h-full rounded-full overflow-hidden relative">
                    <Image src="/profile.webp" alt="Alfaz Mahmud Rizve" fill sizes="56px" className="object-cover" />
                  </div>
                </div>
                <div className="leading-tight">
                  <div className="text-slate-900 dark:text-white font-black text-[15px] group-hover:text-teal-600 dark:group-hover:text-teal-400 transition-colors">Alfaz Mahmud Rizve</div>
                  <div className="text-[11px] text-slate-400 dark:text-slate-500">@whois_alfaz</div>
                </div>
              </Link>

              <div className="h-10 w-px bg-slate-200 dark:bg-white/10 hidden sm:block" />

              <div className="flex items-center gap-2.5">
                <Calendar size={18} />
                <span>{new Date(post.date).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}</span>
              </div>

              {post.modified && (new Date(post.modified).getTime() - new Date(post.date).getTime() > 86400000) && (
                <>
                  <div className="h-10 w-px bg-slate-200 dark:bg-white/10 hidden sm:block" />
                  <div className="flex items-center gap-2 text-teal-600 dark:text-teal-400 font-bold lowercase tracking-normal">
                    <span className="w-2 h-2 rounded-full bg-teal-500 animate-pulse" />
                    <span>Updated {new Date(post.modified).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</span>
                  </div>
                </>
              )}

              <div className="h-10 w-px bg-slate-200 dark:bg-white/10 hidden sm:block" />

              <div className="flex items-center gap-2.5">
                <Clock size={18} />
                <span>{readTime} min read</span>
              </div>

            </div>
          </div>
        </div>

        {/* FEATURED IMAGE (Wide & Rounded) */}
        {post.image && (
          <div className="mt-8 relative w-full aspect-[21/9] rounded-[2.5rem] overflow-hidden border border-slate-200 dark:border-white/10 shadow-xl group bg-white dark:bg-[#0a0a0a]">
            <Image
              src={sanityImageUrl(post.image, 1600)}
              alt={post.title}
              fill
              unoptimized
              sizes="(max-width: 768px) 100vw, 1200px"
              className="object-cover transition-transform duration-1000 group-hover:scale-105"
              priority
            />
            {/* Image Overlay Gradient */}
            <div className="absolute inset-0 bg-gradient-to-t from-slate-900/40 dark:from-[#0a0a0a] via-transparent to-transparent opacity-60" />
          </div>
        )}
      </header>

      {/* --- SERIES NAVIGATION (Part X of Y) --- */}
      <SeriesNavigation currentPost={post} allPosts={posts} />


      {/* --- MAIN LAYOUT GRID (Left TOC, Center Content, Right Sidebar) --- */}
      <div className="max-w-[90rem] mx-auto px-6 grid grid-cols-1 lg:grid-cols-[250px_1fr] xl:grid-cols-[250px_1fr_300px] gap-10 xl:gap-16 relative items-start">

        {/* LEFT COLUMN: TABLE OF CONTENTS (Sticky) */}
        <div className="hidden lg:block sticky top-32 h-fit">
          <aside className="space-y-8">
            <div className="bg-white dark:bg-white/5 p-6 rounded-[2.5rem] border border-slate-200 dark:border-white/5 shadow-sm dark:shadow-none animate-in fade-in slide-in-from-left-8 duration-1000 delay-300 fill-mode-both">
              <div className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-[0.2em] mb-6 border-b border-slate-100 dark:border-white/5 pb-3">
                In this Article
              </div>
              <TableOfContents />
            </div>

            {/* SHARE AREA (Detached below TOC) */}
            <div className="bg-white dark:bg-white/5 p-6 rounded-[2.5rem] border border-slate-200 dark:border-white/5 shadow-sm dark:shadow-none animate-in fade-in slide-in-from-left-8 duration-1000 delay-500 fill-mode-both">
              <div className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-[0.2em] mb-6 border-b border-slate-100 dark:border-white/5 pb-3">
                Share
              </div>
              <ShareButtons />
            </div>

            {/* NEWSLETTER (Detached) */}
            <div className="animate-in fade-in slide-in-from-left-8 duration-1000 delay-700 fill-mode-both">
              <div className="p-8 rounded-[2rem] bg-slate-900 dark:bg-gradient-to-b dark:from-slate-900 dark:to-slate-950 border border-slate-800 dark:border-white/10 shadow-xl">
                <div className="text-white font-black uppercase tracking-tight mb-3 text-lg">Join the Inner Circle</div>
                <p className="text-xs text-slate-400 font-medium mb-6 leading-relaxed">Exclusive automation tips, directly to your inbox.</p>
                <NewsletterForm />
              </div>
            </div>
          </aside>
        </div>

        {/* RIGHT COLUMN: ARTICLE CONTENT */}
        <main className="min-w-0 w-full overflow-x-hidden animate-in fade-in slide-in-from-bottom-8 duration-1000 delay-300 fill-mode-both">

          <div className="
              prose prose-slate dark:prose-invert prose-lg max-w-none w-full
              prose-headings:text-slate-900 dark:prose-headings:text-white prose-headings:font-black prose-headings:uppercase prose-headings:tracking-tight
              prose-h2:text-3xl lg:prose-h2:text-4xl prose-h2:mt-24 prose-h2:mb-10
              prose-h3:text-2xl lg:prose-h3:text-3xl prose-h3:text-teal-600 dark:prose-h3:text-teal-400 prose-h3:mt-16 prose-h3:mb-8
              prose-p:mb-8 prose-p:leading-[1.8] prose-p:text-slate-600 dark:prose-p:text-slate-300 prose-p:font-medium
              prose-a:text-teal-600 dark:prose-a:text-blue-400 prose-a:underline prose-a:underline-offset-4 prose-a:decoration-2 prose-a:decoration-teal-500/40 dark:prose-a:decoration-blue-400/40 prose-a:font-bold hover:prose-a:text-teal-500 dark:hover:prose-a:text-blue-300 hover:prose-a:decoration-teal-500 dark:hover:prose-a:decoration-blue-400
              prose-img:max-w-4xl prose-img:mx-auto prose-img:rounded-[2rem] prose-img:shadow-xl prose-img:my-16 prose-img:border prose-img:border-slate-200 dark:prose-img:border-white/10
              prose-li:text-slate-600 dark:prose-li:text-slate-300 prose-li:mb-4 prose-li:leading-[1.8] prose-li:font-medium
              prose-strong:text-slate-900 dark:prose-strong:text-white
              prose-blockquote:border-l-4 prose-blockquote:border-teal-500 prose-blockquote:bg-teal-50 dark:prose-blockquote:bg-teal-950/20 prose-blockquote:px-8 prose-blockquote:py-6 prose-blockquote:rounded-r-2xl prose-blockquote:text-slate-700 dark:prose-blockquote:text-slate-200 prose-blockquote:font-medium prose-blockquote:shadow-sm dark:prose-blockquote:shadow-none
              prose-hr:my-16 prose-hr:border-slate-200 dark:prose-hr:border-white/10 prose-hr:w-full
            ">
            {/* Affiliate Disclosure */}
            {post.affiliates && post.affiliates.length > 0 && (
              <p className="text-slate-500 dark:text-slate-500 text-[13px] font-bold tracking-wide italic mb-10 border-l-4 border-slate-300 dark:border-slate-800 pl-6 py-3 bg-slate-100/50 dark:bg-slate-900/30 rounded-r-xl">
                This technical breakdown contains affiliate links. If you deploy this stack using my links, I earn a commission at no extra cost to you.
              </p>
            )}


            <MDXRemote
              source={contentMarkdown || ''}
              components={{
                a: ({ href, children, ...props }) => {
                  const isAffiliate = href && (href.startsWith('/go/') || href.includes('whoisalfaz.me/go/'));
                  if (isAffiliate) {
                    return (
                      <a href={href} rel="sponsored noopener noreferrer" target="_blank" {...props}>
                        {children}
                      </a>
                    );
                  }
                  const isExternal = href && (href.startsWith('http://') || href.startsWith('https://')) && !href.includes('whoisalfaz.me');
                  if (isExternal) {
                    return (
                      <a href={href} rel="noopener noreferrer" target="_blank" {...props}>
                        {children}
                      </a>
                    );
                  }
                  return (
                    <a href={href} {...props}>
                      {children}
                    </a>
                  );
                },
                hr: () => <hr className="wp-block-separator has-alpha-channel-opacity my-16 border-slate-200 dark:border-white/10 w-full" />,
                pre: CodeBlock,
                blockquote: Callout,
                img: BlogImage,
                ol: StepList,
                table: ({ children, ...props }) => (
                  <div className="overflow-x-auto my-10 rounded-2xl border border-slate-200 dark:border-white/10 shadow-sm bg-white/70 dark:bg-slate-900/50 backdrop-blur-sm">
                    <table className="w-full text-sm text-left border-collapse min-w-[600px] my-0" {...props}>{children}</table>
                  </div>
                ),
                thead: ({ children, ...props }) => (
                  <thead className="bg-slate-100/90 dark:bg-white/[0.06] text-slate-900 dark:text-white uppercase text-xs font-black tracking-wider border-b border-slate-200 dark:border-white/10" {...props}>{children}</thead>
                ),
                tbody: ({ children, ...props }) => (
                  <tbody className="divide-y divide-slate-200/80 dark:divide-white/10 font-medium text-slate-700 dark:text-slate-300" {...props}>{children}</tbody>
                ),
                tr: ({ children, ...props }) => (
                  <tr className="hover:bg-teal-500/[0.04] dark:hover:bg-white/[0.04] transition-colors even:bg-slate-50/50 dark:even:bg-white/[0.015]" {...props}>{children}</tr>
                ),
                th: ({ children, ...props }) => (
                  <th className="px-5 py-4 font-black uppercase text-xs tracking-wider text-slate-900 dark:text-white whitespace-nowrap" {...props}>{children}</th>
                ),
                td: ({ children, ...props }) => (
                  <td className="px-5 py-4 text-slate-700 dark:text-slate-300 text-sm leading-relaxed" {...props}>{children}</td>
                ),
                WhopProduct: WhopProductCard,
                ManyChatSummitBanner: ManyChatSummitBanner,
                InstagramSummit: ManyChatSummitBanner,
              }}
              options={{ mdxOptions: { format: 'md', remarkPlugins: [remarkGfm], rehypePlugins: [rehypeRaw] } }}
            />

            {/* ManyChat Instagram Summit 2026 Featured Promotion */}
            {(slug.includes('manychat') || slug.includes('instagram')) && (
              <ManyChatSummitBanner />
            )}

            {/* Downloadable Workflow Promo */}
            {(() => {
              const WORKFLOWS_BY_SLUG = {
                "lead-enrichment-with-n8n": {
                  title: "AI Lead Enrichment Pipeline",
                  description: "Production-ready n8n workflow template. Automate lead gathering, scoring, and CRM insertion.",
                  price: "$49",
                  checkoutUrl: "https://whop.com/checkout/plan_LAxinedkQYitE",
                  features: ["n8n JSON Workflow File", "Setup & Deployment Video Guide", "Lifetime Free Updates"]
                },
                "build-personal-ai-assistant": {
                  title: "RAG Knowledge Base Blueprint",
                  description: "Connect n8n to vector databases (Pinecone/Qdrant) for high-context semantic search and RAG.",
                  price: "$49",
                  checkoutUrl: "https://whop.com/checkout/plan_D71ZRfF5b5QXl",
                  features: ["Semantic Search n8n Template", "Vector Database Provisioning Guide", "Prompt Templates Included"]
                },
                "n8n-ai-receptionist": {
                  title: "Voice AI Sales Agent & Memory Buffer",
                  description: "Production-ready Voice AI and agent nodes to qualify leads, manage memory buffers, and update CRM.",
                  price: "$49",
                  checkoutUrl: "https://whop.com/checkout/plan_S50L0qOB3IvIp",
                  features: ["AI Voice & Memory Buffer Nodes", "Setup & API Key Provisioning Video", "Pre-configured System Prompts"]
                },
                "automate-personal-branding-with-n8n": {
                  title: "Autonomous Cold Email Machine",
                  description: "Deploy a fully automated outbound email prospecting machine utilizing n8n, Smartlead, and Instantly.",
                  price: "$49",
                  checkoutUrl: "https://whop.com/checkout/plan_1eHKseUiDbVb8",
                  features: ["Cold Outreach n8n Blueprint", "HTML Email Templates Collection", "12-Month Breakage Guarantee"]
                },
                "capture-n8n-lead-data-from-wordpress-elementor": {
                  title: "ManyChat Async Webhook Queue",
                  description: "High-throughput webhook queue template to handle viral social traffic without dropping webhook payloads.",
                  price: "$19",
                  checkoutUrl: "https://whop.com/checkout/plan_S7pBfJZkektqQ",
                  features: ["Async Webhook n8n Blueprint", "Webhook Retries & Error Catching", "Detailed Implementation Guide"]
                },
                "automated-email-follow-up-n8n-brevo": {
                  title: "Apollo-to-Brevo CRM Sync",
                  description: "Keep contact lists and marketing campaigns synchronized between Apollo.io prospecting and Brevo CRM.",
                  price: "$19",
                  checkoutUrl: "https://whop.com/checkout/plan_w9KXzqC4XWnnp",
                  features: ["Sync & Enrichment n8n Nodes", "Field Mapping SOP Guide", "Lifetime Support Access"]
                },
                "monday-com-automation-recipes-revops-2026": {
                  title: "monday.com RevOps Recipes (12-pack)",
                  description: "Get 12 battle-tested monday.com automation blueprints to handle lead statuses, assignments, and reporting.",
                  price: "$19",
                  checkoutUrl: "https://whop.com/checkout/plan_g3hMmwEx3CcCz",
                  features: ["12 monday.com Automation Recipes", "Implementation & Board Setup Video", "Custom Dashboards Blueprint"]
                },
                "n8n-google-analytics-4-pipeline": {
                  title: "Databox RevOps Dashboard Pipeline",
                  description: "Stream pipeline velocity, conversion metrics, and deal values straight to your Databox dashboards.",
                  price: "$19",
                  checkoutUrl: "https://whop.com/checkout/plan_UCPmOKMFlvb8m",
                  features: ["GA4 & Databox Sync Blueprint", "Custom Dashboards Blueprint", "Setup Documentation SOP"]
                },
                "n8n-global-error-handling": {
                  title: "Self-Healing Error Handler",
                  description: "Global error-catching workflow that automatically captures execution logs, alerts Slack/Discord, and retries.",
                  price: "$49",
                  checkoutUrl: "https://whop.com/checkout/plan_e6tgQDrp9DMDx",
                  features: ["Self-Healing Error Handler Blueprint", "Slack & Discord Webhook Templates", "Setup SOP & Video Guide"]
                },
                "n8n-workflow-design-best-practices": {
                  title: "Trainual SOP Documenting Engine",
                  description: "Automatically document all n8n workflows into SOPs inside Trainual as you deploy them in production.",
                  price: "$19",
                  checkoutUrl: "https://whop.com/checkout/plan_3uvQxwz9jOM88",
                  features: ["SOP Generation n8n Template", "Custom Prompt Blueprints", "Lifetime Free Updates"]
                },
                "automation-operating-system-for-saas": {
                  title: "End-to-End Inbound RevOps Engine",
                  description: "Comprehensive blueprint managing your inbound lead routing, qualification, and sales booking pipelines.",
                  price: "$49",
                  checkoutUrl: "https://whop.com/checkout/plan_RCBFP8rZBFkPP",
                  features: ["Full Inbound RevOps n8n Blueprint", "CRM Onboarding SOP Guide", "12-Month Breakage Guarantee"]
                }
              };

              const workflow = WORKFLOWS_BY_SLUG[slug];
              if (!workflow) return null;

              return (
                <div className="my-16 p-8 rounded-[2rem] bg-white dark:bg-slate-950/20 bg-gradient-to-r from-teal-500/5 to-purple-500/5 dark:from-teal-500/10 dark:to-purple-500/10 border border-slate-200 dark:border-teal-500/30 relative overflow-hidden shadow-xl dark:shadow-none">
                  <div className="absolute top-0 right-0 w-80 h-80 bg-gradient-to-br from-teal-500/10 to-purple-500/10 rounded-full blur-3xl -z-10 translate-x-1/3 -translate-y-1/3" />
                  <div className="relative z-10 flex flex-col lg:flex-row gap-8 items-center justify-between">
                    <div className="flex-1">
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded bg-teal-500/10 border border-teal-500/20 text-teal-600 dark:text-teal-400 text-[10px] font-bold uppercase tracking-wider mb-4">
                        Get the Blueprint
                      </span>
                      <h2 className="text-2xl font-black text-slate-900 dark:text-white uppercase tracking-tight mb-2">
                        Deploy this Workflow
                      </h2>
                      <p className="text-slate-600 dark:text-slate-400 text-sm leading-relaxed max-w-xl">
                        Skip building from scratch. Download the production-ready n8n template JSON and start running it in 5 minutes.
                      </p>
                    </div>
                    <div className="w-full lg:w-auto lg:min-w-[320px]">
                      <WhopProductCard
                        title={workflow.title}
                        description={workflow.description}
                        price={workflow.price}
                        checkoutUrl={workflow.checkoutUrl}
                        features={workflow.features}
                        isBundle={false}
                      />
                    </div>
                  </div>
                </div>
              );
            })()}

            {/* Dynamic Affiliate Links Injection */}
            {post.affiliates && post.affiliates.length > 0 && (
              <DeployingTheStacks affiliates={post.affiliates} />
            )}

            {/* Previous/Next Article Navigation */}
            {(prevPost || nextPost) && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mt-24 pt-12 border-t border-slate-200 dark:border-white/10">
                {prevPost ? (
                  <Link href={`/blog/${prevPost.slug.current}/`} prefetch={false} className="group p-8 rounded-[2rem] bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 hover:border-teal-500/50 hover:shadow-xl dark:shadow-none transition-all flex flex-col justify-center">
                    <span className="text-[10px] text-slate-500 uppercase font-black tracking-widest mb-3 flex items-center gap-2"><ArrowLeft size={14} className="group-hover:-translate-x-1 transition-transform" /> Previous Post</span>
                    <div className="text-slate-900 dark:text-white font-black text-lg group-hover:text-teal-600 dark:group-hover:text-teal-400 transition-colors line-clamp-2 uppercase tracking-tight">{prevPost.title}</div>
                  </Link>
                ) : <div />}

                {nextPost ? (
                  <Link href={`/blog/${nextPost.slug.current}/`} prefetch={false} className="group p-8 rounded-[2rem] bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 hover:border-teal-500/50 hover:shadow-xl dark:shadow-none transition-all flex flex-col justify-center text-right">
                    <span className="text-[10px] text-slate-500 uppercase font-black tracking-widest mb-3 flex items-center justify-end gap-2">Next Post <ArrowLeft size={14} className="rotate-180 group-hover:translate-x-1 transition-transform" /></span>
                    <div className="text-slate-900 dark:text-white font-black text-lg group-hover:text-teal-600 dark:group-hover:text-teal-400 transition-colors line-clamp-2 uppercase tracking-tight">{nextPost.title}</div>
                  </Link>
                ) : <div />}
              </div>
            )}
          </div>

          {/* Mobile TOC (Visible only on small screens) */}
          <div className="lg:hidden mt-20 py-10 border-t border-slate-200 dark:border-white/10">
            <div className="text-sm font-black text-slate-900 dark:text-white uppercase tracking-widest mb-6 border-b border-slate-100 dark:border-white/5 pb-3">In this Article</div>
            <div className="prose-toc">
              <TableOfContents />
            </div>
          </div>

        </main>

        {/* RIGHT COLUMN: STICKY SIDEBAR (Search, Recent, Categories) */}
        <div className="hidden xl:block sticky top-32 h-[calc(100vh-8rem)] min-w-[300px]">
          <aside className="h-full overflow-y-auto pb-8 space-y-12 scrollbar-none animate-in fade-in slide-in-from-right-8 duration-1000 delay-500 fill-mode-both">

          {/* SEARCH */}
          <div className="bg-white dark:bg-transparent p-6 rounded-[2rem] border border-slate-200 dark:border-transparent shadow-sm dark:shadow-none">
            <Suspense fallback={<div className="h-12 bg-slate-50 dark:bg-white/5 rounded-xl animate-pulse border border-slate-100 dark:border-transparent" />}>
              <SearchWidget />
            </Suspense>
          </div>

          {/* RECENT POSTS */}
          <div className="bg-white dark:bg-transparent p-6 rounded-[2rem] border border-slate-200 dark:border-transparent shadow-sm dark:shadow-none">
            <div className="text-lg font-black text-slate-900 dark:text-white uppercase tracking-tight mb-8">Recent Posts</div>
            <ul className="space-y-6">
              {recentPosts?.map(post => (
                <li key={post.slug.current}>
                  <Link href={`/blog/${post.slug.current}/`} prefetch={false} className="group block">
                    <div className="text-slate-800 dark:text-slate-300 text-[15px] font-bold group-hover:text-teal-600 dark:group-hover:text-blue-400 transition-colors line-clamp-2 mb-2 leading-snug">
                      {post.title}
                    </div>
                    <span className="text-[10px] uppercase font-black tracking-widest text-slate-400 dark:text-slate-600 block">{new Date(post.date).toLocaleDateString()}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* CATEGORIES */}
          <div className="bg-white dark:bg-transparent p-6 rounded-[2rem] border border-slate-200 dark:border-transparent shadow-sm dark:shadow-none">
            <div className="text-lg font-black text-slate-900 dark:text-white uppercase tracking-tight mb-8">Categories</div>
            <ul className="space-y-3">
              {categories?.map(cat => (
                <li key={cat.slug.current}>
                  <Link href={`/blog/category/${cat.slug.current}/`} prefetch={false} className="text-[14px] font-bold text-slate-600 dark:text-slate-400 hover:text-teal-600 dark:hover:text-blue-400 block py-2 border-b border-slate-100 dark:border-white/5 transition-colors">
                    {cat.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          </aside>
        </div>

      </div>

      {/* Bottom CTA Area (Moved Outside Grid to un-stick Sidebars here) */}
      <div className="max-w-5xl mx-auto px-6 mt-32">
        <div className="p-1.5 rounded-[3rem] bg-gradient-to-br from-teal-400 via-emerald-500 to-teal-600 dark:from-teal-500 dark:via-purple-600 dark:to-pink-500 shadow-2xl">
          <div className="bg-white dark:bg-[#0f172a] rounded-[2.5rem] p-10 md:p-14 text-center">
            <h2 className="text-3xl md:text-4xl font-black text-slate-900 dark:text-white mb-6 uppercase tracking-tight">Ready to <span className="text-transparent bg-clip-text bg-gradient-to-r from-teal-600 to-emerald-500 dark:from-teal-400 dark:to-emerald-300">automate your agency?</span></h2>
            <p className="text-slate-600 dark:text-slate-400 font-medium text-lg md:text-xl mb-10 max-w-2xl mx-auto leading-relaxed">Skip the manual grunt work. Let&apos;s build a custom system that runs your business on autopilot 24/7.</p>
            <div className="flex flex-col sm:flex-row justify-center gap-4">
              <Link href="/contact/" className="px-8 py-4 bg-slate-900 dark:bg-white text-white dark:text-black font-black uppercase tracking-widest text-xs rounded-xl shadow-lg dark:shadow-none hover:bg-slate-800 dark:hover:bg-slate-200 transition-all hover:-translate-y-1">
                Book a Strategy Call
              </Link>
              <Link href="/services/growth-consulting/" className="px-8 py-4 bg-purple-600 dark:bg-purple-500 text-white font-black uppercase tracking-widest text-xs rounded-xl shadow-lg hover:bg-purple-700 dark:hover:bg-purple-400 transition-all hover:-translate-y-1">
                Growth Consulting
              </Link>
              <Link href="/services/" className="px-8 py-4 bg-slate-50 dark:bg-white/5 text-slate-900 dark:text-white font-black uppercase tracking-widest text-xs rounded-xl border border-slate-200 dark:border-white/10 hover:bg-slate-100 dark:hover:bg-white/10 transition-all hover:-translate-y-1 shadow-sm dark:shadow-none">
                View All Services
              </Link>
            </div>
          </div>
        </div>
      </div>

    </article >
  );
}