import PartnerLogos from '../../components/PartnerLogos';
import PlacementRequestForm from '../../components/PlacementRequestForm';
import { 
    ArrowDown, 
    Globe, 
    ShieldAlert, 
    FileCode, 
    BarChart3, 
    Users, 
    CheckCircle2, 
    ArrowUpRight,
    Youtube,
    Linkedin,
    BookOpen,
    Code2,
    Cpu,
    Twitter,
    Facebook,
    Pin,
    PenLine,
    Rss,
    Newspaper,
    Wrench
} from 'lucide-react';

export const metadata = {
    title: "Partnerships & Sponsored Placements | whoisalfaz.me",
    description: "Sponsored placements with Alfaz Mahmud Rizve: one flat-fee package, hands-on test-gated, disclosed with rel=\"sponsored\", published on whoisalfaz.me and syndicated to the channels listed here.",
    openGraph: {
        title: "Partnerships & Sponsored Placements | whoisalfaz.me",
        description: "One flat-fee package: a sponsored, test-gated guide listing, disclosed and syndicated across the channels listed here.",
        url: "https://whoisalfaz.me/partners/",
        type: "website",
        images: [
            {
                url: "/featured-image.png",
                width: 1200,
                height: 630,
                alt: "Alfaz Mahmud Rizve - GTM & RevOps Architect",
            },
        ],
    },
    twitter: {
        card: "summary_large_image",
        title: "Partnerships & Sponsored Placements | whoisalfaz.me",
        description: "One flat-fee package: a sponsored, test-gated guide listing, disclosed and syndicated across the channels listed here.",
        images: ["/featured-image.png"],
    },
    alternates: { canonical: "https://whoisalfaz.me/partners/" },
};

