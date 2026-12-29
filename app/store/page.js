import Link from 'next/link';
import { 
    ArrowRight, 
    Zap, 
    BarChart3, 
    Sparkles, 
    Layers, 
    Cpu, 
    ShieldCheck, 
    ChevronRight, 
    CheckCircle2,
    Lock,
    Clock,
    FileCode,
    Bot
} from 'lucide-react';
import StoreCatalog from '../../components/StoreCatalog';
import VaultPlatformsCatalog from '../../components/VaultPlatformsCatalog';
import NewsletterForm from '../../components/NewsletterForm';

/* ─────────────────────────────────────────────────────── */
/*  SEO METADATA                                          */
/* ─────────────────────────────────────────────────────── */
export const metadata = {
    title: "Vault — Turnkey Platforms & Automation Blueprints | whoisalfaz.me",
    description: "Acquire production-grade turnkey web applications, flagship concept builds, and 18 battle-tested n8n automation blueprints. Full commercial code licenses & white-glove cloud deployment.",
    alternates: {
        canonical: "https://whoisalfaz.me/store/",
    },
    openGraph: {
        title: "Vault — Turnkey Platforms & Automation Blueprints | whoisalfaz.me",
        description: "Acquire production-grade turnkey web applications, flagship concept builds, and 18 battle-tested n8n automation blueprints. Full commercial code licenses & white-glove cloud deployment.",
        url: "https://whoisalfaz.me/store/",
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
        images: ["/featured-image.png"],
        title: "Vault — Turnkey Platforms & Automation Blueprints | whoisalfaz.me",
        description: "Acquire production-grade turnkey web applications, flagship concept builds, and 18 battle-tested n8n automation blueprints. Full commercial code licenses & white-glove cloud deployment.",
    },
};

