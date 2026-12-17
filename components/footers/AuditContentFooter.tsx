'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Shield, Globe, Zap, Search, Bot, ChevronDown, CheckCircle, ArrowRight, Wrench, Calculator, MessageSquare, BookOpen } from 'lucide-react';

const checks = [
  {
    icon: Zap,
    title: 'Performance (30% of score)',
    color: 'text-teal-700 dark:text-teal-400',
    bg: 'bg-teal-500/10',
    border: 'border-teal-500/20',
    description:
      'Google PageSpeed Insights lab data for mobile when it answers: performance score, First Contentful Paint, Largest Contentful Paint, Cumulative Layout Shift, Total Blocking Time and Speed Index. Lab data is a simulated load, labelled as such. When PageSpeed does not answer, the category falls back to a clearly labelled server-response check, or is shown as not measured.',
    linkText: 'Improve your performance with headless architecture →',
    linkHref: '/services/',
  },
  {
    icon: Search,
    title: 'SEO Basics (25% of score)',
    color: 'text-blue-700 dark:text-blue-400',
    bg: 'bg-blue-500/10',
    border: 'border-blue-500/20',
    description:
      'The server-rendered HTML search engines read first: indexability (noindex), title and meta description length, canonical, viewport, Open Graph and Twitter cards, headings, image alt text and dimensions, visible word count, internal links, language and charset. Text added by JavaScript after load is not counted, and the report says so.',
    linkText: 'Scale your SEO & Organic Growth →',
    linkHref: '/services/seo-organic-growth/',
  },
  {
    icon: Bot,
    title: 'AI Readiness (20% of score)',
    color: 'text-violet-700 dark:text-violet-400',
    bg: 'bg-violet-500/10',
    border: 'border-violet-500/20',
    description:
      'Can AI crawlers reach and read your site? Robots.txt rules for AI search crawlers (OAI-SearchBot, ChatGPT-User, PerplexityBot), training-crawler rules reported without scoring them, JSON-LD structured data and identity schema, question-shaped headings, and llms.txt presence. This measures access and machine-readability only — not whether AI answers mention your site.',
    linkText: 'See the SEO & AI search services →',
    linkHref: '/services/seo-organic-growth/',
  },
  {
    icon: Globe,
    title: 'Crawlability (15% of score)',
    color: 'text-amber-700 dark:text-amber-400',
    bg: 'bg-amber-500/10',
    border: 'border-amber-500/20',
    description:
      'Can crawlers get in? Page status, HTTPS redirect, redirect chain length, robots.txt readability and whether it allows this page, sitemap presence, URL count, lastmod honesty and a sample of sitemap URLs checked live, plus DNS resolution and IPv6. A side file that cannot be fetched is shown as not checked, never scored as missing.',
    linkText: 'Compare 5 best Screaming Frog alternatives for crawl audits →',
    linkHref: '/blog/screaming-frog-alternatives-free-seo-audit-tools/',
  },
  {
    icon: Shield,
    title: 'Security (10% of score)',
    color: 'text-green-700 dark:text-green-400',
    bg: 'bg-green-500/10',
    border: 'border-green-500/20',
    description:
      'HTTPS and the TLS certificate expiry read from the handshake, six security headers (HSTS, Content-Security-Policy, X-Content-Type-Options, frame protection, Referrer-Policy, Permissions-Policy), and mixed content on HTTPS pages. Plain HTTP is scored here once, not deducted again in another category.',
    linkText: 'Harden your site with a custom full-stack build →',
    linkHref: '/services/custom-full-stack/',
  },
];

const tips = [
  {
    text: 'Enable HSTS and configure a Content-Security-Policy header to protect against XSS and clickjacking attacks.',
    linkText: 'We can set this up for you',
    linkHref: '/services/custom-full-stack/',
  },
  {
    text: 'Compress images to WebP or AVIF format and lazy-load below-the-fold content to improve your PageSpeed score.',
    linkText: 'See how headless architecture is built',
    linkHref: '/services/',
  },
  {
    text: 'Create a complete sitemap.xml listing all important pages and reference it in your robots.txt file.',
    linkText: 'Get your sitemap audited by an SEO & Organic Growth expert',
    linkHref: '/services/seo-organic-growth/',
  },
  {
    text: 'Write a meta title between 50-60 characters and a meta description between 120-160 characters for every page.',
    linkText: 'Learn more about on-page SEO fundamentals',
    linkHref: '/services/seo-organic-growth/',
  },
  {
    text: 'Set up automatic SSL certificate renewal to prevent expiration warnings that drive visitors away.',
    linkText: 'Talk to us about SSL and deployment automation',
    linkHref: '/contact/',
  },
  {
    text: 'Use a Content Delivery Network (CDN) to reduce DNS latency and serve assets from edge locations globally.',
    linkText: 'Explore our headless infrastructure solutions',
    linkHref: '/services/',
  },
];