const CHANNELS = [
    {
        name: "Technical Engineering Blog",
        handle: "whoisalfaz.me/blog",
        url: "https://whoisalfaz.me/blog/",
        badge: "Primary Hub",
        badgeColor: "bg-teal-500/10 text-teal-700 dark:text-teal-400 border-teal-500/20",
        icon: BookOpen,
        description: "Technical guides and workflow tutorials on organic SEO, web apps, automation and RevOps.",
        cta: "Read Technical Guides"
    },
    {
        name: "FastTools — Free SaaS Tools",
        handle: "fasttools.me",
        url: "https://fasttools.me/",
        badge: "Second Hub",
        badgeColor: "bg-teal-500/10 text-teal-700 dark:text-teal-400 border-teal-500/20",
        icon: Wrench,
        description: "Free browser-based tools — fee calculators, converters and generators.",
        cta: "Explore the Tools"
    },
    {
        name: "YouTube (B2B SaaS Reviews)",
        handle: "@alfazreviews",
        url: "https://www.youtube.com/@alfazreviews",
        badge: "Product Reviews",
        badgeColor: "bg-red-500/10 text-red-700 dark:text-red-400 border-red-500/20",
        icon: Youtube,
        description: "Hands-on software evaluations and feature comparisons.",
        cta: "Explore Software Reviews"
    },
    {
        name: "LinkedIn",
        handle: "in/alfaz-mahmud-rizve",
        url: "https://www.linkedin.com/in/alfaz-mahmud-rizve/",
        badge: "Professional Network",
        badgeColor: "bg-blue-500/10 text-blue-700 dark:text-blue-400 border-blue-500/20",
        icon: Linkedin,
        description: "Posts on RevOps, automation and software, plus distribution for published guides.",
        cta: "Connect on LinkedIn"
    },
    {
        name: "Facebook Page",
        handle: "Alfaz Mahmud Rizve",
        url: "https://www.facebook.com/991063110754069",
        badge: "Community Page",
        badgeColor: "bg-blue-500/10 text-blue-700 dark:text-blue-400 border-blue-500/20",
        icon: Facebook,
        description: "Daily technical posts and tool breakdowns.",
        cta: "Follow the Page"
    },
    {
        name: "X",
        handle: "@whois_alfaz",
        url: "https://x.com/whois_alfaz",
        badge: "Real-time Updates",
        badgeColor: "bg-sky-500/10 text-sky-700 dark:text-sky-400 border-sky-500/20",
        icon: Twitter,
        description: "Posts on AI agents, automation and SaaS.",
        cta: "Follow on X"
    },
    {
        name: "Pinterest (Visual Discovery)",
        handle: "@alfazreviews",
        url: "https://www.pinterest.com/alfazreviews/",
        badge: "Visual Discovery",
        badgeColor: "bg-red-500/10 text-red-700 dark:text-red-400 border-red-500/20",
        icon: Pin,
        description: "Visual pins for published guides, linking back to the full article.",
        cta: "View Pins"
    },
    {
        name: "n8n Creator Profile",
        handle: "n8n.io/creators/whoisalfaz",
        url: "https://n8n.io/creators/whoisalfaz/",
        badge: "Creator Profile",
        badgeColor: "bg-orange-500/10 text-orange-700 dark:text-orange-400 border-orange-500/20",
        icon: Code2,
        description: "Public n8n workflow templates.",
        cta: "View Public Templates"
    },
    {
        name: "Hashnode Publication",
        handle: "alfazreviews.hashnode.dev",
        url: "https://hashnode.com/@alfazreviews",
        badge: "Canonical Syndication",
        badgeColor: "bg-blue-500/10 text-blue-700 dark:text-blue-400 border-blue-500/20",
        icon: BookOpen,
        description: "Syndicated technical articles, with canonical links back to the hub.",
        cta: "Visit Hashnode Blog"
    },
    {
        name: "Dev.to Publication",
        handle: "dev.to/alfazreviews",
        url: "https://dev.to/alfazreviews",
        badge: "Developer Community",
        badgeColor: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/20",
        icon: Cpu,
        description: "Syndicated technical articles.",
        cta: "Read on Dev.to"
    },
    {
        name: "WordPress Publication",
        handle: "alfazreviews.wordpress.com",
        url: "https://alfazreviews.wordpress.com/",
        badge: "Syndication",
        badgeColor: "bg-sky-500/10 text-sky-700 dark:text-sky-400 border-sky-500/20",
        icon: PenLine,
        description: "Syndicated technical articles.",
        cta: "Read on WordPress"
    },
    {
        name: "Blogger Publication",
        handle: "alfazreviews.blogspot.com",
        url: "https://alfazreviews.blogspot.com/",
        badge: "Syndication",
        badgeColor: "bg-orange-500/10 text-orange-700 dark:text-orange-400 border-orange-500/20",
        icon: Rss,
        description: "Syndicated guides and tool reviews.",
        cta: "Read on Blogger"
    },
    {
        name: "Mataroa Publication",
        handle: "alfazreviews.mataroa.blog",
        url: "https://alfazreviews.mataroa.blog/",
        badge: "Syndication",
        badgeColor: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/20",
        icon: Newspaper,
        description: "Clean, text-first syndication of guides and reviews.",
        cta: "Read on Mataroa"
    }
];