const products = [
    {
        planId: "plan_vhZzXEqVAiZNm",
        title: "30-Day Automation Master Bundle",
        price: 149,
        purchaseUrl: "https://whop.com/checkout/plan_vhZzXEqVAiZNm",
        category: "all",
        isBundle: true,
        image: "automations-for-saas-and-agencies-featured.webp",
        description: "Get the complete collection of all 18 production-ready n8n workflows, plus private Discord community access, a 12-month guarantee, and lifetime updates.",
        integrations: ["n8n", "OpenAI", "ManyChat", "monday.com", "HubSpot", "Brevo"]
    },
    {
        planId: "plan_LAxinedkQYitE",
        title: "AI Lead Enrichment Pipeline",
        price: 49,
        purchaseUrl: "https://whop.com/checkout/plan_LAxinedkQYitE",
        category: "ai-rag",
        image: "lead-enrichment-with-n8n-featured.webp",
        description: "Automate B2B lead enrichment & scoring in 5 minutes using Apollo.io, OpenAI, HubSpot, and Slack notifications.",
        integrations: ["n8n", "Apollo.io", "OpenAI", "HubSpot", "Slack"]
    },
    {
        planId: "plan_D71ZRfF5b5QXl",
        title: "RAG Knowledge Base Blueprint",
        price: 49,
        purchaseUrl: "https://whop.com/checkout/plan_D71ZRfF5b5QXl",
        category: "ai-rag",
        image: "n8n-rag-tutorial-featured.webp",
        description: "Connect n8n to vector databases (Pinecone/Qdrant) for high-context semantic search and RAG knowledge retrieval.",
        integrations: ["n8n", "Pinecone", "Qdrant", "OpenAI"]
    },
    {
        planId: "plan_S50L0qOB3IvIp",
        title: "Voice AI Sales Agent",
        price: 49,
        purchaseUrl: "https://whop.com/checkout/plan_S50L0qOB3IvIp",
        category: "ai-rag",
        image: "n8n-ai-receptionist-featured.webp",
        description: "Deploy a real-time voice receptionist using Twilio, ElevenLabs, and n8n to qualify leads and book appointments.",
        integrations: ["n8n", "Twilio", "ElevenLabs", "Google Calendar"]
    },
    {
        planId: "plan_dfb2j55Fv65Ae",
        title: "n8n AI Agent Nodes & Memory Buffer",
        price: 49,
        purchaseUrl: "https://whop.com/checkout/plan_dfb2j55Fv65Ae",
        category: "ai-rag",
        image: "n8n-ai-agent-tools-featured.webp",
        description: "Implement stateful multi-agent planning, prompt memory window buffers, and tool integrations inside n8n.",
        integrations: ["n8n", "OpenAI", "Pinecone", "Tavily Search"]
    },
    {
        planId: "plan_RV52CPVB9oXMO",
        title: "AdCreative.ai Automated Graphic Pipeline",
        price: 49,
        purchaseUrl: "https://whop.com/checkout/plan_RV52CPVB9oXMO",
        category: "ai-rag",
        image: "automate-client-reporting-with-n8n-featured.webp",
        description: "Automatically design conversion-focused banner ads using AdCreative.ai, Airtable, and Google Drive.",
        integrations: ["n8n", "AdCreative.ai", "Airtable", "Google Drive"]
    },
    {
        planId: "plan_1eHKseUiDbVb8",
        title: "Autonomous Cold Email Machine",
        price: 49,
        purchaseUrl: "https://whop.com/checkout/plan_1eHKseUiDbVb8",
        category: "outreach",
        image: "automate-personal-branding-with-n8n-featured.webp",
        description: "Launch automated outbound cold email sequences utilizing n8n, Smartlead, Instantly, and Apollo.io.",
        integrations: ["n8n", "Smartlead", "Instantly", "Apollo.io"]
    },
    {
        planId: "plan_S7pBfJZkektqQ",
        title: "ManyChat Async Webhook Queue",
        price: 19,
        purchaseUrl: "https://whop.com/checkout/plan_S7pBfJZkektqQ",
        category: "inbound",
        image: "capture-n8n-lead-data-from-wordpress-elementor-featured.webp",
        description: "High-throughput webhook queue template to handle viral social traffic without dropping webhook payloads.",
        integrations: ["n8n", "ManyChat", "Webhooks"]
    },
    {
        planId: "plan_w9KXzqC4XWnnp",
        title: "Apollo-to-Brevo CRM Sync",
        price: 19,
        purchaseUrl: "https://whop.com/checkout/plan_w9KXzqC4XWnnp",
        category: "outreach",
        image: "automated-email-follow-up-n8n-brevo-featured.webp",
        description: "Keep contact lists and marketing campaigns synchronized between Apollo.io prospecting and Brevo CRM.",
        integrations: ["n8n", "Apollo.io", "Brevo CRM"]
    },
    {
        planId: "plan_CufMiCuLoVPE1",
        title: "ManyChat WhatsApp Lead Capture",
        price: 19,
        purchaseUrl: "https://whop.com/checkout/plan_CufMiCuLoVPE1",
        category: "inbound",
        image: "outstanding-ideas-for-b2b-lead-capture-featured.webp",
        description: "ManyChat WhatsApp automation workflows for context-aware B2B lead capture, scoring, and Slack alerts.",
        integrations: ["n8n", "WhatsApp", "ManyChat", "Slack"]
    },
    {
        planId: "plan_yJk8svYXUtbdj",
        title: "Outbound LinkedIn Prospecting",
        price: 49,
        purchaseUrl: "https://whop.com/checkout/plan_yJk8svYXUtbdj",
        category: "outreach",
        image: "automated-content-research-by-alfaz-mahmud-rizve-featured.webp",
        description: "Automated LinkedIn connection invites and message sequence warming throttles to bypass account limits.",
        integrations: ["n8n", "LinkedIn API", "Apollo.io"]
    },
    {
        planId: "plan_RCBFP8rZBFkPP",
        title: "Multi-Step AI Outreach Agent",
        price: 49,
        purchaseUrl: "https://whop.com/checkout/plan_RCBFP8rZBFkPP",
        category: "outreach",
        image: "outstanding-ideas-for-b2b-lead-generation-featured.webp",
        description: "Autonomous B2B multi-step AI outreach agent utilizing n8n and OpenAI models for reply sentiment analysis.",
        integrations: ["n8n", "OpenAI", "Brevo CRM"]
    },
    {
        planId: "plan_OwdgMbXwj7heu",
        title: "ManyChat Instagram DM Funnel",
        price: 19,
        purchaseUrl: "https://whop.com/checkout/plan_OwdgMbXwj7heu",
        category: "inbound",
        image: "automated-youtube-shorts-generator-featured.webp",
        description: "Instagram DM comment-to-message triggers, lead magnet delivery, and CRM logging.",
        integrations: ["n8n", "ManyChat", "Instagram DM"]
    },
    {
        planId: "plan_g3hMmwEx3CcCz",
        title: "monday.com RevOps Recipes (12-pack)",
        price: 19,
        purchaseUrl: "https://whop.com/checkout/plan_g3hMmwEx3CcCz",
        category: "revops",
        image: "essential-n8n-core-nodes-by-alfaz-mahmud-rizve-featured.webp",
        description: "Get 12 battle-tested monday.com automation blueprints to handle lead onboarding, assignments, and deal logging.",
        integrations: ["n8n", "monday.com"]
    },
    {
        planId: "plan_UCPmOKMFlvb8m",
        title: "Databox RevOps Dashboard Pipeline",
        price: 19,
        purchaseUrl: "https://whop.com/checkout/plan_UCPmOKMFlvb8m",
        category: "revops",
        image: "n8n-google-analytics-4-pipeline-featured.webp",
        description: "Stream pipeline velocity, conversion metrics, and deal values straight to your Databox dashboards.",
        integrations: ["n8n", "Databox", "monday.com"]
    },
    {
        planId: "plan_e6tgQDrp9DMDx",
        title: "Self-Healing Error Handler",
        price: 49,
        purchaseUrl: "https://whop.com/checkout/plan_e6tgQDrp9DMDx",
        category: "revops",
        image: "n8n-debugging-error-handling-basics-featured.webp",
        description: "Global error-catching workflow that automatically captures execution logs, alerts Slack/Discord, and retries.",
        integrations: ["n8n", "Slack Webhooks", "Discord Webhooks"]
    },
    {
        planId: "plan_3uvQxwz9jOM88",
        title: "Trainual SOP Documenting Engine",
        price: 19,
        purchaseUrl: "https://whop.com/checkout/plan_3uvQxwz9jOM88",
        category: "revops",
        image: "n8n-workflow-design-best-practices-featured.webp",
        description: "Automatically document all n8n workflows into training SOPs inside Trainual as you deploy them.",
        integrations: ["n8n", "Trainual", "monday.com"]
    },
    {
        planId: "plan_lHnaCclctYENN",
        title: "Brevo CRM Automation Playbook",
        price: 19,
        purchaseUrl: "https://whop.com/checkout/plan_lHnaCclctYENN",
        category: "revops",
        image: "facebook-lead-ads-automation-by-alfaz-mahmud-rizve-featured.webp",
        description: "Complete Brevo marketing campaigns and transactional list management automation blueprints.",
        integrations: ["n8n", "Brevo CRM"]
    },
    {
        planId: "plan_xXfLHIWslz0Em",
        title: "Living Operations Manual Sync",
        price: 19,
        purchaseUrl: "https://whop.com/checkout/plan_xXfLHIWslz0Em",
        category: "revops",
        image: "n8n-production-workflows-by-alfaz-mahmud-rizve-featured.webp",
        description: "Keep operations manuals, Wikis, and SOP portals in sync with real-time automated database updates.",
        integrations: ["n8n", "Trainual", "monday.com"]
    }
];