const faqs = [
  {
    q: 'Is this website audit tool free?',
    a: 'Yes, free, with no account and no payment. Runs are rate-limited per connection (2 per minute, 10 per hour; a rival comparison counts as two) so the tool stays available for everyone. Results come first; email is only used if you ask for the fix list, and that request also adds you to the whoisalfaz.me list — unsubscribe anytime.',
    link: { text: 'Calculate your automation ROI too — it is free', href: '/labs/roi/' },
  },
  {
    q: 'How accurate is this website audit?',
    a: 'It shows its work. The page is fetched live and its server-rendered HTML is checked, plus robots.txt, sitemap and llms.txt. Performance is Google PageSpeed lab data when available — a simulated mobile load, not field data from your visitors — and is labelled when it falls back to a server-response check or is not measured. A whole category that could not be measured is excluded from the overall score (the remaining categories are renormalised), and a not-checked finding inside a measured category deducts nothing — never scored as zero.',
    link: { text: 'Compare 5 best Screaming Frog alternatives for deep technical crawls', href: '/blog/screaming-frog-alternatives-free-seo-audit-tools/' },
  },
  {
    q: 'What is a good website audit score?',
    a: 'Grades are published: A at 90 and above, B at 80+, C at 70+, D at 50+, F below that. Category weights are published too (Performance 30, SEO Basics 25, AI Readiness 20, Crawlability 15, Security 10). The ranked fix list matters more than the number: it shows what to fix first, with impact and estimated minutes.',
    link: { text: 'Get deep-dive SEO & Organic Growth architecture', href: '/services/seo-organic-growth/' },
  },
  {
    q: 'What does AI Readiness measure — and what does it not?',
    a: 'Whether AI crawlers can reach and read the site: robots.txt rules for named AI crawlers, structured data, and llms.txt. It does not measure whether ChatGPT, Perplexity or any other assistant mentions or cites your site — that needs prompt-tracking data this free tool does not collect, so it never claims it.',
    link: { text: 'Read the technical blog and guides', href: '/blog/' },
  },
  {
    q: 'How often should I audit my website?',
    a: 'After a major deployment or design change, and about once a month otherwise. Certificates, headers and robots rules change without you noticing. New shared result links carry the date they were checked and work for 30 days from the run, then expire; the step-by-step plan emailed to you stays in your inbox. Re-run the audit for a current score.',
    link: { text: 'Automate your monitoring with custom workflows', href: '/services/n8n-automation/' },
  },
  {
    q: 'What should I fix first if my score is low?',
    a: 'Follow the ranked fix list in the report — it is ordered by impact, then effort. Critical findings (a page blocked from indexing, AI search crawlers blocked, plain HTTP) come first; the verdict sentence names them.',
    link: { text: 'Let us fix it for you — book a free consultation', href: '/contact/' },
  },
];

const freeTools = [
  {
    icon: Calculator,
    title: 'ROI Calculator',
    description: 'Estimate how much time and money automation could save your business.',
    href: '/labs/roi/',
    color: 'text-emerald-500 dark:text-emerald-400',
    bg: 'bg-emerald-500/10',
    border: 'border-emerald-500/20',
  },
  {
    icon: MessageSquare,
    title: 'AI Chat Assistant',
    description: 'Ask questions about automation, SEO, and technical architecture.',
    href: '/labs/chat/',
    color: 'text-blue-500 dark:text-blue-400',
    bg: 'bg-blue-500/10',
    border: 'border-blue-500/20',
  },
  {
    icon: BookOpen,
    title: 'Technical Blog & Guides',
    description: 'In-depth guides on n8n automation, headless CMS, and growth engineering.',
    href: '/blog/',
    color: 'text-purple-500 dark:text-purple-400',
    bg: 'bg-purple-500/10',
    border: 'border-purple-500/20',
  },
];