export default function PartnersPage() {
    return (
        <div className="min-h-screen selection:bg-slate-900 selection:text-white dark:selection:bg-white dark:selection:text-black pb-32 pt-32 bg-slate-50 dark:bg-[#0a0a0a]">
            {/* BACKGROUND */}
            <div className="fixed inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-slate-200/70 via-slate-50 to-slate-50 dark:from-slate-900/40 dark:via-[#0a0a0a] dark:to-[#0a0a0a] -z-10" />

            <div className="max-w-6xl mx-auto px-6">

                {/* ═══════════════════════════════════════════ */}
                {/* SECTION 1: HERO & BADGE                     */}
                {/* ═══════════════════════════════════════════ */}
                <section className="mb-20 text-center max-w-4xl mx-auto">
                    <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-teal-500/10 border border-teal-500/20 text-teal-700 dark:text-teal-400 text-xs font-mono uppercase tracking-widest mb-8">
                        <span className="w-1.5 h-1.5 rounded-full bg-teal-400 animate-pulse"></span>
                        Sponsored Placements • Test-Gated • Disclosed
                    </div>

                    <h1 className="text-4xl md:text-6xl lg:text-7xl font-black text-slate-900 dark:text-white leading-[1.05] tracking-tighter mb-6">
                        Technical Partnerships{' '}
                        <span className="block text-transparent bg-clip-text bg-gradient-to-r from-teal-600 to-purple-600 dark:from-teal-400 dark:to-purple-400">
                            &amp; Sponsored Placements
                        </span>
                    </h1>

                    <p className="text-lg md:text-xl text-slate-600 dark:text-slate-400 leading-relaxed max-w-3xl mx-auto mb-10">
                        I am a GTM and RevOps architect working across organic SEO, web apps, and automation. Sponsored placements here are hands-on and test-based: a product is listed only if my test passes, and every sponsored placement is disclosed.
                    </p>

                    <div className="flex flex-wrap items-center justify-center gap-4">
                        <a
                            href="#placement-form"
                            className="inline-flex items-center gap-3 px-8 py-4 bg-gradient-to-r from-teal-600 to-teal-500 hover:from-teal-500 hover:to-teal-400 text-white font-black uppercase tracking-widest rounded-xl shadow-xl shadow-teal-500/20 transition-all hover:-translate-y-1 text-sm"
                        >
                            Submit a Placement Request
                            <ArrowDown size={18} className="animate-bounce" />
                        </a>
                        <a
                            href="#channels"
                            className="inline-flex items-center gap-2 px-7 py-4 bg-white dark:bg-white/5 hover:bg-slate-100 dark:hover:bg-white/10 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-white/10 font-bold uppercase tracking-wider rounded-xl transition-all hover:-translate-y-1 text-sm"
                        >
                            Explore Channels &amp; Links
                        </a>
                        <a
                            href="#rate-card"
                            className="inline-flex items-center gap-2 px-7 py-4 bg-white dark:bg-white/5 hover:bg-slate-100 dark:hover:bg-white/10 text-teal-700 dark:text-teal-300 border border-teal-500/20 font-bold uppercase tracking-wider rounded-xl transition-all hover:-translate-y-1 text-sm"
                        >
                            View the Flat-Fee Package
                        </a>
                    </div>
                </section>

                {/* ═══════════════════════════════════════════ */}
                {/* SECTION 2: HOW IT WORKS (PROCESS FACTS)     */}
                {/* ═══════════════════════════════════════════ */}
                <section className="mb-24">
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        <div className="bg-white dark:bg-white/[0.03] backdrop-blur-md border border-slate-200 dark:border-white/10 rounded-2xl p-6 text-center hover:bg-slate-50 dark:hover:bg-white/[0.05] transition-all">
                            <div className="w-10 h-10 mx-auto rounded-xl bg-teal-500/10 border border-teal-500/20 flex items-center justify-center mb-3">
                                <Globe size={20} className="text-teal-700 dark:text-teal-400" />
                            </div>
                            <div className="text-2xl md:text-3xl font-black text-slate-900 dark:text-white tracking-tight mb-1">2</div>
                            <div className="text-xs uppercase font-mono tracking-wider text-slate-600 dark:text-slate-400">Publishing Hubs</div>
                            <p className="text-[11px] text-slate-500 mt-2">whoisalfaz.me and fasttools.me, cross-promoted with each other.</p>
                        </div>

                        <div className="bg-white dark:bg-white/[0.03] backdrop-blur-md border border-slate-200 dark:border-white/10 rounded-2xl p-6 text-center hover:bg-slate-50 dark:hover:bg-white/[0.05] transition-all">
                            <div className="w-10 h-10 mx-auto rounded-xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center mb-3">
                                <Users size={20} className="text-purple-700 dark:text-purple-400" />
                            </div>
                            <div className="text-2xl md:text-3xl font-black text-slate-900 dark:text-white tracking-tight mb-1">11</div>
                            <div className="text-xs uppercase font-mono tracking-wider text-slate-600 dark:text-slate-400">Distribution Channels</div>
                            <p className="text-[11px] text-slate-500 mt-2">YouTube, LinkedIn, Facebook Page, X, Pinterest, n8n Creator, Hashnode, Dev.to, WordPress, Blogger and Mataroa.</p>
                        </div>

                        <div className="bg-white dark:bg-white/[0.03] backdrop-blur-md border border-slate-200 dark:border-white/10 rounded-2xl p-6 text-center hover:bg-slate-50 dark:hover:bg-white/[0.05] transition-all">
                            <div className="w-10 h-10 mx-auto rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center mb-3">
                                <FileCode size={20} className="text-blue-700 dark:text-blue-400" />
                            </div>
                            <div className="text-2xl md:text-3xl font-black text-slate-900 dark:text-white tracking-tight mb-1">Test-Gated</div>
                            <div className="text-xs uppercase font-mono tracking-wider text-slate-600 dark:text-slate-400">Sponsored Listing</div>
                            <p className="text-[11px] text-slate-500 mt-2">A sponsored product is listed only if the hands-on test passes.</p>
                        </div>

                        <div className="bg-white dark:bg-white/[0.03] backdrop-blur-md border border-slate-200 dark:border-white/10 rounded-2xl p-6 text-center hover:bg-slate-50 dark:hover:bg-white/[0.05] transition-all">
                            <div className="w-10 h-10 mx-auto rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center mb-3">
                                <BarChart3 size={20} className="text-emerald-700 dark:text-emerald-400" />
                            </div>
                            <div className="text-2xl md:text-3xl font-black text-slate-900 dark:text-white tracking-tight mb-1">Disclosed</div>
                            <div className="text-xs uppercase font-mono tracking-wider text-slate-600 dark:text-slate-400">Sponsored Links</div>
                            <p className="text-[11px] text-slate-500 mt-2">Sponsored placements carry a sponsored disclosure, and sponsored links use rel=&quot;sponsored&quot;.</p>
                        </div>
                    </div>
                </section>

                {/* ═══════════════════════════════════════════ */}
                {/* SECTION 3: CHANNELS DIRECTORY      */}
                {/* ═══════════════════════════════════════════ */}
                <section id="channels" className="mb-24 scroll-mt-28">
                    <div className="text-center mb-12">
                        <span className="text-[10px] font-black text-teal-700 dark:text-teal-400 uppercase tracking-[0.3em] block mb-2">Multichannel Distribution</span>
                        <h2 className="text-3xl md:text-5xl font-black text-slate-900 dark:text-white uppercase tracking-tight">Channels &amp; Ecosystem Links</h2>
                        <p className="text-slate-600 dark:text-slate-400 text-sm max-w-xl mx-auto mt-3">The hubs and channels where I publish and syndicate guides and tool breakdowns.</p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                        {CHANNELS.map((ch, i) => {
                            const IconComponent = ch.icon;
                            return (
                                <a
                                    key={i}
                                    href={ch.url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="bg-white dark:bg-white/[0.02] border border-slate-200 dark:border-white/10 rounded-2xl p-6 hover:bg-slate-50 dark:hover:bg-white/[0.06] hover:border-teal-500/30 transition-all group flex flex-col justify-between"
                                >
                                    <div>
                                        <div className="flex items-center justify-between mb-4">
                                            <div className="w-10 h-10 rounded-xl bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 flex items-center justify-center group-hover:scale-110 transition-transform">
                                                <IconComponent size={20} className="text-teal-700 dark:text-teal-400" />
                                            </div>
                                            <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-mono uppercase tracking-wider border ${ch.badgeColor}`}>
                                                {ch.badge}
                                            </span>
                                        </div>

                                        <h3 className="text-slate-900 dark:text-white font-black text-base uppercase tracking-tight mb-1 group-hover:text-teal-700 dark:group-hover:text-teal-300 transition-colors flex items-center gap-1.5">
                                            {ch.name}
                                            <ArrowUpRight size={14} className="opacity-0 group-hover:opacity-100 transition-opacity" />
                                        </h3>
                                        <div className="text-[11px] font-mono text-slate-500 mb-3">{ch.handle}</div>
                                        <p className="text-slate-600 dark:text-slate-400 text-xs leading-relaxed mb-6">
                                            {ch.description}
                                        </p>
                                    </div>

                                    <div className="pt-4 border-t border-slate-200 dark:border-white/5 flex items-center justify-between text-xs font-mono uppercase tracking-wider text-teal-700 dark:text-teal-400 font-bold group-hover:translate-x-1 transition-transform">
                                        <span>{ch.cta}</span>
                                        <span>→</span>
                                    </div>
                                </a>
                            );
                        })}
                    </div>
                </section>

                {/* ═══════════════════════════════════════════ */}
                {/* SECTION 4: PARTNER SLOT                     */}
                {/* ═══════════════════════════════════════════ */}
                <section id="rate-card" className="mb-24 scroll-mt-28">
                    <div className="text-center mb-12">
                        <span className="text-[10px] font-black text-teal-700 dark:text-teal-400 uppercase tracking-[0.3em] block mb-2">Transparent Pricing</span>
                        <h2 className="text-3xl md:text-5xl font-black text-slate-900 dark:text-white uppercase tracking-tight">Flat-Fee Package</h2>
                        <p className="text-slate-600 dark:text-slate-400 text-sm max-w-xl mx-auto mt-3">One defined slot at a flat partner rate, traded for full product access and a walkthrough.</p>
                    </div>

                    <div className="max-w-2xl mx-auto bg-gradient-to-b from-teal-500/[0.08] to-white dark:to-white/[0.02] border-2 border-teal-500/40 rounded-2xl p-8 relative shadow-xl shadow-teal-500/10">
                        <div className="flex items-center justify-between mb-4">
                            <div className="w-10 h-10 rounded-xl bg-teal-500/10 border border-teal-500/20 flex items-center justify-center">
                                <FileCode size={20} className="text-teal-700 dark:text-teal-400" />
                            </div>
                            <span className="px-3 py-1 bg-teal-500/10 border border-teal-500/20 rounded-full text-[11px] font-black text-teal-700 dark:text-teal-300 font-mono">
                                $280 flat
                            </span>
                        </div>
                        <h3 className="text-xl font-black text-slate-900 dark:text-white uppercase tracking-tight mb-2">Sponsored Guide Listing — Test-Gated</h3>
                        <p className="text-slate-600 dark:text-slate-400 text-sm leading-relaxed mb-6">
                            A sponsored tutorial or guide listing for your product, written from a hands-on test. The listing runs only if the test passes, and it is published with a sponsored disclosure.
                        </p>
                        <ul className="space-y-2 mb-6 text-xs text-slate-700 dark:text-slate-300">
                            <li className="flex items-center gap-2"><CheckCircle2 size={14} className="text-teal-700 dark:text-teal-400 shrink-0" /> Test-gated: listed only if the hands-on test passes</li>
                            <li className="flex items-center gap-2"><CheckCircle2 size={14} className="text-teal-700 dark:text-teal-400 shrink-0" /> Sponsored disclosure, with rel=&quot;sponsored&quot; on sponsored links</li>
                            <li className="flex items-center gap-2"><CheckCircle2 size={14} className="text-teal-700 dark:text-teal-400 shrink-0" /> Syndication on WordPress, Dev.to, Hashnode, Blogger and Mataroa, plus LinkedIn and Pinterest distribution</li>
                            <li className="flex items-center gap-2"><CheckCircle2 size={14} className="text-teal-700 dark:text-teal-400 shrink-0" /> Published within 7 days of payment and product access, if the test passes</li>
                            <li className="flex items-center gap-2"><CheckCircle2 size={14} className="text-teal-700 dark:text-teal-400 shrink-0" /> Payoneer, 50% upfront</li>
                        </ul>
                        <a href="#placement-form" className="text-xs font-mono uppercase tracking-wider text-teal-700 dark:text-teal-400 hover:text-teal-800 dark:hover:text-teal-300 flex items-center gap-1 font-bold">
                            Request the Flat-Fee Package →
                        </a>
                    </div>
                </section>

                {/* ═══════════════════════════════════════════ */}
                {/* SECTION 5: THE STRICT FILTER                */}
                {/* ═══════════════════════════════════════════ */}
                <section className="mb-24">
                    <div className="bg-white dark:bg-white/[0.02] border border-slate-200 dark:border-white/10 rounded-2xl p-8 md:p-10 flex flex-col md:flex-row items-center justify-between gap-8">
                        <div className="flex items-start gap-4">
                            <div className="w-12 h-12 rounded-xl bg-red-500/10 border border-red-500/20 flex items-center justify-center shrink-0">
                                <ShieldAlert size={24} className="text-red-700 dark:text-red-400" />
                            </div>
                            <div>
                                <div className="inline-block px-2.5 py-0.5 bg-red-500/10 text-red-700 dark:text-red-400 text-[10px] font-mono uppercase tracking-widest rounded mb-2">
                                    Quality Standard
                                </div>
                                <h3 className="text-xl font-black text-slate-900 dark:text-white uppercase tracking-tight mb-2">The Strict Niche Filter</h3>
                                <p className="text-slate-600 dark:text-slate-400 text-sm leading-relaxed max-w-2xl">
                                    To maintain reader trust, I do not take placements in these niches: <span className="text-slate-900 dark:text-white font-semibold">No Casino. No Crypto. No CBD. No Generic AI Wrappers.</span> Placements are for B2B SaaS, DevTools, APIs, and RevOps software, and each one is test-gated and disclosed.
                                </p>
                            </div>
                        </div>
                        <div className="shrink-0 text-center md:text-right">
                            <div className="text-2xl font-black text-slate-900 dark:text-white">Disclosed</div>
                            <div className="text-[11px] font-mono text-slate-600 dark:text-slate-400 uppercase tracking-wider">rel=&quot;sponsored&quot; on sponsored links</div>
                        </div>
                    </div>
                </section>

                {/* ═══════════════════════════════════════════ */}
                {/* SECTION 6: PLACEMENT REQUEST FORM           */}
                {/* ═══════════════════════════════════════════ */}
                <section className="mb-32 max-w-3xl mx-auto">
                    <PlacementRequestForm />
                </section>

                {/* ═══════════════════════════════════════════ */}
                {/* SECTION 7: AUTHORITY & THE MODEL            */}
                {/* ═══════════════════════════════════════════ */}
                <div className="border-t border-slate-200 dark:border-white/5 pt-24">
                    <div className="text-center mb-16">
                        <span className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em]">How a Placement Works</span>
                    </div>

                    {/* Logo Grid */}
                    <section className="mb-32 py-12 border-y border-slate-200 dark:border-white/5">
                        <PartnerLogos title="Tools I Build With" />
                    </section>

                    {/* The Architect & The Audience */}
                    <section className="grid md:grid-cols-2 gap-16 mb-32 items-start">
                        <div className="space-y-6">
                            <div className="flex items-center gap-3 text-slate-900 dark:text-white">
                                <span className="text-xl font-bold font-mono opacity-20">01</span>
                                <h2 className="text-2xl font-bold uppercase tracking-tight">The Architect &amp; The Work</h2>
                            </div>
                            <div className="p-8 border-l-2 border-slate-200 dark:border-white/10 bg-white dark:bg-white/[0.02]">
                                <p className="text-slate-600 dark:text-slate-400 leading-relaxed mb-6">
                                    <strong>Alfaz Mahmud Rizve</strong><br />
                                    <span className="text-xs uppercase tracking-widest text-slate-500">RevOps &amp; Full-Stack Automation Architect</span>
                                </p>
                                <p className="text-slate-700 dark:text-slate-300 font-medium text-lg leading-relaxed">
                                    I do not build &quot;content.&quot; I build <span className="text-slate-900 dark:text-white border-b border-slate-900/20 dark:border-white/20">Infrastructure.</span>
                                </p>
                            </div>
                        </div>

                        <div className="space-y-8 pt-6 md:pt-14">
                            <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
                                The guides are written for people doing this work:
                            </p>
                            <div className="space-y-4">
                                {[
                                    { t: "Agency Owners", d: "Firms scaling delivery with headless stacks and automated workflows." },
                                    { t: "SaaS Founders", d: "Founders automating outbound pipelines, user onboarding, and lead-to-renewal lifecycles." },
                                    { t: "Technical Implementers", d: "RevOps engineers, developers, and operators building the systems the guides describe." }
                                ].map((item, i) => (
                                    <div key={i} className="flex gap-4">
                                        <div className="mt-1.5 w-1 h-1 rounded-full bg-slate-900 dark:bg-white shrink-0" />
                                        <p className="text-slate-700 dark:text-slate-300 text-sm">
                                            <strong className="text-slate-900 dark:text-white">{item.t}:</strong> {item.d}
                                        </p>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </section>

                    {/* How a Sponsored Placement Works */}
                    <section className="mb-32">
                        <div className="flex flex-col md:flex-row gap-16">
                            <div className="md:w-1/3">
                                <div className="flex items-center gap-3 text-slate-900 dark:text-white mb-8">
                                    <span className="text-xl font-bold font-mono opacity-20">02</span>
                                    <h2 className="text-2xl font-bold uppercase tracking-tight">How a Sponsored <br />Placement Works</h2>
                                </div>
                                <p className="text-slate-600 dark:text-slate-400 text-sm leading-relaxed mb-8">
                                    No banner ads and no undisclosed placements. A sponsored listing follows the same test as any guide here.
                                </p>
                                <div className="bg-white dark:bg-white/5 p-6 border border-slate-200 dark:border-white/10 italic text-slate-600 dark:text-slate-400 text-xs">
                                    &quot;A product is listed only if the hands-on test passes.&quot;
                                </div>
                            </div>

                            <div className="flex-1 space-y-4">
                                {[
                                    { n: "01", t: "Access & Walkthrough", d: "You provide full product access and a walkthrough, so the test runs on the real product." },
                                    { n: "02", t: "Hands-On Test", d: "I test the product myself. The listing is test-gated: it runs only if the test passes." },
                                    { n: "03", t: "Publish & Disclose", d: "The sponsored tutorial or guide listing is published on the hub with a sponsored disclosure, and sponsored links use rel=\"sponsored\"." },
                                    { n: "04", t: "Distribute", d: "The piece is syndicated on WordPress, Dev.to, Hashnode, Blogger and Mataroa, with LinkedIn and Pinterest distribution." }
                                ].map((step, i) => (
                                    <div key={i} className="group relative p-8 bg-white dark:bg-white/[0.01] border border-slate-200 dark:border-white/5 hover:bg-slate-50 dark:hover:bg-white/[0.03] transition-colors">
                                        <span className="absolute top-8 right-8 text-3xl font-mono text-slate-900/5 dark:text-white/5 group-hover:text-slate-900/10 dark:group-hover:text-white/10 transition-colors uppercase italic">{step.n}</span>
                                        <h3 className="text-slate-900 dark:text-white font-bold mb-2 uppercase tracking-tight">{step.t}</h3>
                                        <p className="text-slate-600 dark:text-slate-400 text-sm leading-relaxed max-w-lg">{step.d}</p>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </section>

                    {/* Stack & Criteria */}
                    <section className="mb-32">
                        <div className="bg-white text-black ring-1 ring-slate-200 dark:ring-0 shadow-sm dark:shadow-none p-12 md:p-16 flex flex-col md:flex-row gap-16">
                            <div className="md:w-1/2">
                                <h2 className="text-4xl font-black uppercase leading-none mb-8">Tools I <br />Work With</h2>
                                <p className="text-black/60 text-sm leading-relaxed max-w-sm">
                                    Tools I build and test with. Working APIs and webhook support matter when I test a product.
                                </p>
                            </div>
                            <div className="md:w-1/2 grid grid-cols-2 gap-8">
                                <div>
                                    <h3 className="font-bold border-b-2 border-black/10 pb-2 mb-4 uppercase text-xs">Automation</h3>
                                    <ul className="text-sm font-medium space-y-1"><li>n8n.io</li><li>Make.com</li><li>Python / Node.js</li></ul>
                                </div>
                                <div>
                                    <h3 className="font-bold border-b-2 border-black/10 pb-2 mb-4 uppercase text-xs">Data &amp; CRM</h3>
                                    <ul className="text-sm font-medium space-y-1"><li>HubSpot</li><li>Apollo.io</li><li>Supabase</li><li>Brevo</li></ul>
                                </div>
                                <div>
                                    <h3 className="font-bold border-b-2 border-black/10 pb-2 mb-4 uppercase text-xs">Headless &amp; Search</h3>
                                    <ul className="text-sm font-medium space-y-1"><li>Next.js 15</li><li>Sanity CMS</li><li>Pinecone / Vector DBs</li></ul>
                                </div>
                                <div>
                                    <h3 className="font-bold border-b-2 border-black/10 pb-2 mb-4 uppercase text-xs">Cloud Infra</h3>
                                    <ul className="text-sm font-medium space-y-1"><li>Vercel Edge</li><li>AWS</li><li>DigitalOcean</li></ul>
                                </div>
                            </div>
                        </div>
                    </section>

                </div>
            </div>
        </div>
    );
}
