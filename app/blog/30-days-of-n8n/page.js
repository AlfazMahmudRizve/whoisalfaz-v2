import { getSanityPostsByCategory, sanityImageUrl } from '@/lib/sanity.client';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowLeft, Clock, ArrowRight, PlayCircle } from 'lucide-react';

export const revalidate = false;

export const metadata = {
  title: '30 Days of n8n & Automation Series | whoisalfaz',
  description: 'A 30-day architectural blueprint for mastering n8n, self-hosted automation, and enterprise RevOps. Complete guide from bare-metal servers to AI agents.',
  alternates: {
    canonical: 'https://whoisalfaz.me/blog/30-days-of-n8n/',
  },
  openGraph: {
    title: '30 Days of n8n & Automation Series | Alfaz Mahmud Rizve',
    description: 'A 30-day architectural blueprint for mastering n8n, self-hosted automation, and enterprise RevOps. Complete guide from bare-metal servers to AI agents.',
    url: 'https://whoisalfaz.me/blog/30-days-of-n8n/',
    type: 'website',
    siteName: 'whoisalfaz',
    images: [
      {
        url: 'https://whoisalfaz.me/featured-image.png',
        width: 1200,
        height: 630,
        alt: '30 Days of n8n & Automation Series – whoisalfaz',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: '30 Days of n8n & Automation Series | whoisalfaz',
    description: 'A 30-day architectural blueprint for mastering n8n, self-hosted automation, and enterprise RevOps. Complete guide from bare-metal servers to AI agents.',
    images: ['https://whoisalfaz.me/featured-image.png'],
  },
};

export default async function SeriesIndexPage() {
  const posts = await getSanityPostsByCategory('30-days-of-n8n-automation');

  // Sort posts chronologically for a series
  const seriesPosts = [...posts].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  const seriesJsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        "name": "30 Days of n8n & Automation Series",
        "description": "A comprehensive 30-day architectural blueprint for mastering n8n, self-hosted automation, and enterprise RevOps.",
        "url": "https://whoisalfaz.me/blog/30-days-of-n8n/",
        "mainEntity": {
          "@type": "ItemList",
          "numberOfItems": seriesPosts.length,
          "itemListElement": seriesPosts.map((post, i) => ({
            "@type": "ListItem",
            "position": i + 1,
            "url": `https://whoisalfaz.me/blog/${post.slug.current}/`,
            "name": post.title
          }))
        }
      },
      {
        "@type": "BreadcrumbList",
        "itemListElement": [
          {
            "@type": "ListItem",
            "position": 1,
            "name": "Home",
            "item": "https://whoisalfaz.me/"
          },
          {
            "@type": "ListItem",
            "position": 2,
            "name": "Blog",
            "item": "https://whoisalfaz.me/blog/"
          },
          {
            "@type": "ListItem",
            "position": 3,
            "name": "30 Days of n8n",
            "item": "https://whoisalfaz.me/blog/30-days-of-n8n/"
          }
        ]
      }
    ]
  };

  return (
    <div className="min-h-screen pt-32 pb-20 px-6 bg-slate-50 dark:bg-[#0a0a0a] transition-colors duration-300">
      {/* JSON-LD SCHEMA */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(seriesJsonLd) }}
      />
      <div className="fixed top-0 left-0 w-full h-[600px] bg-gradient-to-b from-teal-500/10 to-transparent dark:from-teal-900/10 dark:to-transparent -z-10" />

      <div className="max-w-5xl mx-auto">
        <Link href="/blog/" prefetch={false} className="inline-flex items-center gap-2 text-slate-500 font-bold uppercase tracking-widest hover:text-slate-900 dark:hover:text-white transition-colors mb-12 text-xs group">
          <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform" /> Back to Library
        </Link>

        {/* Series Header */}
        <header className="bg-white dark:bg-gradient-to-br dark:from-slate-900 dark:via-[#0f172a] dark:to-slate-900 border border-slate-200 dark:border-white/10 rounded-[3rem] p-8 md:p-16 shadow-2xl relative overflow-hidden mb-16 text-center">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[500px] h-[500px] bg-teal-500/10 rounded-full blur-[120px] pointer-events-none" />
          
          <div className="relative z-10">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-lg bg-teal-50 dark:bg-teal-500/10 border border-teal-100 dark:border-teal-500/20 text-teal-600 dark:text-teal-400 text-[10px] font-black uppercase tracking-widest mb-6">
              <PlayCircle size={14} className="shrink-0" /> Enterprise Series
            </div>
            
            <h1 className="text-4xl md:text-5xl lg:text-7xl font-black text-slate-900 dark:text-white mb-6 tracking-tight uppercase">
              30 Days of <span className="text-teal-600 dark:text-teal-400">n8n</span>
            </h1>
            
            <p className="text-lg md:text-xl text-slate-600 dark:text-slate-400 max-w-3xl mx-auto leading-relaxed mb-10">
              Stop relying on fragile Zaps. This is a 30-part architectural blueprint for engineering robust, self-hosted, enterprise-grade automation infrastructures.
            </p>

            <div className="flex flex-wrap justify-center gap-6 text-sm font-bold uppercase tracking-widest text-slate-500">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-teal-500" /> {seriesPosts.length} Parts
              </div>
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-purple-500" /> Advanced Architecture
              </div>
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" /> Downloadable Workflows
              </div>
            </div>

            <div className="mt-8">
              <Link
                href="/store/"
                prefetch={false}
                className="btn-shimmer inline-flex items-center gap-2 px-8 py-3 bg-teal-600 hover:bg-teal-500 text-white text-sm font-bold uppercase tracking-wider rounded-xl transition-all"
              >
                Get the Complete Bundle <ArrowRight size={16} />
              </Link>
            </div>
          </div>
        </header>

        {/* Series Posts Grid */}
        <div className="space-y-4">
          {seriesPosts.map((post, i) => (
            <Link key={post.slug.current} href={`/blog/${post.slug.current}/`} prefetch={false} className="group block">
              <article className="flex flex-col md:flex-row items-center gap-6 md:gap-8 bg-white dark:bg-[#0a0a0a] border border-slate-200 dark:border-white/10 p-4 md:p-6 rounded-3xl hover:border-teal-500/50 dark:hover:border-teal-400/50 hover:shadow-xl transition-all duration-300">
                
                {/* Number Indicator */}
                <div className="hidden md:flex shrink-0 w-16 h-16 rounded-2xl bg-slate-50 dark:bg-white/5 border border-slate-100 dark:border-white/5 items-center justify-center font-black text-2xl text-slate-300 dark:text-slate-600 group-hover:text-teal-500 dark:group-hover:text-teal-400 group-hover:bg-teal-50 dark:group-hover:bg-teal-500/10 transition-colors">
                  {i + 1}
                </div>

                {/* Thumbnail */}
                {post.image && (
                  <div className="shrink-0 w-full md:w-48 aspect-video rounded-2xl overflow-hidden relative border border-slate-100 dark:border-white/5">
                    <Image src={sanityImageUrl(post.image, 600)} alt={post.title} fill unoptimized sizes="(max-width: 768px) 100vw, 300px" className="object-cover group-hover:scale-105 transition-transform duration-700" />
                  </div>
                )}

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <div className="md:hidden inline-flex px-3 py-1 bg-slate-100 dark:bg-white/5 rounded-md text-[10px] font-black text-slate-500 uppercase tracking-widest mb-3">
                    Part {i + 1}
                  </div>
                  <h2 className="text-xl md:text-2xl font-bold text-slate-900 dark:text-white mb-2 leading-tight group-hover:text-teal-600 dark:group-hover:text-teal-400 transition-colors">
                    {post.title}
                  </h2>
                  <p className="text-sm text-slate-500 dark:text-slate-400 line-clamp-2 md:line-clamp-1 leading-relaxed mb-4">
                    {post.description}
                  </p>
                  <div className="flex items-center gap-4 text-xs font-bold uppercase tracking-widest text-slate-400">
                    <div className="flex items-center gap-1.5 hidden sm:flex">
                      <Clock size={14} /> {new Date(post.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                    </div>
                    <div className="flex items-center gap-1.5 text-teal-600 dark:text-teal-400 group-hover:gap-2.5 transition-all">
                      Read Blueprint <ArrowRight size={14} />
                    </div>
                  </div>
                </div>

              </article>
            </Link>
          ))}
        </div>

        {/* DIRECT H2 ANSWER SUMMARIES FOR SEMRUSH OPTIMIZATION */}
        <section className="mt-20 pt-12 border-t border-slate-200 dark:border-white/10 space-y-10">
          <div>
            <h2 className="text-2xl font-black text-slate-900 dark:text-white uppercase tracking-tight mb-3">
              What Is The 30 Days of n8n Series?
            </h2>
            <p className="text-slate-600 dark:text-slate-400 text-[15px] leading-relaxed">
              The 30 Days of n8n series is an intensive, 30-part architectural blueprint for engineering self-hosted, enterprise-grade automation infrastructures, production n8n workflows, and AI agent integrations.
            </p>
          </div>

          <div>
            <h2 className="text-2xl font-black text-slate-900 dark:text-white uppercase tracking-tight mb-3">
              How Do You Deploy Self-Hosted n8n Workflows?
            </h2>
            <p className="text-slate-600 dark:text-slate-400 text-[15px] leading-relaxed">
              You deploy self-hosted n8n workflows by launching Docker containers on cloud VPS providers (such as Vultr or Hetzner), configuring SSL TLS handshakes, setting up PostgreSQL database persistence, and securing webhook endpoints.
            </p>
          </div>
        </section>

      </div>
    </div>
  );
}