export default function AuditContentFooter() {
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  return (
    <section className="max-w-6xl mx-auto mt-16 sm:mt-24 md:mt-32 space-y-16 sm:space-y-24 md:space-y-32 px-4 sm:px-6">
      {/* ─── WHAT DOES THIS TOOL CHECK? ─── */}
      <div>
        <h2 className="text-3xl md:text-4xl font-black text-slate-900 dark:text-white mb-4 uppercase tracking-tight text-center transition-colors duration-300">
          What does our free website <span className="text-teal-700 dark:text-blue-400">audit tool check?</span>
        </h2>
        <p className="text-slate-500 dark:text-slate-400 text-center max-w-2xl mx-auto mb-16 leading-relaxed transition-colors duration-300 text-[15px]">
          This free audit checks one page across five categories — Performance, SEO Basics, AI Readiness, Crawlability and Security — with each category weight published next to its score. It reads the server-rendered HTML plus robots.txt, sitemap and llms.txt, then lists the fixes in the order we would do them.
        </p>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {checks.map((check) => (
            <div
              key={check.title}
              className={`p-6 rounded-2xl bg-white dark:bg-white/[0.02] border border-slate-200 dark:border-white/5 hover:border-slate-300 dark:hover:border-white/10 transition-all duration-300 group shadow-sm dark:shadow-none flex flex-col`}
            >
              <div
                className={`w-12 h-12 rounded-xl ${check.bg} border ${check.border} flex items-center justify-center ${check.color} mb-5 group-hover:scale-110 transition-transform`}
              >
                <check.icon size={22} />
              </div>
              <h3 className="text-slate-900 dark:text-white font-bold text-lg mb-3 uppercase tracking-tight transition-colors">
                {check.title}
              </h3>
              <p className="text-slate-500 dark:text-slate-400 text-sm leading-relaxed transition-colors mb-4 flex-grow">{check.description}</p>
              <Link
                href={check.linkHref}
                className={`${check.color} text-xs font-bold uppercase tracking-widest flex items-center gap-1 group-hover:gap-2 transition-all hover:underline`}
              >
                {check.linkText}
              </Link>
            </div>
          ))}
        </div>
      </div>

      {/* ─── HOW TO IMPROVE YOUR SCORE ─── */}
      <div className="max-w-4xl mx-auto">
        <h2 className="text-3xl md:text-4xl font-black text-slate-900 dark:text-white mb-4 uppercase tracking-tight text-center transition-colors duration-300">
          How can you improve your <span className="text-teal-700 dark:text-teal-400">website audit score?</span>
        </h2>
        <p className="text-slate-500 dark:text-slate-400 text-center max-w-2xl mx-auto mb-12 leading-relaxed transition-colors duration-300 text-[15px]">
          You can improve your website audit score by compressing your images to next-generation formats (WebP/AVIF), installing and renewing security SSL certificates, enforcing HTTPS redirects, and validating metadata lengths. Start with these high-impact solutions, or consult with us directly to handle these technical fixes.
        </p>
        <div className="grid md:grid-cols-2 gap-4">
          {tips.map((tip, i) => (
            <div
              key={i}
              className="flex flex-col gap-3 p-5 rounded-xl bg-white dark:bg-white/[0.02] border border-slate-200 dark:border-white/5 hover:border-teal-500/20 transition-all shadow-sm dark:shadow-none"
            >
              <div className="flex gap-4">
                <div className="flex-shrink-0 w-8 h-8 rounded-lg bg-teal-500/10 border border-teal-500/20 flex items-center justify-center text-teal-500 dark:text-teal-400">
                  <CheckCircle size={16} />
                </div>
                <p className="text-slate-600 dark:text-slate-300 text-sm leading-relaxed font-medium transition-colors">{tip.text}</p>
              </div>
              <Link
                href={tip.linkHref}
                className="ml-12 text-teal-700 dark:text-blue-400 text-xs font-bold hover:underline transition-colors"
              >
                {tip.linkText} →
              </Link>
            </div>
          ))}
        </div>
      </div>

      {/* ─── DEEP-DIVE TECHNICAL ANALYSIS ─── */}
      <div className="max-w-4xl mx-auto">
        <h2 className="text-3xl md:text-4xl font-black text-slate-900 dark:text-white mb-6 uppercase tracking-tight text-center transition-colors duration-300">
          Deep-Dive Technical Analysis: Understanding <span className="text-teal-700 dark:text-blue-400">Audit Metrics</span>
        </h2>
        <div className="space-y-6 text-slate-500 dark:text-slate-400 text-[15px] leading-relaxed transition-colors duration-300">
          <p>
            The methodology, plainly: one live fetch of the page, its server-rendered HTML parsed and checked, plus robots.txt, sitemap and llms.txt fetched from the same origin. Every finding traces to something measured in that fetch, and the category weights are published next to the scores. What the tool cannot measure \u2014 rankings, traffic, whether AI answers cite you \u2014 it does not claim.
          </p>
          <div className="grid md:grid-cols-3 gap-6 my-8">
            <div className="p-5 rounded-2xl bg-white dark:bg-white/[0.02] border border-slate-200 dark:border-white/5 hover:border-slate-300 dark:hover:border-white/10 transition-colors shadow-sm dark:shadow-none">
              <h3 className="text-slate-900 dark:text-white font-bold text-base uppercase mb-3 tracking-tight">Core Web Vitals</h3>
              <p className="text-xs leading-relaxed">
                Performance is Google PageSpeed lab data for mobile when it answers \u2014 Largest Contentful Paint (LCP) for loading, Cumulative Layout Shift (CLS) for visual stability, Total Blocking Time and Speed Index alongside. It is a simulated load, labelled lab data, never presented as measurements from your real visitors. When PageSpeed does not answer, the report says so and falls back to a labelled server-response check.
              </p>
            </div>
            <div className="p-5 rounded-2xl bg-white dark:bg-white/[0.02] border border-slate-200 dark:border-white/5 hover:border-slate-300 dark:hover:border-white/10 transition-colors shadow-sm dark:shadow-none">
              <h3 className="text-slate-900 dark:text-white font-bold text-base uppercase mb-3 tracking-tight">SSL & TLS Handshakes</h3>
              <p className="text-xs leading-relaxed">
                HTTPS encrypts traffic between browser and server. The audit reads the TLS certificate from the handshake \u2014 issuer and days until expiry \u2014 and checks whether HTTP redirects to HTTPS. An expired certificate fails the handshake itself, so it surfaces as a page that cannot be reached securely, not as a score.
              </p>
            </div>
            <div className="p-5 rounded-2xl bg-white dark:bg-white/[0.02] border border-slate-200 dark:border-white/5 hover:border-slate-300 dark:hover:border-white/10 transition-colors shadow-sm dark:shadow-none">
              <h3 className="text-slate-900 dark:text-white font-bold text-base uppercase mb-3 tracking-tight">HTTP Security Headers</h3>
              <p className="text-xs leading-relaxed">
                HTTP security headers tell browsers how to handle your server&apos;s responses safely. HTTP Strict Transport Security (HSTS) stops browsers falling back to plain HTTP, and a Content Security Policy (CSP) limits which scripts are allowed to run, which helps block Cross-Site Scripting (XSS) and injection attacks.
              </p>
            </div>
          </div>
          <p>
            Crawlability and AI Readiness read the same signals from two angles: robots.txt rules for search crawlers and for named AI crawlers, a sitemap whose URLs and lastmod dates are sampled and checked live, and structured data that tells machines what the page and business are. A missing file is scored as missing; a file that cannot be fetched is shown as not checked and deducts nothing (only a whole unmeasured category is excluded from the overall score) \u2014 the report never guesses which one it was.
          </p>
          <p>
            Alfaz Mahmud Rizve builds websites with headless CMS platforms, Next.js and automated integrations. Fixing the performance and technical SEO issues above will not by itself grow traffic, but it removes the basic problems that hold a site back.
          </p>
        </div>
      </div>

      {/* ─── MORE FREE TOOLS ─── */}
      <div className="max-w-4xl mx-auto">
        <h2 className="text-3xl md:text-4xl font-black text-slate-900 dark:text-white mb-4 uppercase tracking-tight text-center transition-colors duration-300">
          Are there more free developer <span className="text-emerald-600 dark:text-emerald-500">tools available?</span>
        </h2>
        <p className="text-slate-500 dark:text-slate-400 text-center max-w-2xl mx-auto mb-12 leading-relaxed transition-colors duration-300 text-[15px]">
          Yes, we offer additional free growth engineering utilities, including an interactive ROI automation calculator, a custom AI architecture assistant, and a technical library of in-depth guides to support your digital scale-up.
        </p>
        <div className="grid sm:grid-cols-3 gap-5">
          {freeTools.map((tool) => (
            <Link
              key={tool.title}
              href={tool.href}
              className="group p-6 rounded-2xl bg-white dark:bg-white/[0.02] border border-slate-200 dark:border-white/5 hover:border-slate-300 dark:hover:border-white/10 transition-all duration-300 hover:-translate-y-1 hover:shadow-lg dark:hover:shadow-none flex flex-col"
            >
              <div
                className={`w-12 h-12 rounded-xl ${tool.bg} border ${tool.border} flex items-center justify-center ${tool.color} mb-5 group-hover:scale-110 transition-transform`}
              >
                <tool.icon size={22} />
              </div>
              <h3 className="text-slate-900 dark:text-white font-bold text-base mb-2 uppercase tracking-tight transition-colors">
                {tool.title}
              </h3>
              <p className="text-slate-500 dark:text-slate-400 text-sm leading-relaxed transition-colors mb-4 flex-grow">{tool.description}</p>
              <span className={`${tool.color} text-xs font-bold uppercase tracking-widest flex items-center gap-1 group-hover:gap-2 transition-all`}>
                Try it free <ArrowRight size={14} />
              </span>
            </Link>
          ))}
        </div>
      </div>

      {/* ─── FREQUENTLY ASKED QUESTIONS ─── */}
      <div className="max-w-3xl mx-auto">
        <h2 className="text-3xl md:text-4xl font-black text-slate-900 dark:text-white mb-4 uppercase tracking-tight text-center transition-colors duration-300">
          Frequently Asked Questions About <span className="text-purple-600 dark:text-purple-500">Website Audits</span>
        </h2>
        <p className="text-slate-500 dark:text-slate-400 text-center max-w-2xl mx-auto mb-12 leading-relaxed transition-colors duration-300 text-[15px]">
          Find detailed answers to the most common questions about website speed, search engine optimization, security protocols, and audit scoring systems.
        </p>
        <div className="space-y-3">
          {faqs.map((faq, i) => {
            const isOpen = openFaq === i;
            return (
              <div
                key={i}
                className={`rounded-2xl border transition-all duration-300 ${
                  isOpen
                    ? 'border-purple-500/30 bg-purple-50 dark:bg-purple-500/5'
                    : 'border-slate-200 dark:border-white/5 bg-white dark:bg-white/[0.02] hover:border-slate-300 dark:hover:border-white/10'
                }`}
              >
                <button
                  onClick={() => setOpenFaq(isOpen ? null : i)}
                  className="w-full flex items-center justify-between gap-4 p-5 text-left"
                >
                  <span className="text-slate-900 dark:text-white font-bold text-[15px] transition-colors">{faq.q}</span>
                  <ChevronDown
                    size={18}
                    className={`text-slate-500 transition-transform duration-300 flex-shrink-0 ${
                      isOpen ? 'rotate-180 text-purple-400' : ''
                    }`}
                  />
                </button>
                <div className={`px-5 pb-5 -mt-1 space-y-3 ${isOpen ? 'block' : 'hidden'}`}>
                  <p className="text-slate-600 dark:text-slate-400 text-sm leading-relaxed transition-colors">{faq.a}</p>
                  <Link
                    href={faq.link.href}
                    className="inline-flex items-center gap-1 text-purple-600 dark:text-purple-400 text-xs font-bold hover:underline transition-colors"
                  >
                    {faq.link.text} <ArrowRight size={12} />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* ─── NEED EXPERT HELP? CTA ─── */}
      <div className="max-w-4xl mx-auto">
        <div className="relative rounded-3xl md:rounded-[2rem] overflow-hidden bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 dark:from-[#0f172a] dark:via-[#1e293b] dark:to-[#0f172a] p-6 sm:p-10 md:p-14 text-center shadow-2xl">
          <div className="absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-teal-400 via-purple-500 to-teal-400" />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-teal-500/10 via-transparent to-purple-500/10" />
          
          <div className="relative z-10">
            <div className="w-16 h-16 rounded-2xl bg-teal-500/20 border border-teal-500/30 flex items-center justify-center text-teal-400 mx-auto mb-6">
              <Wrench size={28} />
            </div>
            <h2 className="text-2xl md:text-3xl font-black text-white mb-4 uppercase tracking-tight">
              Need expert help <span className="text-teal-400">fixing these technical issues?</span>
            </h2>
            <p className="text-slate-300 max-w-xl mx-auto mb-8 text-[15px] leading-relaxed font-medium">
              Get professional growth engineering services, custom headless architecture integrations, and advanced technical SEO optimizations built directly by Alfaz Mahmud Rizve.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link
                href="/contact/"
                className="px-8 py-4 bg-teal-500 text-black font-black uppercase tracking-wider text-sm rounded-full hover:bg-teal-400 transition-all shadow-xl shadow-teal-500/20 hover:-translate-y-1 flex items-center gap-2"
              >
                Book a Free Consultation <ArrowRight size={16} />
              </Link>
              <Link
                href="/services/"
                className="px-8 py-4 bg-white/10 text-white border border-white/20 font-bold uppercase tracking-wider text-sm rounded-full hover:bg-white/20 transition-all flex items-center gap-2"
              >
                View All Services
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