const services = [
    {
        title: "Custom Workflow Automation",
        price: "Starting at $750",
        desc: "End-to-end n8n builds tailored to your exact revenue stack. Fully autonomous, self-healing, and production-hardened.",
        icon: Zap,
        slug: "/services/n8n-automation/",
    },
    {
        title: "Strategy & Growth Consulting",
        price: "$200/hour",
        desc: "Map your processes. Find the bottlenecks. Build the automation roadmap to cut costs and scale revenue on autopilot.",
        icon: BarChart3,
        slug: "/services/growth-consulting/",
    },
    {
        title: "Custom Full-Stack Applications",
        price: "Starting at $2,500",
        desc: "Bespoke web applications, internal portals, and client dashboards built from scratch with Next.js, Supabase, and Vercel.",
        icon: Sparkles,
        slug: "/services/custom-full-stack/",
    },
];

export default async function StorePage({ searchParams }) {
    const resolvedSearchParams = await searchParams;
    const isPreview = resolvedSearchParams?.preview === 'true';

    /* Schema.org JSON-LD */
    const jsonLd = [
        {
            "@context": "https://schema.org",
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
                    "name": "Vault",
                    "item": "https://whoisalfaz.me/store/"
                }
            ]
        }
    ];

    return (
        <main className="min-h-screen pb-32 pt-28 md:pt-36 bg-slate-50 dark:bg-[#0a0a0a] transition-colors duration-300">
            {/* JSON-LD */}
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
            />

            {/* BACKGROUND GRADIENT */}
            <div className="fixed inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-teal-500/10 via-slate-50 to-slate-50 dark:from-slate-900/40 dark:via-[#0a0a0a] dark:to-[#0a0a0a] -z-10 transition-colors duration-300" />

            {isPreview ? (
                /* ═══════════════════════════════════════════════════════ */
                /* AUTHORIZED PREVIEW CATALOG MODE                         */
                /* ═══════════════════════════════════════════════════════ */
                <div className="max-w-6xl mx-auto px-6 space-y-20">
                    {/* HERO SECTION */}
                    <section className="text-center max-w-4xl mx-auto space-y-6">
                        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-teal-500/10 border border-teal-500/20 text-teal-700 dark:text-teal-400 text-xs font-mono uppercase tracking-widest">
                            <span className="w-1.5 h-1.5 rounded-full bg-teal-500 dark:bg-teal-400 animate-pulse"></span>
                            VAULT PREVIEW // AUTHORIZED STAGING ACTIVE
                        </div>

                        <h1 className="text-4xl md:text-6xl lg:text-7xl font-black text-slate-900 dark:text-white leading-[1.05] tracking-tighter uppercase">
                            Vault{' '}
                            <span className="text-transparent bg-clip-text bg-gradient-to-r from-teal-500 via-purple-500 to-amber-500 dark:from-teal-400 dark:via-purple-400 dark:to-amber-300">
                                Systems
                            </span>
                        </h1>

                        <p className="text-lg md:text-xl text-slate-600 dark:text-slate-300 leading-relaxed max-w-3xl mx-auto">
                            Skip 3 to 6 months of engineering cycles. Explore and acquire commercial-grade turnkey web platforms, flagship concept builds, and battle-tested n8n automation blueprints with instant delivery and white-glove cloud deployment.
                        </p>

                        {/* Quick Anchor Jumps */}
                        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                            <a
                                href="#turnkey-platforms"
                                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider bg-slate-900 dark:bg-white text-white dark:text-slate-950 hover:bg-teal-700 dark:hover:bg-slate-200 transition-all shadow-md"
                            >
                                <Cpu size={14} /> Turnkey Platforms (6)
                            </a>
                            <a
                                href="#automation-blueprints"
                                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider bg-white dark:bg-white/[0.05] text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/10 border border-slate-200 dark:border-white/10 transition-all"
                            >
                                <Zap size={14} className="text-amber-500" /> n8n Workflows (18)
                            </a>
                            <a
                                href="#custom-services"
                                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider bg-white dark:bg-white/[0.05] text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/10 border border-slate-200 dark:border-white/10 transition-all"
                            >
                                <Sparkles size={14} className="text-purple-500" /> Done-For-You Services
                            </a>
                        </div>
                    </section>

                    {/* 1. TURNKEY WEB PLATFORMS SECTION */}
                    <section id="turnkey-platforms" className="scroll-mt-24 space-y-8">
                        <div className="border-b border-slate-200 dark:border-white/10 pb-6 flex flex-col md:flex-row md:items-end justify-between gap-4">
                            <div>
                                <div className="inline-flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-widest text-teal-600 dark:text-teal-400 mb-2">
                                    <Cpu size={14} /> TIER I: COMPLETE APPLICATION ARCHITECTURES
                                </div>
                                <h2 className="text-3xl md:text-5xl font-black text-slate-900 dark:text-white uppercase tracking-tight">
                                    Turnkey Platforms &amp; Concept Builds
                                </h2>
                                <p className="text-slate-600 dark:text-slate-400 text-base max-w-2xl mt-2">
                                    Production-hardened web applications and flagship prototypes ready for full commercial acquisition. Each includes unrestricted repository ownership, Supabase database schemas, and white-glove cloud deployment.
                                </p>
                            </div>

                            <Link
                                href="/portfolio/"
                                className="inline-flex items-center gap-1.5 text-xs font-bold text-teal-600 dark:text-teal-400 hover:underline uppercase tracking-wider shrink-0"
                            >
                                View Engineering Portfolio <ArrowRight size={13} />
                            </Link>
                        </div>

                        <VaultPlatformsCatalog />
                    </section>

                    {/* 2. N8N WORKFLOW TEMPLATES CATALOG */}
                    <section id="automation-blueprints" className="scroll-mt-24 border-t border-slate-200 dark:border-white/10 pt-20 space-y-8">
                        <div className="text-center max-w-3xl mx-auto space-y-3">
                            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-500/10 border border-purple-500/20 text-purple-600 dark:text-purple-400 text-xs font-mono uppercase tracking-widest">
                                <Zap size={14} /> TIER II: REVENUE &amp; AGENTIC AUTOMATION BLUEPRINTS
                            </div>
                            <h2 className="text-3xl md:text-5xl font-black text-slate-900 dark:text-white uppercase tracking-tight">
                                Production n8n Workflow Templates
                            </h2>
                            <p className="text-slate-600 dark:text-slate-400 text-base">
                                Battle-tested n8n blueprint templates to automate your RevOps, outbound prospecting, customer inbound funnels, and AI multi-agent pipelines. Instant Whop digital checkout.
                            </p>
                        </div>

                        <StoreCatalog products={products} />
                    </section>

                    {/* 3. SERVICES UPSELL */}
                    <section id="custom-services" className="scroll-mt-24 border-t border-slate-200 dark:border-white/5 pt-20">
                        <div className="text-center mb-14">
                            <span className="text-[10px] font-black text-slate-500 dark:text-slate-400 uppercase tracking-[0.3em] mb-4 block">
                                TIER III: BESPOKE ENGINEERING &amp; ROADMAPPING
                            </span>
                            <h2 className="text-3xl md:text-5xl font-black text-slate-900 dark:text-white uppercase tracking-tighter mb-4">
                                Need A Custom Architecture{' '}
                                <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-600 to-teal-600 dark:from-purple-400 dark:to-teal-400">
                                    Built For You?
                                </span>
                            </h2>
                            <p className="text-slate-600 dark:text-slate-400 text-lg max-w-2xl mx-auto">
                                Turnkey platforms and blueprints give you an instant foundation. For custom proprietary logic, legacy API integrations, and enterprise hardening, let us build your custom stack.
                            </p>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            {services.map((s) => {
                                const SIcon = s.icon;
                                return (
                                    <Link
                                        key={s.title}
                                        href={s.slug}
                                        className="bg-white dark:bg-[#0c0c0c] border border-slate-200 dark:border-purple-500/20 rounded-2xl p-7 shadow-xl dark:shadow-none hover:border-purple-500/50 hover:shadow-2xl transition-all group overflow-hidden relative block"
                                    >
                                        <div className="absolute inset-0 bg-purple-500/5 opacity-0 group-hover:opacity-100 transition-opacity" />

                                        <div className="relative z-10">
                                            <div className="w-12 h-12 rounded-xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center mb-5">
                                                <SIcon size={22} className="text-purple-600 dark:text-purple-400" />
                                            </div>
                                            <h3 className="text-slate-900 dark:text-white font-black text-lg mb-2 uppercase tracking-tight">{s.title}</h3>
                                            <p className="text-slate-600 dark:text-slate-400 text-sm leading-relaxed mb-6">{s.desc}</p>
                                            <div className="flex items-center justify-between">
                                                <span className="text-purple-600 dark:text-purple-400 font-black text-sm uppercase tracking-wider">{s.price}</span>
                                                <span className="inline-flex items-center gap-1 text-purple-600 dark:text-purple-400 text-sm font-bold group-hover:text-purple-700 dark:group-hover:text-purple-300 transition-colors">
                                                    Learn More <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
                                                </span>
                                            </div>
                                        </div>
                                    </Link>
                                );
                            })}
                        </div>
                    </section>
                </div>
            ) : (
                <div className="max-w-4xl mx-auto px-6 space-y-16">
                    {/* §1 — INTRO */}
                    <section className="space-y-5">
                        <h1 className="text-4xl md:text-6xl font-black text-slate-900 dark:text-white uppercase tracking-tight leading-none">
                            Vault
                        </h1>
                        <p className="text-slate-600 dark:text-slate-300 text-base md:text-lg leading-relaxed">
                            The Vault is the store for whoisalfaz.me. It holds three things: 18 n8n workflow blueprints you can import and run yourself, 6 turnkey web platforms you can buy with full source code, and done-for-you automation and development services.
                        </p>
                        <p className="text-slate-600 dark:text-slate-300 text-base md:text-lg leading-relaxed">
                            Access is currently on a waitlist while commercial licensing and live sandbox environments are finished. Join the list below and you will be emailed when a batch opens. Nothing on this page is a subscription: the blueprints and platforms are one-off purchases, and you own the code you buy.
                        </p>
                    </section>

                    {/* §2 — WHAT IS IN THE VAULT */}
                    <section className="space-y-5">
                        <h2 className="text-2xl md:text-4xl font-black text-slate-900 dark:text-white uppercase tracking-tight">
                            What is in the Vault
                        </h2>
                        <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                            There are three tiers, and they solve different problems.
                        </p>
                        <div className="space-y-4">
                            <div>
                                <h3 className="text-lg font-bold text-slate-900 dark:text-white">Tier 1 — n8n workflow blueprints</h3>
                                <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                                    18 workflow files for n8n. Each one is a JSON file you import into your own n8n instance. They cover AI and RAG pipelines, outbound prospecting, inbound lead capture, and RevOps reporting. Prices are $19 or $49 per workflow, or $149 for all 18 as one bundle.
                                </p>
                            </div>
                            <div>
                                <h3 className="text-lg font-bold text-slate-900 dark:text-white">Tier 2 — Turnkey web platforms</h3>
                                <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                                    6 finished web applications, built as concept builds and demos on this site. Each one comes with the full repository, the database schema, and deployment to your own accounts. Prices run from $950 to $2,200, depending on the platform.
                                </p>
                            </div>
                            <div>
                                <h3 className="text-lg font-bold text-slate-900 dark:text-white">Tier 3 — Done-for-you services</h3>
                                <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                                    Custom n8n builds, growth consulting, and custom full-stack applications, priced separately. These are for work that does not fit a fixed template.
                                </p>
                            </div>
                        </div>
                    </section>

                    {/* §3 — THE 6 TURNKEY PLATFORMS */}
                    <section className="space-y-6">
                        <h2 className="text-2xl md:text-4xl font-black text-slate-900 dark:text-white uppercase tracking-tight">
                            The 6 turnkey platforms
                        </h2>
                        <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                            Each platform below lists what it is, who it fits, what you get, the price, and the delivery time stated in the Vault catalogue. Every platform purchase includes the same four things: the full Git repository with no vendor lock-in, the PostgreSQL / Supabase schema with migrations and row-level security, white-glove deployment to your Vercel or Cloudflare account (DNS, SSL, environment secrets included), and a 30-day warranty with a 1-on-1 handover walkthrough. There is no monthly platform fee — you deploy on your own infrastructure.
                        </p>
                        <div className="space-y-6">
                            <div>
                                <h3 className="text-lg font-bold text-slate-900 dark:text-white">Heaven Atelier — $1,850, 3–5 business days</h3>
                                <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                                    A luxury interior and bespoke furniture studio site with an interactive timber and material lens, a consultation tray that dispatches over WhatsApp, and a production and fabrication CMS with payment reconciliation. Built with React 19, Tailwind CSS, and Supabase. Best for luxury ateliers, bespoke furniture makers, architectural joineries, and high-end design studios.
                                </p>
                            </div>
                            <div>
                                <h3 className="text-lg font-bold text-slate-900 dark:text-white">Urban Harvest Cafe — $1,400, 2–4 business days</h3>
                                <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                                    A kitchen operating system and real-time food ordering PWA for solo cafe operations. It has hands-free voice order reading, Supabase Realtime kitchen dispatch with a 5-second polling fallback, Telegram order alerts, and menu, seat, and branding setup. Built with Next.js 14, TypeScript, and Zustand. Best for artisan cafes, cloud kitchens, bakeries, and fast-casual restaurant operators.
                                </p>
                            </div>
                            <div>
                                <h3 className="text-lg font-bold text-slate-900 dark:text-white">Veloryc — $1,650, 3–5 business days</h3>
                                <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                                    A headless e-commerce storefront for premium skincare, with guest checkout, a headless command center for live order dispatch, a conversion-focused cart drawer, and dynamic product recommendations. Built with Next.js App Router and Supabase, with Edge Functions. Best for DTC skincare, cosmetic brands, boutique fashion, and luxury consumer goods.
                                </p>
                            </div>
                            <div>
                                <h3 className="text-lg font-bold text-slate-900 dark:text-white">Spectre — $2,200, 4–6 business days</h3>
                                <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                                    An interactive 3D product showcase built with React Three Fiber and Three.js, with an exploded-view 3D disassembly, a progressive buffering engine that holds 60FPS scrolling, and mobile touch controls with a WebGL fallback. Best for consumer electronics, industrial hardware, luxury watches, and 3D product showcases.
                                </p>
                            </div>
                            <div>
                                <h3 className="text-lg font-bold text-slate-900 dark:text-white">CashOps — $1,250, 2–4 business days</h3>
                                <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                                    A personal finance and revenue telemetry dashboard with optimistic balance updates, a bulk CSV parser with schema validation, a multi-account transaction ledger in Supabase, and monthly reconciliation with cashflow projection. Built with Next.js, Server Actions, and Recharts. Best for founders, freelance consultants, agencies, and fintech telemetry dashboards.
                                </p>
                            </div>
                            <div>
                                <h3 className="text-lg font-bold text-slate-900 dark:text-white">CareerOps — $950, 2–3 business days</h3>
                                <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                                    A privacy-first AI career and resume tool. It parses resumes in the browser with no personal data retained, generates role-match dossiers through a webhook-driven n8n workflow, and exports PDFs with configurable scoring. Built with Next.js and TypeScript plus an n8n orchestration workflow. Best for recruiting agencies, career coaches, university portals, and HR tech startups.
                                </p>
                            </div>
                        </div>
                    </section>

                    {/* §4 — THE 18 N8N BLUEPRINTS */}
                    <section className="space-y-6">
                        <h2 className="text-2xl md:text-4xl font-black text-slate-900 dark:text-white uppercase tracking-tight">
                            The 18 n8n blueprints
                        </h2>
                        <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                            All 18 are workflow JSON files for n8n, sold through Whop checkout. Each one lists the tools it connects to, so you can check before buying whether you already have the accounts it needs. You need your own n8n instance (self-hosted or cloud) and accounts for the third-party tools in each workflow; the workflow file itself is the product.
                        </p>
                        <div className="space-y-5">
                            <div>
                                <h3 className="text-lg font-bold text-slate-900 dark:text-white">AI and RAG — 5 workflows, $49 each</h3>
                                <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                                    AI Lead Enrichment Pipeline (Apollo.io, OpenAI, HubSpot, Slack — enriches and scores B2B leads); RAG Knowledge Base Blueprint (Pinecone or Qdrant, OpenAI — semantic search and retrieval); Voice AI Sales Agent (Twilio, ElevenLabs, Google Calendar — a voice receptionist that qualifies leads and books appointments); n8n AI Agent Nodes &amp; Memory Buffer (OpenAI, Pinecone, Tavily — stateful multi-agent planning with memory windows); AdCreative.ai Automated Graphic Pipeline (AdCreative.ai, Airtable, Google Drive — automated banner ad design).
                                </p>
                            </div>
                            <div>
                                <h3 className="text-lg font-bold text-slate-900 dark:text-white">Outbound — 4 workflows</h3>
                                <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                                    Autonomous Cold Email Machine, $49 (Smartlead, Instantly, Apollo.io — automated cold email sequences); Outbound LinkedIn Prospecting, $49 (LinkedIn API, Apollo.io — connection invites and message sequences with warming throttles); Multi-Step AI Outreach Agent, $49 (OpenAI, Brevo — multi-step outreach with reply sentiment analysis); Apollo-to-Brevo CRM Sync, $19 (Apollo.io, Brevo — keeps prospecting lists and campaigns in sync).
                                </p>
                            </div>
                            <div>
                                <h3 className="text-lg font-bold text-slate-900 dark:text-white">Inbound — 3 workflows, $19 each</h3>
                                <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                                    ManyChat Async Webhook Queue (ManyChat, webhooks — a high-throughput queue for traffic spikes); ManyChat WhatsApp Lead Capture (WhatsApp, ManyChat, Slack — lead capture, scoring, and alerts); ManyChat Instagram DM Funnel (ManyChat, Instagram DM — comment-to-message triggers, lead magnet delivery, and CRM logging).
                                </p>
                            </div>
                            <div>
                                <h3 className="text-lg font-bold text-slate-900 dark:text-white">RevOps — 6 workflows</h3>
                                <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                                    Self-Healing Error Handler, $49 (Slack and Discord webhooks — catches failed executions, logs them, alerts, and retries); monday.com RevOps Recipes, $19 (12 blueprints for lead onboarding, assignments, and deal logging); Databox RevOps Dashboard Pipeline, $19 (Databox, monday.com — pipeline velocity and deal values to dashboards); Trainual SOP Documenting Engine, $19 (Trainual, monday.com — documents workflows into training SOPs as you deploy them); Brevo CRM Automation Playbook, $19 (Brevo — campaigns and transactional list management); Living Operations Manual Sync, $19 (Trainual, monday.com — keeps manuals, wikis, and SOP portals in sync).
                                </p>
                            </div>
                            <div>
                                <h3 className="text-lg font-bold text-slate-900 dark:text-white">The bundle — $149</h3>
                                <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                                    The 30-Day Automation Master Bundle includes all 18 workflows, plus private Discord community access, a 12-month guarantee, and lifetime updates. Bought separately, the 18 workflows cost $612 (nine at $49 and nine at $19), so the bundle saves $463 against the single prices.
                                </p>
                            </div>
                        </div>
                    </section>

                    {/* §5 — DONE-FOR-YOU SERVICES */}
                    <section className="space-y-5">
                        <h2 className="text-2xl md:text-4xl font-black text-slate-900 dark:text-white uppercase tracking-tight">
                            Done-for-you services
                        </h2>
                        <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                            If a fixed template does not fit, there are three services. Custom Workflow Automation starts at $750: end-to-end n8n builds for your revenue stack. Strategy &amp; Growth Consulting is $200 an hour: process mapping, bottleneck finding, and an automation roadmap. Custom Full-Stack Applications start at $2,500: bespoke web applications, internal portals, and client dashboards built with Next.js, Supabase, and Vercel. Each service has its own page under /services/.
                        </p>
                        <div className="flex flex-wrap gap-3">
                            {services.map((s) => (
                                <Link
                                    key={s.title}
                                    href={s.slug}
                                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider bg-white dark:bg-white/[0.05] text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/10 border border-slate-200 dark:border-white/10 transition-all"
                                >
                                    {s.title} — {s.price} <ArrowRight size={13} />
                                </Link>
                            ))}
                        </div>
                    </section>

                    {/* §6 — HOW BUYING WORKS */}
                    <section className="space-y-5">
                        <h2 className="text-2xl md:text-4xl font-black text-slate-900 dark:text-white uppercase tracking-tight">
                            How buying works, and what to expect
                        </h2>
                        <ol className="list-decimal list-inside space-y-3 text-slate-600 dark:text-slate-300 leading-relaxed">
                            <li>Join the waitlist below with your email. You will be notified when the Vault opens for your batch.</li>
                            <li>When it opens, you buy a blueprint or a platform through checkout. Blueprints are delivered as workflow files; platforms are handed over as a repository transfer with deployment to your accounts.</li>
                            <li>You deploy on your own infrastructure — your Vercel, Supabase, and n8n accounts. There is no monthly fee to the Vault after purchase.</li>
                            <li>Platform purchases include a 30-day warranty and a handover walkthrough. Blueprint purchases include lifetime updates when bought as the bundle.</li>
                        </ol>
                        <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                            Two honest notes. First, the platforms started as concept builds and demos on this site; they are offered as turnkey code, not as software with an uptime promise. Second, the workflows connect to third-party tools with their own pricing — n8n, OpenAI, Apollo.io, Brevo, and the rest are not included in the workflow price, and you will need accounts with them where a workflow uses them.
                        </p>
                    </section>

                    {/* WAITLIST — kept as-is */}
                    <section className="space-y-4 border-t border-slate-200 dark:border-white/10 pt-10">
                        <h2 className="text-2xl md:text-4xl font-black text-slate-900 dark:text-white uppercase tracking-tight">
                            Join the waitlist
                        </h2>
                        <div className="w-full max-w-md space-y-3">
                            <NewsletterForm source="vault_waitlist" />
                            <p className="text-[11px] font-mono text-slate-400 uppercase tracking-widest">
                                Enter your email for priority batch deployment notification
                            </p>
                        </div>
                        <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                            Join the waitlist and you will be emailed when the next batch opens.
                        </p>
                        <div className="pt-4">
                            <Link
                                href="/"
                                className="hover:text-teal-600 dark:hover:text-white transition-colors uppercase tracking-wider font-bold text-xs text-slate-500 dark:text-slate-400"
                            >
                                ← Back to Homepage
                            </Link>
                        </div>
                    </section>
                </div>
            )}
        </main>
    );
}
