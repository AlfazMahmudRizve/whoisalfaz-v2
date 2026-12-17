import LazyAuditTool from '../../components/LazyAuditTool';
import AuditBadgeSection from '../../components/AuditBadgeSection';
import AuditContentFooter from '../../components/footers/AuditContentFooter';

export const metadata = {
    title: "Free Website Audit – SEO, AI Readiness & Security | whoisalfaz",
    description: "Run a free website audit: Performance, SEO Basics, AI crawler access, Crawlability and Security headers, with a ranked fix list. No signup — results first.",
    alternates: {
        canonical: 'https://whoisalfaz.me/audit/',
    },
    openGraph: {
        title: "Free Website Audit – SEO, AI Readiness & Security",
        description: "Performance, SEO Basics, AI crawler access, Crawlability and Security — checked live, with fixes ranked by impact. No signup.",
        url: 'https://whoisalfaz.me/audit/',
        type: 'website',
        siteName: 'whoisalfaz',
        images: [
            {
                url: 'https://whoisalfaz.me/featured-image.png',
                width: 1200,
                height: 630,
                alt: 'Free Website Audit Tool – whoisalfaz',
            },
        ],
    },
    twitter: {
        card: 'summary_large_image',
        title: "Free Website Audit – SEO, AI Readiness & Security",
        description: "Checked live: Performance, SEO Basics, AI crawler access, Crawlability, Security. Ranked fix list, no signup.",
        images: ['https://whoisalfaz.me/featured-image.png'],
    }
};

const auditJsonLd = {
    "@context": "https://schema.org",
    "@graph": [
        {
            "@type": "WebApplication",
            "name": "whoisalfaz Free Website Audit",
            "url": "https://whoisalfaz.me/audit/",
            "image": "https://whoisalfaz.me/featured-image.png",
            "applicationCategory": "BusinessApplication",
            "operatingSystem": "All",
            "browserRequirements": "Requires HTML5-compatible browser",
            "offers": {
                "@type": "Offer",
                "price": "0.00",
                "priceCurrency": "USD"
            },
            "featureList": [
                "Performance check with Google PageSpeed lab data when available",
                "SEO Basics: title, meta description, headings, structured data",
                "AI Readiness: AI crawler rules in robots.txt, llms.txt, structured data",
                "Crawlability: robots.txt, sitemap, redirect chain",
                "Security: HTTPS, certificate, security headers",
                "Ranked fix list with impact and estimated minutes"
            ]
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
                    "name": "Free Website Audit",
                    "item": "https://whoisalfaz.me/audit/"
                }
            ]
        },
        {
            "@type": "FAQPage",
            "mainEntity": [
                {
                    "@type": "Question",
                    "name": "Is this website audit free?",
                    "acceptedAnswer": {
                        "@type": "Answer",
                        "text": "Yes. You can run it without an account or payment. Runs are rate-limited per connection so the tool stays available for everyone."
                    }
                },
                {
                    "@type": "Question",
                    "name": "What does the audit check?",
                    "acceptedAnswer": {
                        "@type": "Answer",
                        "text": "Five categories with published weights: Performance, SEO Basics, AI Readiness, Crawlability and Security. The page is fetched live and its server-rendered HTML is checked. Anything that could not be measured is shown as not checked: a whole category that could not be measured is excluded from the overall score, and a not-checked finding inside a measured category deducts nothing — never scored as zero."
                    }
                },
                {
                    "@type": "Question",
                    "name": "What is AI Readiness?",
                    "acceptedAnswer": {
                        "@type": "Answer",
                        "text": "Whether AI crawlers can reach and read your site: robots.txt rules for AI search crawlers (OAI-SearchBot, ChatGPT-User, PerplexityBot), with training-crawler rules reported without scoring them, structured data, and llms.txt. It does not measure whether AI answers mention your site — that needs prompt tracking data this free tool does not collect."
                    }
                },
                {
                    "@type": "Question",
                    "name": "What is a good audit score?",
                    "acceptedAnswer": {
                        "@type": "Answer",
                        "text": "Grades run A (90 and above), B (80+), C (70+), D (50+) and F below that. The ranked fix list matters more than the number: it shows what to fix first, with impact and estimated minutes."
                    }
                },
                {
                    "@type": "Question",
                    "name": "How often should I audit my website?",
                    "acceptedAnswer": {
                        "@type": "Answer",
                        "text": "After a major deployment or design change, and about once a month otherwise. New shared result links carry the date they were checked and work for 30 days from the run, then expire; the step-by-step plan emailed to you stays in your inbox. Re-run the audit for a current score."
                    }
                }
            ]
        }
    ]
};

export default function AuditPage() {
    return (
        <main className="min-h-screen bg-slate-50 px-4 pb-20 pt-32 transition-colors duration-300 dark:bg-[#0a0a0a] sm:px-6">
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: JSON.stringify(auditJsonLd) }}
            />

            <div className="mx-auto max-w-6xl">
                <div className="mx-auto mb-12 max-w-3xl text-center">
                    <h1 className="mb-6 text-4xl font-bold leading-tight text-slate-900 transition-colors duration-300 dark:text-white md:text-5xl">
                        Free Website <span className="text-teal-600 dark:text-teal-400">Audit</span>
                    </h1>
                    <p className="text-lg leading-relaxed text-slate-500 transition-colors duration-300 dark:text-slate-400">
                        Most free graders guess. This one shows its work: five
                        categories, published weights, every finding listed —
                        passed, flagged, and not checked.
                    </p>
                    <ul className="mt-6 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm text-slate-500 dark:text-slate-400">
                        <li>Checks across 5 categories. Weights published.</li>
                        <li>AI crawler access checked: OAI-SearchBot, ChatGPT-User, PerplexityBot.</li>
                        <li>No signup. Results first, email only if you want the fix list.</li>
                    </ul>
                </div>

                <section className="mb-16">
                    <LazyAuditTool variant="full" />
                </section>

                <AuditBadgeSection />

                <AuditContentFooter />
            </div>
        </main>
    );
}
