'use client';

import React, { useState, useSyncExternalStore } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useTheme } from 'next-themes';
import {
  ArrowRight,
  Zap,
  Mail,
  TrendingUp,
  Clock,
  ShieldCheck,
  CheckCircle2,
  ChevronRight,
  Sliders,
  UserCheck,
} from 'lucide-react';

import WorkflowSteps from '@/components/WorkflowSteps';
import LazyAuditTool from '@/components/LazyAuditTool';
import NewsletterForm from '@/components/NewsletterForm';
import HomeContentFooter from '@/components/footers/HomeContentFooter';
import VerifiedN8nBadge from '@/components/VerifiedN8nBadge';

interface Post {
  title: string;
  slug: { current: string };
  description?: string;
  date?: string;
  image?: string;
  categories?: string[];
}

interface Props {
  posts: Post[];
}

interface TechPartner {
  name: string;
  role: string;
  customPath: string;
}

const TECH_PARTNERS: TechPartner[] = [
  {
    name: 'n8n',
    role: 'Workflow Ops',
    customPath:
      'M21.4737 5.6842c-1.1772 0-2.1663.8051-2.4468 1.8947h-2.8955c-1.235 0-2.289.893-2.492 2.111l-.1038.623a1.263 1.263 0 0 1-1.246 1.0555H11.289c-.2805-1.0896-1.2696-1.8947-2.4468-1.8947s-2.1663.8051-2.4467 1.8947H4.973c-.2805-1.0896-1.2696-1.8947-2.4468-1.8947C1.1311 9.4737 0 10.6047 0 12s1.131 2.5263 2.5263 2.5263c1.1772 0 2.1663-.8051 2.4468-1.8947h1.4223c.2804 1.0896 1.2696 1.8947 2.4467 1.8947 1.1772 0 2.1663-.8051 2.4468-1.8947h1.0008a1.263 1.263 0 0 1 1.2459 1.0555l.1038.623c.203 1.218 1.257 2.111 2.492 2.111h.3692c.2804 1.0895 1.2696 1.8947 2.4468 1.8947 1.3952 0 2.5263-1.131 2.5263-2.5263s-1.131-2.5263-2.5263-2.5263c-1.1772 0-2.1664.805-2.4468 1.8947h-.3692a1.263 1.263 0 0 1-1.246-1.0555l-.1037-.623A2.52 2.52 0 0 0 13.9607 12a2.52 2.52 0 0 0 .821-1.4794l.1038-.623a1.263 1.263 0 0 1 1.2459-1.0555h2.8955c.2805 1.0896 1.2696 1.8947 2.4468 1.8947 1.3952 0 2.5263-1.131 2.5263-2.5263s-1.131-2.5263-2.5263-2.5263m0 1.2632a1.263 1.263 0 0 1 1.2631 1.2631 1.263 1.263 0 0 1-1.2631 1.2632 1.263 1.263 0 0 1-1.2632-1.2632 1.263 1.263 0 0 1 1.2632-1.2631M2.5263 10.7368A1.263 1.263 0 0 1 3.7895 12a1.263 1.263 0 0 1-1.2632 1.2632A1.263 1.263 0 0 1 1.2632 12a1.263 1.263 0 0 1 1.2631-1.2632m6.3158 0A1.263 1.263 0 0 1 10.1053 12a1.263 1.263 0 0 1-1.2632 1.2632A1.263 1.263 0 0 1 7.579 12a1.263 1.263 0 0 1 1.2632-1.2632m10.1053 3.7895a1.263 1.263 0 0 1 1.2631 1.2632 1.263 1.263 0 0 1-1.2631 1.2631 1.263 1.263 0 0 1-1.2632-1.2631 1.263 1.263 0 0 1 1.2632-1.2632',
  },
  {
    name: 'Next.js',
    role: 'Edge Speed',
    customPath:
      'M12 0C5.373 0 0 5.373 0 12s5.373 12 12 12 12-5.373 12-12S18.627 0 12 0zm6.277 17.656L9.623 6.969H7.692v10.062h1.692V10.15l7.07 8.916a10.33 10.33 0 0 0 1.823-1.41zM14.615 6.969h1.693v6.308l-1.693-2.154V6.969z',
  },
  {
    name: 'Supabase',
    role: 'Postgres & Auth',
    customPath:
      'M21.362 9.354H12V.304a.6.6 0 0 0-1.026-.424L.194 10.702a.6.6 0 0 0 .426 1.024H10v9.05a.6.6 0 0 0 1.026.424l10.78-10.822a.6.6 0 0 0-.444-1.024z',
  },
  {
    name: 'HubSpot',
    role: 'CRM Pipeline',
    customPath:
      'M18.164 7.93V5.084a2.198 2.198 0 001.267-1.978v-.067A2.2 2.2 0 0017.238.845h-.067a2.2 2.2 0 00-2.193 2.193v.067a2.196 2.196 0 001.252 1.973l.013.006v2.852a6.22 6.22 0 00-2.969 1.31l.012-.01-7.828-6.095A2.497 2.497 0 104.3 4.656l-.012.006 7.697 5.991a6.176 6.176 0 00-1.038 3.446c0 1.343.425 2.588 1.147 3.607l-.013-.02-2.342 2.343a1.968 1.968 0 00-.58-.095h-.002a2.033 2.033 0 102.033 2.033 1.978 1.978 0 00-.1-.595l.005.014 2.317-2.317a6.247 6.247 0 104.782-11.134l-.036-.005zm-.964 9.378a3.206 3.206 0 113.215-3.207v.002a3.206 3.206 0 01-3.207 3.207z',
  },
  {
    name: 'Apollo.io',
    role: 'B2B Enrichment',
    customPath:
      'M12,0C5.372,0 0,5.373 0,12 0,18.628 5.372,24 12,24 18.627,24 24,18.628 24,12A12.014,12.014 0 0 0 23.527,8.657 0.6,0.6 0 0 0 22.4,9.066H22.398C22.663,10.009 22.8,10.994 22.8,12A10.73,10.73 0 0 1 19.637,19.637 10.729,10.729 0 0 1 12,22.8 10.73,10.73 0 0 1 4.363,19.637 10.728,10.728 0 0 1 1.2,12 10.73,10.73 0 0 1 4.363,4.363 10.728,10.728 0 0 1 12,1.2C14.576,1.2 17.013,2.096 18.958,3.74A1.466,1.466 0 1 0 19.82,2.9 11.953,11.953 0 0 0 12,0ZM10.56,5.88 6.36,16.782H8.99L9.677,14.934H13.646L12.927,12.892H10.314L12.014,8.201 15.038,16.781H17.669L13.47,5.88Z',
  },
  {
    name: 'Pinecone',
    role: 'Vector AI',
    customPath:
      'M15.42 1.48a.47.47 0 0 0-.84 0L12 6.57 9.42 1.48a.47.47 0 0 0-.84 0L.11 19.38a.47.47 0 0 0 .42.62H23.47a.47.47 0 0 0 .42-.62L15.42 1.48zM12 17a2 2 0 1 1 0-4 2 2 0 0 1 0 4z',
  },
  {
    name: 'Brevo',
    role: 'Email Automation',
    customPath:
      'M12 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0zM7.2 4.8h5.747c2.34 0 3.895 1.406 3.895 3.516 0 1.022-.348 1.862-1.09 2.588C17.189 11.812 18 13.22 18 14.785c0 2.86-2.64 5.016-6.164 5.016H7.199v-15zm2.085 1.952v5.537h.07c.233-.432.858-.796 2.249-1.226 2.039-.659 3.037-1.52 3.037-2.655 0-.998-.766-1.656-1.924-1.656H9.285zm4.87 5.266c-.766.385-1.67.748-2.76 1.11-1.229.387-2.11 1.386-2.11 2.407v2.315h2.365c2.387 0 4.149-1.34 4.149-3.155 0-1.067-.625-2.087-1.645-2.677z',
  },
  {
    name: 'Surfer SEO',
    role: 'Topical Authority',
    customPath:
      'M12 0C5.37 0 0 5.37 0 12s5.37 12 12 12 12-5.37 12-12S18.63 0 12 0zm4.2 16.2L8.5 12l7.7-4.2v8.4z',
  },
  {
    name: 'Databox',
    role: 'Telemetry',
    customPath:
      'M24 16.51H20V24h4v-7.49zM14 6.49H10V24h4V6.49zM4 14.51H0V24h4v-9.49z',
  },
  {
    name: 'Weaviate',
    role: 'Semantic Search',
    customPath:
      'M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5',
  },
  {
    name: 'monday.com',
    role: 'Operations',
    customPath:
      'M21.926 7.647h-4.32a.112.112 0 0 0-.112.112v8.482c0 .062.05.112.112.112h4.32a.112.112 0 0 0 .112-.112V7.759a.112.112 0 0 0-.112-.112zm-7.603 3.635H9.988a.112.112 0 0 0-.112.112v5.047c0 .062.051.112.112.112h4.335a.112.112 0 0 0 .112-.112v-5.047a.112.112 0 0 0-.112-.112zm-7.618 2.652H2.385a.112.112 0 0 0-.112.113v2.395c0 .062.051.112.112.112h4.32a.112.112 0 0 0 .112-.112v-2.395a.112.112 0 0 0-.112-.113z',
  },
  {
    name: 'Wati',
    role: 'WhatsApp API',
    customPath:
      'M12 0C5.373 0 0 5.373 0 12s5.373 12 12 12 12-5.373 12-12S18.627 0 12 0zm5.1 15.6h-10.2v-1.2h10.2v1.2zm0-3.6h-10.2v-1.2h10.2v1.2zm0-3.6h-10.2V7.2h10.2v1.2z',
  },
];

export default function ProductionHomepage({ posts }: Props) {
  const { theme, resolvedTheme } = useTheme();
  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );
  const [activeTimelineStep, setActiveTimelineStep] = useState<number>(1);

  // Business ROI Calculator State
  const [teamMembers, setTeamMembers] = useState<number>(3);
  const [hoursWastedPerWeek, setHoursWastedPerWeek] = useState<number>(8);
  const [avgHourlyCost, setAvgHourlyCost] = useState<number>(45);

  // Interactive Benchmark & Directory State
  const [latencyTesting, setLatencyTesting] = useState(false);
  const [liveLatency, setLiveLatency] = useState<number | null>(null);
  const [hoveredService, setHoveredService] = useState<number | null>(null);

  // Safe theme detection
  const isLight = mounted ? (resolvedTheme || theme) === 'light' : true;

  const runLatencyBenchmark = async () => {
    setLatencyTesting(true);
    try {
      const start = performance.now();
      await fetch('/favicon.ico', { method: 'HEAD', cache: 'no-store' });
      const duration = Math.max(8, Math.round(performance.now() - start));
      setLiveLatency(duration);
    } catch {
      setLiveLatency(null);
    } finally {
      setLatencyTesting(false);
    }
  };

  // Calculated Business Metrics
  const totalWeeklyHours = teamMembers * hoursWastedPerWeek;
  const annualHoursWasted = totalWeeklyHours * 52;
  const annualPayrollWasted = Math.round(annualHoursWasted * avgHourlyCost);
  const estimatedSaaSSaved = Math.round(teamMembers * 150 * 12);
  const totalAnnualSavings = annualPayrollWasted + estimatedSaaSSaved;

  return (
    <div className={`min-h-screen transition-colors duration-300 font-sans overflow-x-hidden relative ${
      isLight 
        ? 'bg-[var(--surface-raised)] text-[var(--foreground)]' 
        : 'bg-[var(--background)] text-[var(--foreground)]'
    }`}>
      
      {/* Skip Link for Accessibility */}
      <a 
        href="#main-content" 
        className={`sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:px-4 focus:py-2 focus:text-xs focus:font-medium focus:outline-none rounded-lg ${
          isLight ? 'focus:bg-teal-700 focus:text-white' : 'focus:bg-[#efe9de] focus:text-[#161513]'
        }`}
      >
        Skip to main content
      </a>



      {/* MAIN CONTENT LANDMARK CONTAINER */}
      <div id="main-content" className="relative z-10">

        {/* ======================================================================= */}
        {/* SECTION 1: SOLUTION-LED HERO                                            */}
        {/* ======================================================================= */}
        <section className="px-4 sm:px-8 lg:px-12 pt-8 sm:pt-12 pb-24 relative">

          <div className="max-w-7xl mx-auto">
            
            {/* Hero — asymmetric split: copy left, route ticket right */}
            <div className="grid lg:grid-cols-12 gap-12 lg:gap-16 items-center mb-16">
              <div className="lg:col-span-6">
                <h1 className="font-urbanist font-medium text-[2.75rem] sm:text-[3.5rem] leading-[1.05] tracking-[-0.02em] text-[#1f1b16] dark:text-[#efe9de] mb-6">
                  <span className="block">Websites and automations</span>
                  <span className="block">that bring you more clients</span>
                  <span className="block">without the busywork.</span>
                </h1>

                <p className="text-base sm:text-lg leading-relaxed max-w-xl text-[#5e554a] dark:text-[#aaa398] mb-8">
                  Stop losing potential clients to slow websites, missed inquiries, and manual data entry. We build fast web applications, rank your business on Google, and automate your lead follow-ups so you convert more buyers 24/7.
                </p>

                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                  <Link
                    href="/contact/"
                    className="h-12 px-6 inline-flex items-center justify-center gap-2 bg-teal-700 hover:bg-teal-800 dark:bg-[#efe9de] dark:hover:bg-white text-white dark:text-[#161513] text-sm font-medium rounded-lg transition-colors active:scale-[0.98]"
                  >
                    <span>Book a free strategy call</span>
                    <ArrowRight size={16} />
                  </Link>

                  <a
                    href="#solutions"
                    className="h-12 px-6 inline-flex items-center justify-center gap-2 border border-black/10 dark:border-white/10 text-sm font-medium text-[#1f1b16] dark:text-[#efe9de] rounded-lg hover:bg-black/[0.04] dark:hover:bg-white/[0.06] transition-colors active:scale-[0.98]"
                  >
                    <span>Explore three solutions</span>
                    <ChevronRight size={16} className="text-teal-700 dark:text-teal-400" />
                  </a>
                </div>

                <div className="mt-10 flex flex-wrap items-center gap-4">
                  <VerifiedN8nBadge variant="compact" />
                  <span className="font-mono text-xs text-[#7b7266] dark:text-[#8a847a]">
                    Web Development — Organic SEO — RevOps Automation
                  </span>
                </div>
              </div>

              {/* Route ticket — one lead's job sheet, stamped at each step */}
              <div className="lg:col-span-6">
                <div className="rounded-2xl border border-black/10 dark:border-white/10 bg-[#fdfbf7] dark:bg-[#1c1a18] p-6 sm:p-8">
                  <div className="flex items-center justify-between mb-6">
                    <span className="font-mono text-xs text-[#7b7266] dark:text-[#8a847a]">Route ticket</span>
                    <span className="font-mono text-xs text-[#7b7266] dark:text-[#8a847a] tnum">No. 001</span>
                  </div>

                  <ol className="relative space-y-6 border-l border-black/10 dark:border-white/10 pl-6 ml-1">
                    <li className="relative">
                      <span className="absolute -left-7 top-1 w-2 h-2 rounded-full bg-teal-700 dark:bg-teal-400" />
                      <div className="flex flex-wrap items-center gap-2 mb-1">
                        <span className="font-mono text-xs px-2 py-1 rounded-md border border-black/10 dark:border-white/10 text-[#1f1b16] dark:text-[#efe9de]">Received</span>
                        <span className="font-mono text-xs text-[#7b7266] dark:text-[#8a847a]">Lead form</span>
                      </div>
                      <p className="text-sm text-[#5e554a] dark:text-[#aaa398] leading-relaxed">A buyer finds the site on Google and asks about a project.</p>
                    </li>
                    <li className="relative">
                      <span className="absolute -left-7 top-1 w-2 h-2 rounded-full bg-teal-700 dark:bg-teal-400" />
                      <div className="flex flex-wrap items-center gap-2 mb-1">
                        <span className="font-mono text-xs px-2 py-1 rounded-md border border-black/10 dark:border-white/10 text-[#1f1b16] dark:text-[#efe9de]">Enriched</span>
                        <span className="font-mono text-xs text-[#7b7266] dark:text-[#8a847a]">Apollo + HubSpot</span>
                      </div>
                      <p className="text-sm text-[#5e554a] dark:text-[#aaa398] leading-relaxed">The company, role and budget are filled in from the enrichment tools.</p>
                    </li>
                    <li className="relative">
                      <span className="absolute -left-7 top-1 w-2 h-2 rounded-full bg-teal-700 dark:bg-teal-400" />
                      <div className="flex flex-wrap items-center gap-2 mb-1">
                        <span className="font-mono text-xs px-2 py-1 rounded-md border border-teal-700/40 dark:border-teal-400/40 text-teal-700 dark:text-teal-400">Booked</span>
                        <span className="font-mono text-xs text-[#7b7266] dark:text-[#8a847a]">Calendar</span>
                      </div>
                      <p className="text-sm text-[#5e554a] dark:text-[#aaa398] leading-relaxed">The call is on the calendar before anyone lifts a finger.</p>
                    </li>
                  </ol>

                  <div className="mt-8 pt-6 border-t border-dashed border-black/15 dark:border-white/15 flex items-center justify-between gap-4">
                    <span className="font-mono text-xs text-[#7b7266] dark:text-[#8a847a]">Lead form → Enriched → Booked</span>
                    <span className="text-sm text-[#1f1b16] dark:text-[#efe9de]">No manual steps</span>
                  </div>
                </div>
              </div>
            </div>

              {/* Integration index — the same 12 tools, as a static ledger */}
              <div className="mt-4 pt-8 border-t border-black/10 dark:border-white/10">
                <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
                  <p className="font-mono text-xs text-[#7b7266] dark:text-[#8a847a]">
                    Engineered with modern revenue infrastructure
                  </p>
                  <span className="font-mono text-xs text-[#7b7266] dark:text-[#8a847a]">12 native integrations</span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-px bg-black/10 dark:bg-white/10 border border-black/10 dark:border-white/10 rounded-2xl overflow-hidden">
                  {TECH_PARTNERS.map((partner) => (
                    <div
                      key={partner.name}
                      className="flex items-center gap-3 px-4 py-4 bg-[#fdfbf7] dark:bg-[#1c1a18]"
                    >
                      <svg
                        role="img"
                        viewBox="0 0 24 24"
                        className="w-4 h-4 fill-current shrink-0 text-[#5e554a] dark:text-[#aaa398]"
                        aria-label={partner.name}
                      >
                        <path d={partner.customPath} />
                      </svg>
                      <span className="text-sm font-medium text-[#1f1b16] dark:text-[#efe9de] whitespace-nowrap">
                        {partner.name}
                      </span>
                      <span className="text-xs text-[#7b7266] dark:text-[#8a847a] whitespace-nowrap hidden sm:inline">
                        {partner.role}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

            {/* ========================================================================= */}
            {/* THREE CORE SOLUTIONS // FULL-WIDTH SPLIT SHOWCASE CARDS                   */}
            {/* ========================================================================= */}
            <div id="solutions" className="pt-6 scroll-mt-24">
              
              {/* Section Header (No repetitive pill tag above heading) */}
              <div className={`flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12 pb-6 border-b ${
                  isLight ? 'border-black/10' : 'border-white/10'
                }`}>
                <div>
                  <h2 className={`text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-medium leading-[0.96] ${
                    isLight ? 'text-[var(--foreground)]' : 'text-[var(--foreground)]'
                  }`}>
                    Everything your business needs to grow — under one roof.
                  </h2>
                </div>
                <p className={`text-sm sm:text-base max-w-md leading-relaxed font-normal ${
                  isLight ? 'text-[var(--foreground-secondary)]' : 'text-[var(--foreground-secondary)]'
                }`}>
                  Most companies have great products but lose clients because of slow websites and delayed responses. We build the three systems that fix this.
                </p>
              </div>

              {/* THE 3 CORE SOLUTIONS */}
              <div className="space-y-8 mb-12">
                
                {/* ----------------------------------------------------------------------- */}
                {/* SHOWCASE 1: ORGANIC SEARCH (No "Organic Demand Capture" pill)            */}
                {/* ----------------------------------------------------------------------- */}
                <div className={`group rounded-2xl p-8 sm:p-12 transition-colors duration-300 flex flex-col lg:flex-row gap-10 items-stretch ${
                    isLight 
                      ? 'bg-[var(--surface-card)] border border-black/10' 
                      : 'bg-[var(--surface-card)] border border-white/10'
                  }`}>
                  {/* Left Column */}
                  <div className="lg:w-7/12 flex flex-col justify-between">
                    <div>
                      <h3 className={`text-2xl sm:text-4xl font-medium mb-4 ${
                        isLight ? 'text-[var(--foreground)] group-hover:text-teal-700' : 'text-[var(--foreground)] group-hover:text-teal-400'
                      } transition-colors`}>
                        Get found by ready-to-buy clients on Google
                      </h3>

                      <p className={`text-sm sm:text-base leading-relaxed mb-8 font-normal max-w-xl ${
                        isLight ? 'text-[var(--foreground-secondary)]' : 'text-[var(--foreground-secondary)]'
                      }`}>
                        Stop relying solely on rising paid ad auctions. We build programmatic search architectures and targeted topical authority systems that capture high-intent buyers — bringing qualified inbound inquiries directly to you with zero ongoing ad spend.
                      </p>
                    </div>

                    <div>
                      {/* Metric Proof Row */}
                      <div className={`grid grid-cols-3 gap-3 py-4 px-4 sm:px-6 rounded-2xl mb-6 ${
                        isLight ? 'bg-[var(--surface-raised)] border border-black/10' : 'bg-[var(--surface-raised)] border border-white/[0.08]'
                      }`}>
                        <div>
                          <div className={`text-2xl sm:text-3xl font-mono font-medium tnum ${isLight ? 'text-[var(--foreground)]' : 'text-[var(--foreground)]'}`}>Page 1</div>
                          <div className={`text-xs font-medium ${isLight ? 'text-[var(--foreground-muted)]' : 'text-[var(--foreground-muted)]'}`}>Target ranking</div>
                        </div>
                        <div>
                          <div className={`text-2xl sm:text-3xl font-mono font-medium tnum ${isLight ? 'text-teal-700' : 'text-teal-400'}`}>Intent</div>
                          <div className={`text-xs font-medium ${isLight ? 'text-[var(--foreground-muted)]' : 'text-[var(--foreground-muted)]'}`}>High-value keyword focus</div>
                        </div>
                        <div>
                          <div className={`text-2xl sm:text-3xl font-mono font-medium tnum ${isLight ? 'text-[var(--foreground)]' : 'text-[var(--foreground)]'}`}>$0</div>
                          <div className={`text-xs font-medium ${isLight ? 'text-[var(--foreground-muted)]' : 'text-[var(--foreground-muted)]'}`}>Ad spend target</div>
                        </div>
                      </div>

                      <Link
                        href="/services/seo-organic-growth/"
                        className={`inline-flex items-center justify-between w-full text-xs font-medium transition-colors hover:underline ${
                          isLight ? 'text-[var(--foreground)] group-hover:text-teal-700' : 'text-[var(--foreground)] group-hover:text-teal-400'
                        }`}
                      >
                        <span>Explore SEO architecture</span>
                        <div className="flex items-center gap-1 duration-200">
                          <ArrowRight size={16} />
                        </div>
                      </Link>
                    </div>
                  </div>

                  {/* Right Column: Live Interactive Visual */}
                  <div className={`lg:w-5/12 rounded-2xl p-6 sm:p-7 flex flex-col justify-between border ${
                    isLight ? 'bg-[var(--surface-raised)]/90 border-black/10' : 'bg-[var(--surface-raised)] border-white/[0.08]'
                  }`}>
                    <div>
                      <div className="flex items-center justify-between text-xs mb-4">
                        <div className={`flex items-center gap-2 font-medium ${isLight ? 'text-teal-700' : 'text-teal-400'}`}>
                          <span className="w-2 h-2 rounded-full bg-[#16a34a]" />
                          <span>Topical authority engine</span>
                        </div>
                        <span className={`font-medium ${isLight ? 'text-teal-700' : 'text-teal-400'}`}>Compounding reach</span>
                      </div>

                      {/* What the engine covers — a real list, not a decorative curve */}
                      <ul className="space-y-2 my-4 text-sm text-[#5e554a] dark:text-[#aaa398]">
                        <li className="flex items-center gap-2">
                          <CheckCircle2 size={16} className="text-teal-700 dark:text-teal-400 shrink-0" />
                          High-intent commercial searches, mapped to pages
                        </li>
                        <li className="flex items-center gap-2">
                          <CheckCircle2 size={16} className="text-teal-700 dark:text-teal-400 shrink-0" />
                          Topical clusters that build authority over time
                        </li>
                        <li className="flex items-center gap-2">
                          <CheckCircle2 size={16} className="text-teal-700 dark:text-teal-400 shrink-0" />
                          Internal links between related pages
                        </li>
                      </ul>

                      <div className={`space-y-2 mt-4 text-xs ${isLight ? 'text-[var(--foreground-secondary)]' : 'text-[var(--foreground-muted)]'}`}>
                        <div className={`flex items-center justify-between p-2 rounded-lg ${isLight ? 'bg-[var(--surface-card)] border border-black/10' : 'bg-white/[0.04]'}`}>
                          <span>High-Intent Commercial Searches</span>
                          <span className={`font-medium ${isLight ? 'text-[var(--foreground)]' : 'text-[var(--foreground)]'}`}>Page 1 target</span>
                        </div>
                        <div className={`flex items-center justify-between p-2 rounded-lg ${isLight ? 'bg-[var(--surface-card)] border border-black/10' : 'bg-white/[0.04]'}`}>
                          <span>Target audience reach</span>
                          <span className={`font-medium ${isLight ? 'text-teal-700' : 'text-teal-400'}`}>Active buyers</span>
                        </div>
                      </div>
                    </div>

                    <div className={`mt-4 pt-4 border-t text-xs flex items-center justify-between ${
                      isLight ? 'border-black/10 text-[var(--foreground-secondary)]' : 'border-white/[0.06] text-[var(--foreground-muted)]'
                    }`}>
                      <span>Monthly traffic lift</span>
                      <span className={`font-medium ${isLight ? 'text-teal-700' : 'text-teal-400'}`}>Compounding over time</span>
                    </div>
                  </div>
                </div>

                {/* ----------------------------------------------------------------------- */}
                {/* SHOWCASE 2: WEB PLATFORMS (No "Sub-Second Performance" pill)             */}
                {/* ----------------------------------------------------------------------- */}
                <div className={`group rounded-2xl p-8 sm:p-12 transition-colors duration-300 flex flex-col lg:flex-row gap-10 items-stretch ${
                    isLight 
                      ? 'bg-[var(--surface-card)] border border-black/10' 
                      : 'bg-[var(--surface-card)] border border-white/10'
                  }`}>
                  {/* Left Column */}
                  <div className="lg:w-7/12 flex flex-col justify-between">
                    <div>
                      <h3 className={`text-2xl sm:text-4xl font-medium mb-4 ${
                        isLight ? 'text-[var(--foreground)] group-hover:text-[#0f766e]' : 'text-[var(--foreground)] group-hover:text-[#2dd4bf]'
                      } transition-colors`}>
                        Websites that load in under 1 second and convert
                      </h3>

                      <p className={`text-sm sm:text-base leading-relaxed mb-8 font-normal max-w-xl ${
                        isLight ? 'text-[var(--foreground-secondary)]' : 'text-[var(--foreground-secondary)]'
                      }`}>
                        Slow page loads create friction and dropoffs before prospects ever engage. We build custom Next.js platforms engineered for sub-second delivery across the globe, providing an instant experience that protects conversions and inbound ad spend.
                      </p>
                    </div>

                    <div>
                      {/* Metric Proof Row */}
                      <div className={`grid grid-cols-3 gap-3 py-4 px-4 sm:px-6 rounded-2xl mb-6 ${
                        isLight ? 'bg-[var(--surface-raised)] border border-black/10' : 'bg-[var(--surface-raised)] border border-white/[0.08]'
                      }`}>
                        <div>
                          <div className="text-2xl sm:text-3xl font-mono font-medium tnum text-[#0f766e] dark:text-[#2dd4bf]">Sub-1s</div>
                          <div className={`text-xs font-medium ${isLight ? 'text-[var(--foreground-muted)]' : 'text-[var(--foreground-muted)]'}`}>Edge delivery target</div>
                        </div>
                        <div>
                          <div className={`text-2xl sm:text-3xl font-mono font-medium tnum ${isLight ? 'text-[var(--foreground)]' : 'text-[var(--foreground)]'}`}>Optimized</div>
                          <div className={`text-xs font-medium ${isLight ? 'text-[var(--foreground-muted)]' : 'text-[var(--foreground-muted)]'}`}>Core Web Vitals target</div>
                        </div>
                        <div>
                          <div className={`text-2xl sm:text-3xl font-mono font-medium tnum ${isLight ? 'text-teal-700' : 'text-teal-400'}`}>High</div>
                          <div className={`text-xs font-medium ${isLight ? 'text-[var(--foreground-muted)]' : 'text-[var(--foreground-muted)]'}`}>Inbound retention target</div>
                        </div>
                      </div>

                      <Link
                        href="/services/custom-full-stack/"
                        className={`inline-flex items-center justify-between w-full text-xs font-medium transition-colors hover:underline ${
                          isLight ? 'text-[var(--foreground)] group-hover:text-[#0f766e]' : 'text-[var(--foreground)] group-hover:text-[#2dd4bf]'
                        }`}
                      >
                        <span>Explore web platforms</span>
                        <div className="flex items-center gap-1 duration-200">
                          <ArrowRight size={16} />
                        </div>
                      </Link>
                    </div>
                  </div>

                  {/* Right Column: Live Latency Benchmark */}
                  <div className={`lg:w-5/12 rounded-2xl p-6 sm:p-7 flex flex-col justify-between border ${
                    isLight ? 'bg-[var(--surface-raised)]/90 border-black/10' : 'bg-[var(--surface-raised)] border-white/[0.08]'
                  }`}>
                    <div>
                      <div className="flex items-center justify-between text-xs mb-4">
                        <div className={`flex items-center gap-2 font-medium ${isLight ? 'text-[#0f766e]' : 'text-[#2dd4bf]'}`}>
                          <span className="w-2 h-2 rounded-full bg-[#0f766e]" />
                          <span>Edge latency audit</span>
                        </div>
                        <span className={`font-medium ${isLight ? 'text-[#0f766e]' : 'text-[#2dd4bf]'}`}>Next.js 16 Edge</span>
                      </div>

                      {/* Interactive Latency Trigger Button */}
                      <div className={`p-4 rounded-xl border mb-4 ${
                        isLight ? 'bg-[var(--surface-card)] border-black/10' : 'bg-white/[0.03] border-white/10'
                      }`}>
                        <div className="flex items-center justify-between mb-2">
                          <span className={`text-xs font-medium ${isLight ? 'text-[var(--foreground-secondary)]' : 'text-[var(--foreground-muted)]'}`}>Time to First Byte (TTFB):</span>
                          <span className={`text-sm font-medium ${isLight ? 'text-[var(--foreground)]' : 'text-[var(--foreground)]'}`}>
                            {liveLatency !== null ? `${liveLatency} ms` : 'Ready to benchmark'}
                          </span>
                        </div>
                        <div className="w-full bg-[#e7e1d5] dark:bg-white/10 h-2 rounded-full overflow-hidden">
                          <div 
                            className={`h-full bg-[#0f766e] dark:bg-[#2dd4bf] transition-[width] duration-500 ${
                              latencyTesting ? 'w-full' : (liveLatency !== null ? 'w-[92%]' : 'w-0')
                            }`} 
                          />
                        </div>
                      </div>

                      <button onClick={runLatencyBenchmark} disabled={latencyTesting} className={`w-full py-3 px-4 rounded-xl text-xs font-medium transition-colors flex items-center justify-center gap-2 cursor-pointer ${
                          isLight 
                            ? 'bg-[#efe9df] hover:bg-[#e7e1d5] text-[#1f1b16] border border-[#e7e1d5]' 
                            : 'bg-[#0f766e]/10 hover:bg-[#0f766e]/20 text-[#2dd4bf] border border-[#0f766e]/30'
                        }`}>
                        <Zap size={16} className={latencyTesting ? 'animate-spin' : ''} />
                        <span>{latencyTesting ? 'Measuring Edge Node...' : 'Test Live Server Speed'}</span>
                      </button>
                    </div>

                    <div className={`mt-4 pt-4 border-t text-xs flex items-center justify-between ${
                      isLight ? 'border-black/10 text-[var(--foreground-secondary)]' : 'border-white/[0.06] text-[var(--foreground-muted)]'
                    }`}>
                      <span>Edge cache architecture</span>
                      <span className="text-[#0f766e] dark:text-[#2dd4bf] font-medium">Optimized global CDN</span>
                    </div>
                  </div>
                </div>

                {/* ----------------------------------------------------------------------- */}
                {/* SHOWCASE 3: REVOPS AUTOMATION                                            */}
                {/* ----------------------------------------------------------------------- */}
                <div className={`group rounded-2xl p-8 sm:p-12 transition-colors duration-300 flex flex-col lg:flex-row gap-10 items-stretch ${
                    isLight 
                      ? 'bg-[var(--surface-card)] border border-black/10' 
                      : 'bg-[var(--surface-card)] border border-white/10'
                  }`}>
                  {/* Left Column */}
                  <div className="lg:w-7/12 flex flex-col justify-between">
                    <div>
                      <h3 className={`text-2xl sm:text-4xl font-medium mb-4 ${
                        isLight ? 'text-[var(--foreground)] group-hover:text-[#0f766e]' : 'text-[var(--foreground)] group-hover:text-[#2dd4bf]'
                      } transition-colors`}>
                        Follow up with every lead in seconds — automatically
                      </h3>

                      <p className={`text-sm sm:text-base leading-relaxed mb-8 font-normal max-w-xl ${
                        isLight ? 'text-[var(--foreground-secondary)]' : 'text-[var(--foreground-secondary)]'
                      }`}>
                        Replace manual copy-pasting with self-healing automation. When someone fills out your contact form, our workflows instantly qualify their inquiry, update your CRM, and send a calendar booking link within seconds — while your competitors are still checking their inboxes.
                      </p>
                    </div>

                    <div>
                      {/* Metric Proof Row */}
                      <div className={`grid grid-cols-3 gap-3 py-4 px-4 sm:px-6 rounded-2xl mb-6 ${
                        isLight ? 'bg-[var(--surface-raised)] border border-black/10' : 'bg-[var(--surface-raised)] border border-white/[0.08]'
                      }`}>
                        <div>
                          <div className="text-2xl sm:text-3xl font-mono font-medium tnum text-[#0f766e] dark:text-[#2dd4bf]">Sub-10s</div>
                          <div className={`text-xs font-medium ${isLight ? 'text-[var(--foreground-muted)]' : 'text-[var(--foreground-muted)]'}`}>Triage time target</div>
                        </div>
                        <div>
                          <div className={`text-2xl sm:text-3xl font-mono font-medium tnum ${isLight ? 'text-[var(--foreground)]' : 'text-[var(--foreground)]'}`}>Instant</div>
                          <div className={`text-xs font-medium ${isLight ? 'text-[var(--foreground-muted)]' : 'text-[var(--foreground-muted)]'}`}>Lead sync target</div>
                        </div>
                        <div>
                          <div className={`text-2xl sm:text-3xl font-mono font-medium tnum ${isLight ? 'text-teal-700' : 'text-teal-400'}`}>0</div>
                          <div className={`text-xs font-medium ${isLight ? 'text-[var(--foreground-muted)]' : 'text-[var(--foreground-muted)]'}`}>Manual data entry</div>
                        </div>
                      </div>

                      <Link
                        href="/services/n8n-automation/"
                        className={`inline-flex items-center justify-between w-full text-xs font-medium transition-colors hover:underline ${
                          isLight ? 'text-[var(--foreground)] group-hover:text-[#0f766e]' : 'text-[var(--foreground)] group-hover:text-[#2dd4bf]'
                        }`}
                      >
                        <span>Explore automation pipelines</span>
                        <div className="flex items-center gap-1 duration-200">
                          <ArrowRight size={16} />
                        </div>
                      </Link>
                    </div>
                  </div>

                  {/* Right Column: Live Micro-Workflow Pulse */}
                  <div className={`lg:w-5/12 rounded-2xl p-6 sm:p-7 flex flex-col justify-between border ${
                    isLight ? 'bg-[var(--surface-raised)]/90 border-black/10' : 'bg-[var(--surface-raised)] border-white/[0.08]'
                  }`}>
                    <div>
                      <div className="flex items-center justify-between text-xs mb-4">
                        <div className={`flex items-center gap-2 font-medium ${isLight ? 'text-[#0f766e]' : 'text-[#2dd4bf]'}`}>
                          <span className="w-2 h-2 rounded-full bg-[#0f766e]" />
                          <span>Speed-to-lead pipeline</span>
                        </div>
                        <span className={`font-medium ${isLight ? 'text-[#0f766e]' : 'text-[#2dd4bf]'}`}>Automated dispatch</span>
                      </div>

                      {/* Step Flow Wire */}
                      <div className="flex items-center justify-between gap-2 py-4 px-1 relative">
                        <div className="flex flex-col items-center gap-2 text-center">
                          <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-xs font-medium ${
                            isLight ? 'bg-[#efe9df] text-[#1f1b16] border border-[#2dd4bf]' : 'bg-[#0f766e]/20 text-[#2dd4bf] border border-[#0f766e]/40'
                          }`}>
                            <Mail size={16} />
                          </div>
                          <span className={`text-xs font-medium ${isLight ? 'text-[var(--foreground-secondary)]' : 'text-[var(--foreground-secondary)]'}`}>Lead form</span>
                        </div>

                        <div className="flex-1 h-1 relative">
                        </div>

                        <div className="flex flex-col items-center gap-2 text-center">
                          <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-xs font-medium ${
                            isLight ? 'bg-teal-500/10 text-teal-700 border border-teal-500/20' : 'bg-teal-500/10 text-teal-400 border border-teal-500/40'
                          }`}>
                            <UserCheck size={16} />
                          </div>
                          <span className={`text-xs font-medium ${isLight ? 'text-[var(--foreground-secondary)]' : 'text-[var(--foreground-secondary)]'}`}>Enriched</span>
                        </div>

                        <div className="flex-1 h-1 relative" />

                        <div className="flex flex-col items-center gap-2 text-center">
                          <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-xs font-medium ${
                            isLight ? 'bg-[#16a34a]/10 text-[#14532d] border border-[#4cc38a]' : 'bg-[#16a34a]/20 text-[#4cc38a] border border-[#16a34a]/50'
                          }`}>
                            <CheckCircle2 size={16} />
                          </div>
                          <span className="text-xs font-medium text-[#15803d] dark:text-[#4cc38a]">Booked</span>
                        </div>
                      </div>
                    </div>

                    <div className={`mt-4 pt-4 border-t text-xs flex items-center justify-between ${
                      isLight ? 'border-black/10 text-[var(--foreground-secondary)]' : 'border-white/[0.06] text-[var(--foreground-muted)]'
                    }`}>
                      <span>Manual human delay</span>
                      <span className="text-[#15803d] dark:text-[#4cc38a] font-medium">Eliminated via webhook</span>
                    </div>
                  </div>
                </div>

              </div>

              {/* ========================================================================= */}
              {/* DIRECT CAPABILITIES DIRECTORY (No "Specialized Capabilities" label)       */}
              {/* ========================================================================= */}
              <div className={`rounded-2xl p-6 sm:p-10 mb-8 transition-colors ${
                  isLight 
                    ? 'bg-[var(--surface-card)] border border-black/10 text-[var(--foreground)]' 
                    : 'bg-[var(--surface-card)] border border-white/[0.08] text-[var(--foreground)]'
                }`}>
                <div className={`flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8 pb-4 border-b ${
                  isLight ? 'border-black/10' : 'border-white/[0.08]'
                }`}>
                  <div>
                    <h3 className={`text-xl sm:text-2xl font-medium ${
                      isLight ? 'text-[var(--foreground)]' : 'text-[var(--foreground)]'
                    }`}>
                      What we build for your business
                    </h3>
                  </div>
                  <span className={`text-xs font-medium ${isLight ? 'text-[var(--foreground-muted)]' : 'text-[var(--foreground-muted)]'}`}>
                    5 core services — Production-grade code
                  </span>
                </div>

                <div className={`divide-y ${isLight ? 'divide-black/10' : 'divide-white/[0.06]'}`}>
                  {[
                    {
                      name: 'Fast Modern Websites & Web Applications',
                      description: 'Custom Next.js web applications that load in milliseconds, look incredible on mobile devices, and convert casual visitors into booked calls.',
                      tag: 'High-Speed Web',
                      link: '/services/custom-full-stack/'
                    },
                    {
                      name: 'Google Search & Organic SEO Domination',
                      description: 'Systematic content engines and programmatic pages that rank on page one of Google for high-intent search terms your buyers use.',
                      tag: 'Organic Demand',
                      link: '/services/seo-organic-growth/'
                    },
                    {
                      name: 'Verified n8n Workflow Automation',
                      description: 'Reliable automations connecting your website forms, CRM, email notifications, and calendars with zero manual effort or expensive Zapier bills.',
                      tag: 'Automation',
                      link: '/services/n8n-automation/'
                    },
                    {
                      name: 'RevOps Strategy & Growth Architecture',
                      description: 'Strategic advisory to identify revenue bottlenecks, streamline conversion funnels, and align your tech stack directly with commercial growth.',
                      tag: 'Consulting',
                      link: '/services/growth-consulting/'
                    },
                    {
                      name: 'Page Speed & Core Web Vitals Fixes',
                      description: 'Performance engineering that brings slow legacy websites to sub-second global loading and passing Core Web Vitals scores.',
                      tag: 'Performance',
                      link: '/services/headless-architecture/'
                    }
                  ].map((service, idx) => (
                    <Link
                      key={service.name}
                      href={service.link}
                      className="block group"
                    >
                      <div onMouseEnter={() => {
                          setHoveredService(idx);
                        }}
                        onMouseLeave={() => setHoveredService(null)}
                        className={`py-5 sm:py-6 flex flex-col md:flex-row md:items-center justify-between gap-4 transition-colors duration-200 px-3 sm:px-4 rounded-xl cursor-pointer ${
                          hoveredService === idx
                            ? (isLight ? 'bg-[var(--surface-raised)]/80 shadow-sm' : 'bg-white/[0.04]')
                            : (isLight ? 'hover:bg-[var(--surface-raised)]' : 'hover:bg-white/[0.02]')
                        }`}
                      >
                        <div className="flex items-start md:items-center gap-4 sm:gap-6 flex-1">
                          <div>
                            <h4 className={`text-base sm:text-lg font-medium mb-1 transition-colors ${
                              isLight ? 'text-[var(--foreground)] group-hover:text-teal-700' : 'text-[var(--foreground)] group-hover:text-teal-400'
                            }`}>
                              {service.name}
                            </h4>
                            <p className={`text-xs sm:text-sm leading-relaxed max-w-2xl ${
                              isLight ? 'text-[var(--foreground-secondary)]' : 'text-[var(--foreground-muted)]'
                            }`}>
                              {service.description}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-4 shrink-0">
                          <span className={`text-xs px-3 py-1 rounded-lg font-medium ${
                            isLight 
                              ? 'bg-[var(--surface-raised)] text-[var(--foreground-secondary)] border border-black/10' 
                              : 'bg-white/5 text-[var(--foreground-secondary)] border border-white/10'
                          }`}>
                            {service.tag}
                          </span>
                          <ChevronRight size={16} className={` duration-200 ${
                            isLight ? 'text-teal-700' : 'text-teal-400'
                          }`} />
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>

                {/* Explore All Solutions Link */}
                <div className={`mt-8 pt-6 border-t flex flex-col sm:flex-row items-center justify-between gap-4 ${
                  isLight ? 'border-black/10' : 'border-white/[0.08]'
                }`}>
                  <p className={`text-xs font-mono ${isLight ? 'text-[var(--foreground-muted)]' : 'text-[var(--foreground-muted)]'}`}>
                    Looking for a tailored architecture or enterprise scope?
                  </p>
                  <Link
                    href="/services/"
                    className="inline-flex items-center gap-2 text-xs font-medium font-mono text-teal-700 dark:text-teal-400 hover:underline"
                  >
                    <span>Explore complete solutions matrix</span>
                    <span>→</span>
                  </Link>
                </div>
              </div>

            </div>

            {/* ========================================================================= */}
            {/* SECTION 2: THE PIPELINE GAP (No badge pills)                              */}
            {/* ========================================================================= */}
            <div id="pipeline-gap" className={`rounded-2xl p-8 sm:p-14 md:p-16 mb-8 transition-colors ${
              isLight 
                ? 'bg-[var(--surface-card)] border border-black/10 shadow-sm text-[var(--foreground)]' 
                : 'bg-[var(--surface-card)] border border-white/[0.08] text-[var(--foreground)]'
            }`}>
              <div className="max-w-3xl mb-12">
                <h2 className={`text-3xl sm:text-4xl md:text-5xl font-medium mb-4 ${
                  isLight ? 'text-[var(--foreground)]' : 'text-[var(--foreground)]'
                }`}>
                  The 3 costly bottlenecks in most sales funnels
                </h2>
                <p className={`text-sm sm:text-base leading-relaxed ${isLight ? 'text-[var(--foreground-secondary)]' : 'text-[var(--foreground-secondary)]'}`}>
                  If your website is slow, you rely heavily on expensive ads, or your team spends hours copy-pasting customer details, you are quietly paying a heavy penalty on every marketing dollar.
                </p>
              </div>

              {/* 3 Eye-Catching Cards (No Numbers, No Badges) */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                
                {/* Card 1: Delayed Responses */}
                <div className={`p-8 rounded-2xl border transition-colors duration-300 flex flex-col justify-between ${
                    isLight 
                      ? 'bg-[var(--surface-raised)]/90 border-black/10' 
                      : 'bg-black/40 border-white/[0.08]'
                  }`}>
                  <div>
                    <div className="flex items-center justify-between mb-5">
                      <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${
                        isLight ? 'bg-[#efe9df] text-[#1f1b16] border border-[#e7e1d5]' : 'bg-[#0f766e]/10 text-[#2dd4bf] border border-[#0f766e]/20'
                      }`}>
                        <Clock size={20} />
                      </div>
                    </div>

                    <h3 className={`text-xl font-medium mb-3 ${isLight ? 'text-[var(--foreground)]' : 'text-[var(--foreground)]'}`}>
                      Slow replies cause leads to go cold
                    </h3>

                    <p className={`text-sm leading-relaxed mb-6 font-normal ${isLight ? 'text-[var(--foreground-secondary)]' : 'text-[var(--foreground-secondary)]'}`}>
                      When an interested buyer submits an inquiry, rapid response is critical. In competitive B2B markets, inbound inquiries lose momentum with every hour of delay. Automated dispatch connects you with prospects while intent is at its peak, preventing leads from drifting to competitors.
                    </p>
                  </div>

                  <div className={`p-4 rounded-2xl border ${
                    isLight ? 'bg-[var(--surface-card)] border-black/10 text-[var(--foreground-secondary)]' : 'bg-white/[0.04] border-white/10 text-[var(--foreground-secondary)]'
                  }`}>
                    <div className="flex items-center justify-between text-xs font-medium mb-2">
                      <span className="text-[#dc2626] dark:text-[#f87171]">Typical Delay: ~4-12 hours</span>
                      <span className="text-[#15803d] dark:text-[#4cc38a] font-medium">With us: 5 seconds</span>
                    </div>
                    <p className="text-xs leading-relaxed text-[var(--foreground-muted)] dark:text-[var(--foreground-muted)]">
                      <strong>The Fix:</strong> Instant automated qualification and calendar links sent before they leave your website.
                    </p>
                  </div>
                </div>

                {/* Card 2: Manual Busywork */}
                <div className={`p-8 rounded-2xl border transition-colors duration-300 flex flex-col justify-between ${
                    isLight 
                      ? 'bg-[var(--surface-raised)]/90 border-black/10' 
                      : 'bg-black/40 border-white/[0.08]'
                  }`}>
                  <div>
                    <div className="flex items-center justify-between mb-5">
                      <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${
                        isLight ? 'bg-[#efe9df] text-[#1f1b16] border border-[#e7e1d5]' : 'bg-[#0f766e]/10 text-[#2dd4bf] border border-[#0f766e]/20'
                      }`}>
                        <Sliders size={20} />
                      </div>
                    </div>

                    <h3 className={`text-xl font-medium mb-3 ${isLight ? 'text-[var(--foreground)]' : 'text-[var(--foreground)]'}`}>
                      Your team is buried in manual copy-pasting
                    </h3>

                    <p className={`text-sm leading-relaxed mb-6 font-normal ${isLight ? 'text-[var(--foreground-secondary)]' : 'text-[var(--foreground-secondary)]'}`}>
                      Your talented sales and marketing staff should be talking to prospects and closing deals, not copying emails between spreadsheets, CRM records, and invoicing tools. Manual busywork drains hours from every employee, every single week.
                    </p>
                  </div>

                  <div className={`p-4 rounded-2xl border ${
                    isLight ? 'bg-[var(--surface-card)] border-black/10 text-[var(--foreground-secondary)]' : 'bg-white/[0.04] border-white/10 text-[var(--foreground-secondary)]'
                  }`}>
                    <div className="flex items-center justify-between text-xs font-medium mb-2">
                      <span className="text-[#dc2626] dark:text-[#f87171]">Manual loss: 12 hrs / wk</span>
                      <span className="text-[#15803d] dark:text-[#4cc38a] font-medium">With Us: 0 hrs (100% auto)</span>
                    </div>
                    <p className="text-xs leading-relaxed text-[var(--foreground-muted)] dark:text-[var(--foreground-muted)]">
                      <strong>The Fix:</strong> Official Verified n8n automations that silently sync data across your forms, CRM, and tools in the background.
                    </p>
                  </div>
                </div>

                {/* Card 3: Rising Ad Costs */}
                <div className={`p-8 rounded-2xl border transition-colors duration-300 flex flex-col justify-between ${
                    isLight 
                      ? 'bg-[var(--surface-raised)]/90 border-black/10' 
                      : 'bg-black/40 border-white/[0.08]'
                  }`}>
                  <div>
                    <div className="flex items-center justify-between mb-5">
                      <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${
                        isLight ? 'bg-teal-500/10 text-teal-700 border border-teal-500/20' : 'bg-teal-500/10 text-teal-400 border border-teal-500/20'
                      }`}>
                        <TrendingUp size={20} />
                      </div>
                    </div>

                    <h3 className={`text-xl font-medium mb-3 ${isLight ? 'text-[var(--foreground)]' : 'text-[var(--foreground)]'}`}>
                      Paid ads get more expensive every month
                    </h3>

                    <p className={`text-sm leading-relaxed mb-6 font-normal ${isLight ? 'text-[var(--foreground-secondary)]' : 'text-[var(--foreground-secondary)]'}`}>
                      Paid acquisition costs continue to rise across major advertising platforms. The moment you pause your ad budget, your pipeline stops immediately. Building high-ranking, programmatic search assets creates compounding organic demand that you own.
                    </p>
                  </div>

                  <div className={`p-4 rounded-2xl border ${
                    isLight ? 'bg-[var(--surface-card)] border-black/10 text-[var(--foreground-secondary)]' : 'bg-white/[0.04] border-white/10 text-[var(--foreground-secondary)]'
                  }`}>
                    <div className="flex items-center justify-between text-xs font-medium mb-2">
                      <span className="text-[#dc2626] dark:text-[#f87171]">Ad dependency: Monthly cash drain</span>
                      <span className="text-[#15803d] dark:text-[#4cc38a] font-medium">With us: Evergreen leads</span>
                    </div>
                    <p className="text-xs leading-relaxed text-[var(--foreground-muted)] dark:text-[var(--foreground-muted)]">
                      <strong>The Fix:</strong> Search-ranking content assets that bring qualified buyers from Google for free, month after month.
                    </p>
                  </div>
                </div>

              </div>

            </div>

          </div>
        </section>

        {/* ======================================================================= */}
        {/* SECTION 3: SYSTEM ARCHITECTURE (ZERO-HARDWARE KITCHEN OS)                */}
        {/* ======================================================================= */}
        <section id="case-study" className={`py-24 px-4 sm:px-8 lg:px-12 border-b relative ${
          isLight ? 'border-black/10 bg-[var(--surface-card)]' : 'border-white/10 bg-[var(--background)]'
        }`}>
          <div className="max-w-7xl mx-auto">
            
            {/* Header (No "Verified Client Outcome" pill) */}
            <div className={`flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-16 pb-6 border-b ${
                isLight ? 'border-black/10' : 'border-white/10'
              }`}>
              <div>
                <h2 className={`text-3xl sm:text-4xl md:text-5xl font-medium ${
                  isLight ? 'text-[var(--foreground)]' : 'text-[var(--foreground)]'
                }`}>
                  Saving $2,000 per station + 3% order commission
                </h2>
              </div>
              <div className={`text-xs font-medium ${
                isLight ? 'text-[var(--foreground-muted)]' : 'text-[var(--foreground-muted)]'
              }`}>
                System Architecture Blueprint (Kitchen OS Showcase)
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
              
              {/* Left 6 Cols: Photo & Hard Numbers */}
              <div className="lg:col-span-6 space-y-6">
                <div className={`relative aspect-[16/10] rounded-2xl overflow-hidden border ${
                    isLight ? 'border-black/10 bg-[var(--surface-raised)]' : 'border-white/10 bg-[var(--background)]'
                  }`}>
                  <Image
                    src="/images/blog/case-study-urban-cafe-foodtech-platform-featured.webp"
                    alt="Kitchen OS Client Outcome"
                    fill
                    sizes="(max-width: 1024px) 100vw, 750px"
                    className="object-cover"
                  />
                  <div className="absolute inset-0 bg-black/45" />
                  <div className="absolute bottom-4 left-4 right-4 flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="px-3 py-1 rounded-lg bg-teal-700 text-white font-medium">
                      $2,000 hardware expense eliminated
                    </span>
                    <span className="px-3 py-1 rounded-lg bg-black/75 text-white font-medium">0% platform commissions</span>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-4 text-center">
                  <div className={`p-4 rounded-xl border ${
                    isLight ? 'bg-[var(--surface-raised)] border-black/10' : 'bg-[var(--surface-card)] border-white/[0.08]'
                  }`}>
                    <div className={`text-2xl font-medium ${isLight ? 'text-teal-700' : 'text-teal-400'}`}>$0</div>
                    <div className={`text-xs font-medium mt-1 ${isLight ? 'text-[var(--foreground-secondary)]' : 'text-[var(--foreground-muted)]'}`}>Hardware cost</div>
                  </div>
                  <div className={`p-4 rounded-xl border ${
                    isLight ? 'bg-[var(--surface-raised)] border-black/10' : 'bg-[var(--surface-card)] border-white/[0.08]'
                  }`}>
                    <div className={`text-2xl font-medium ${isLight ? 'text-teal-700' : 'text-teal-400'}`}>0%</div>
                    <div className={`text-xs font-medium mt-1 ${isLight ? 'text-[var(--foreground-secondary)]' : 'text-[var(--foreground-muted)]'}`}>Order fee</div>
                  </div>
                  <div className={`p-4 rounded-xl border ${
                    isLight ? 'bg-[var(--surface-raised)] border-black/10' : 'bg-[var(--surface-card)] border-white/[0.08]'
                  }`}>
                    <div className={`text-2xl font-medium ${isLight ? 'text-teal-700' : 'text-teal-400'}`}>&lt; 0.1s</div>
                    <div className={`text-xs font-medium mt-1 ${isLight ? 'text-[var(--foreground-secondary)]' : 'text-[var(--foreground-muted)]'}`}>Sync speed</div>
                  </div>
                </div>
              </div>

              {/* Right 6 Cols: The Business Story */}
              <div className="lg:col-span-6 flex flex-col justify-between">
                
                <div className="space-y-6 mb-8">
                  <h3 className={`text-2xl sm:text-3xl font-medium ${
                    isLight ? 'text-[var(--foreground)]' : 'text-[var(--foreground)]'
                  }`}>
                    The challenge: trapped in proprietary hardware &amp; commission fees
                  </h3>

                  <p className={`text-sm sm:text-base leading-relaxed ${
                    isLight ? 'text-[var(--foreground-secondary)]' : 'text-[var(--foreground-secondary)]'
                  }`}>
                    Urban Cafe was facing a massive scaling hurdle. Every new location demanded $2,000+ in proprietary POS tablets, plus a 3% slice of every order taken. On top of that, commercial tablets routinely froze in hot kitchen environments during dinner rushes.
                  </p>

                  <h4 className={`text-lg font-medium ${
                    isLight ? 'text-teal-700' : 'text-teal-400'
                  }`}>
                    The Solution: A Browser-Native Kitchen OS
                  </h4>

                  <p className={`text-sm sm:text-base leading-relaxed ${
                    isLight ? 'text-[var(--foreground-secondary)]' : 'text-[var(--foreground-secondary)]'
                  }`}>
                    Instead of buying locked-down hardware, I engineered a browser-native Progressive Web App that runs on any standard tablet. Orders sync across stations in under 100 milliseconds using instant WebSockets, with voice-activated alerts that ring through loud kitchen noise.
                  </p>
                </div>

                <div className={`p-6 rounded-2xl border mb-8 ${
                  isLight ? 'bg-[var(--surface-raised)] border-black/10' : 'bg-[var(--surface-card)] border-white/10'
                }`}>
                  <div className={`text-xs font-medium mb-2 ${
                    isLight ? 'text-teal-700' : 'text-teal-400'
                  }`}>
                    The Business Bottom Line:
                  </div>
                  <p className={`text-sm leading-relaxed ${
                    isLight ? 'text-[var(--foreground-secondary)]' : 'text-[var(--foreground-secondary)]'
                  }`}>
                    This architecture allows restaurant operators to deploy kitchen display stations on standard consumer tablets, eliminating the $2,000 upfront hardware expense per station and avoiding the recurring 3% platform commission.
                  </p>
                </div>

                <div>
                  <Link
                    href="/blog/case-study-urban-cafe-foodtech-platform/"
                    className={`inline-flex items-center gap-2 text-xs font-medium hover:underline ${
                      isLight ? 'text-teal-700' : 'text-teal-400'
                    }`}
                  >
                    <span>Read the detailed breakdown</span>
                    <ArrowRight size={16} />
                  </Link>
                </div>

              </div>

            </div>

          </div>
        </section>

        {/* ======================================================================= */}
        {/* SECTION 4: SPEED TO LEAD (No "The Speed-to-Lead Advantage" pill)         */}
        {/* ======================================================================= */}
        <section id="speed-" className={`py-24 px-4 sm:px-8 lg:px-12 border-b relative ${
          isLight ? 'border-black/10 bg-[var(--surface-raised)]' : 'border-white/10 bg-[var(--background)]'
        }`}>
          <div className="max-w-7xl mx-auto">
            
            <div className="max-w-3xl mb-14">
              <h2 className={`text-3xl sm:text-4xl md:text-5xl font-medium mb-4 ${
                isLight ? 'text-[var(--foreground)]' : 'text-[var(--foreground)]'
              }`}>
                What happens in the first 60 seconds of a lead arriving?
              </h2>
              <p className={`text-sm sm:text-base ${isLight ? 'text-[var(--foreground-secondary)]' : 'text-[var(--foreground-secondary)]'}`}>
                Compare a slow manual agency process with our automated RevOps pipeline. The difference is closed revenue.
              </p>
            </div>

            {/* Interactive Timeline Tabs */}
            <div className="flex flex-col md:grid md:grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
              {[
                {
                  step: 1,
                  time: '00:00 seconds',
                  title: 'Inbound Ingest',
                  desc: 'A prospect fills a website form, sends an email inquiry, or reaches out via chat.'
                },
                {
                  step: 2,
                  time: '00:02 seconds',
                  title: 'Data Enrichment',
                  desc: 'Background engine instantly checks company size, industry, and estimates project scope.'
                },
                {
                  step: 3,
                  time: '00:05 seconds',
                  title: 'Instant Calendar Link',
                  desc: 'Qualified leads receive a booking link right in their inbox before they leave your page.'
                },
                {
                  step: 4,
                  time: '00:10 seconds',
                  title: 'Team Alert Sent',
                  desc: 'Your team receives a complete lead notification in Slack or CRM with full context.'
                }
              ].map((t) => (
                <button key={t.step} onClick={() => {
                    setActiveTimelineStep(t.step);
                  }}
                  className={`text-left p-5 sm:p-6 rounded-2xl border transition-colors cursor-pointer w-full ${
                    activeTimelineStep === t.step
                      ? isLight 
                        ? 'bg-[var(--surface-card)] border-teal-700 text-[var(--foreground)] ring-2 ring-teal-500/20' 
                        : 'bg-white/[0.08] border-teal-400 text-[var(--foreground)] ring-2 ring-teal-400/20'
                      : isLight 
                        ? 'bg-[var(--surface-card)]/80 border-black/10 text-[var(--foreground-secondary)]' 
                        : 'bg-white/[0.03] border-white/[0.06] text-[var(--foreground-secondary)]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className={`text-xs font-medium px-2 py-1 rounded-md ${
                      isLight ? 'bg-teal-500/10 text-teal-700 border border-teal-500/20' : 'bg-teal-500/10 text-teal-400 border border-teal-500/30'
                    }`}>
                      Step 0{t.step}
                    </span>
                    <span className={`text-xs font-mono font-medium ${
                      isLight ? 'text-teal-700' : 'text-teal-400'
                    }`}>
                      {t.time}
                    </span>
                  </div>
                  <div className={`text-base font-medium mb-2 ${
                    isLight ? 'text-[var(--foreground)]' : 'text-[var(--foreground)]'
                  }`}>
                    {t.title}
                  </div>
                  <p className={`text-xs leading-relaxed ${isLight ? 'text-[var(--foreground-secondary)]' : 'text-[var(--foreground-muted)]'}`}>
                    {t.desc}
                  </p>
                </button>
              ))}
            </div>

            {/* Comparative Summary Box */}
            <div className={`p-8 rounded-2xl border flex flex-col md:flex-row items-center justify-between gap-6 ${
                isLight ? 'bg-[var(--surface-card)] border-black/10 shadow-sm' : 'bg-[var(--surface-card)] border-white/10'
              }`}>
              <div>
                <div className={`text-xs font-medium mb-1 ${
                  isLight ? 'text-teal-700' : 'text-teal-400'
                }`}>
                  The Business Reality:
                </div>
                <div className={`text-lg sm:text-xl font-medium ${
                  isLight ? 'text-[var(--foreground)]' : 'text-[var(--foreground)]'
                }`}>
                  You reply in 5 seconds while most teams take hours.
                </div>
                <p className={`text-xs mt-1 ${isLight ? 'text-[var(--foreground-secondary)]' : 'text-[var(--foreground-muted)]'}`}>
                  Rapid first-touch automation gives service businesses an immediate competitive edge when handling high-intent inbound inquiries.
                </p>
              </div>

              <div className="shrink-0">
                <Link
                  href="/contact/"
                  className={`px-6 py-4 font-medium text-xs rounded-xl transition-colors block text-center ${
                    isLight 
                      ? 'bg-teal-700 hover:bg-teal-800 text-white shadow-sm' 
                      : 'bg-[#efe9de] hover:bg-white text-[#161513] shadow-sm'
                  }`}
                >
                  Automate your inbound pipeline ↗
                </Link>
              </div>
            </div>

          </div>
        </section>

        {/* ======================================================================= */}
        {/* SECTION 5: ROI CALCULATOR (No "Executive Value Calculator" pill)          */}
        {/* ======================================================================= */}
        <section id="roi-calculator" className={`py-24 px-4 sm:px-8 lg:px-12 border-b relative ${
          isLight ? 'border-black/10 bg-[var(--surface-card)]' : 'border-white/10 bg-[var(--background)]'
        }`}>
          <div className="max-w-7xl mx-auto">
            
            <div className="text-center mb-16">
              <h2 className={`text-3xl sm:text-4xl md:text-5xl font-medium mb-4 ${
                isLight ? 'text-[var(--foreground)]' : 'text-[var(--foreground)]'
              }`}>
                Calculate how much manual work costs your business
              </h2>
              <p className={`text-sm sm:text-base max-w-xl mx-auto font-normal ${
                isLight ? 'text-[var(--foreground-secondary)]' : 'text-[var(--foreground-secondary)]'
              }`}>
                Adjust the sliders below to see the estimated payroll hours and software fees you can eliminate with custom automations.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
              
              {/* Left 6 Cols: Interactive Sliders */}
              <div className={`lg:col-span-6 border rounded-2xl p-6 sm:p-10 space-y-8 ${
                  isLight ? 'bg-[var(--surface-raised)] border-black/10' : 'bg-[var(--surface-card)] border-white/10'
                }`}>
                
                <div>
                  <div className="flex items-center justify-between text-xs mb-2">
                    <span className={`font-medium ${isLight ? 'text-[var(--foreground-secondary)]' : 'text-[var(--foreground-secondary)]'}`}>Team members handling manual tasks:</span>
                    <span className={`font-medium text-base tnum ${isLight ? 'text-teal-700' : 'text-teal-400'}`}>{teamMembers} people</span>
                  </div>
                  <input
                    type="range"
                    min="1"
                    max="15"
                    step="1"
                    value={teamMembers}
                    aria-label="Team members handling manual tasks"
                    onChange={(e) => {
                      setTeamMembers(Number(e.target.value));
                    }}
                    className={`w-full cursor-pointer ${isLight ? 'accent-teal-700' : 'accent-teal-400'}`}
                  />
                  <div className={`flex justify-between text-xs mt-1 ${isLight ? 'text-[var(--foreground-muted)]' : 'text-[var(--foreground-muted)]'}`}>
                    <span>1 person</span>
                    <span>15 people</span>
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between text-xs mb-2">
                    <span className={`font-medium ${isLight ? 'text-[var(--foreground-secondary)]' : 'text-[var(--foreground-secondary)]'}`}>Hours spent on busywork per person / week:</span>
                    <span className={`font-medium text-base tnum ${isLight ? 'text-teal-700' : 'text-teal-400'}`}>{hoursWastedPerWeek} hrs / week</span>
                  </div>
                  <input
                    type="range"
                    min="2"
                    max="25"
                    step="1"
                    value={hoursWastedPerWeek}
                    aria-label="Hours spent on busywork per person per week"
                    onChange={(e) => {
                      setHoursWastedPerWeek(Number(e.target.value));
                    }}
                    className={`w-full cursor-pointer ${isLight ? 'accent-teal-700' : 'accent-teal-400'}`}
                  />
                  <div className={`flex justify-between text-xs mt-1 ${isLight ? 'text-[var(--foreground-muted)]' : 'text-[var(--foreground-muted)]'}`}>
                    <span>2 hours</span>
                    <span>25 hours</span>
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between text-xs mb-2">
                    <span className={`font-medium ${isLight ? 'text-[var(--foreground-secondary)]' : 'text-[var(--foreground-secondary)]'}`}>Average hourly cost:</span>
                    <span className={`font-medium text-base tnum ${isLight ? 'text-teal-700' : 'text-teal-400'}`}>${avgHourlyCost} / hr</span>
                  </div>
                  <input
                    type="range"
                    min="25"
                    max="120"
                    step="5"
                    value={avgHourlyCost}
                    aria-label="Average hourly employee cost"
                    onChange={(e) => {
                      setAvgHourlyCost(Number(e.target.value));
                    }}
                    className={`w-full cursor-pointer ${isLight ? 'accent-teal-700' : 'accent-teal-400'}`}
                  />
                  <div className={`flex justify-between text-xs mt-1 ${isLight ? 'text-[var(--foreground-muted)]' : 'text-[var(--foreground-muted)]'}`}>
                    <span>$25/hr</span>
                    <span>$120/hr</span>
                  </div>
                </div>

              </div>

              {/* Right 6 Cols: Result Cards */}
              <div className="lg:col-span-6 space-y-6">
                
                <div className={`p-8 sm:p-10 rounded-2xl border shadow-sm ${
                    isLight 
                      ? 'bg-teal-500/10 border-teal-500/20 text-[var(--foreground)]' 
                      : 'bg-[var(--surface-card)] border-teal-400/30 text-[var(--foreground)]'
                  }`}>
                  <div className={`text-xs font-medium mb-2 ${
                    isLight ? 'text-teal-700' : 'text-teal-400'
                  }`}>
                    Estimated annual value reclaimed
                  </div>
                  
                  <div className="text-5xl sm:text-6xl font-medium tnum mb-4">
                    ${totalAnnualSavings.toLocaleString()}
                    <span className={`text-lg font-normal ${isLight ? 'text-[var(--foreground-secondary)]' : 'text-[var(--foreground-muted)]'}`}> / yr</span>
                  </div>

                  <p className={`text-sm leading-relaxed mb-6 font-normal ${
                    isLight ? 'text-[var(--foreground-secondary)]' : 'text-[var(--foreground-secondary)]'
                  }`}>
                    This represents direct payroll recovered from repetitive administrative tasks, combined with software fee savings by consolidating expensive third-party tools into self-hosted automations.
                  </p>

                  <div className={`grid grid-cols-2 gap-4 border-t pt-4 text-xs ${
                    isLight ? 'border-teal-500/20' : 'border-white/10'
                  }`}>
                    <div>
                      <span className={`block mb-1 ${isLight ? 'text-[var(--foreground-secondary)]' : 'text-[var(--foreground-muted)]'}`}>Time reclaimed:</span>
                      <span className={`font-medium text-sm tnum ${isLight ? 'text-teal-700' : 'text-teal-400'}`}>{annualHoursWasted} hrs / yr</span>
                    </div>
                    <div>
                      <span className={`block mb-1 ${isLight ? 'text-[var(--foreground-secondary)]' : 'text-[var(--foreground-muted)]'}`}>Software savings:</span>
                      <span className={`font-medium text-sm tnum ${isLight ? 'text-teal-700' : 'text-teal-400'}`}>${estimatedSaaSSaved.toLocaleString()} / yr</span>
                    </div>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row items-center gap-4">
                  <div className="w-full">
                    <Link
                      href="/contact/"
                      className={`w-full h-12 inline-flex items-center justify-center text-sm font-medium rounded-lg transition-colors ${
                        isLight 
                          ? 'bg-teal-700 hover:bg-teal-800 text-white shadow-sm' 
                          : 'bg-[#efe9de] hover:bg-white text-[#161513] font-medium shadow-sm'
                      }`}
                    >
                      Recover this revenue for your business
                    </Link>
                  </div>
                  <div className="w-full">
                    <Link
                      href="/services/n8n-automation/"
                      className={`w-full h-12 inline-flex items-center justify-center text-sm font-medium rounded-lg transition-colors ${
                        isLight 
                          ? 'bg-[var(--surface-card)] hover:bg-[var(--surface-raised)] text-[var(--foreground)] border border-black/10' 
                          : 'bg-white/[0.04] hover:bg-white/[0.08] text-[var(--foreground)] border border-white/10'
                      }`}
                    >
                      Explore automation packages
                    </Link>
                  </div>
                </div>

              </div>

            </div>

          </div>
        </section>

        {/* ======================================================================= */}
        {/* SECTION 6: HOW WE WORK (No "Zero Friction Delivery" pill)                */}
        {/* ======================================================================= */}
        <section id="process" className={`py-24 px-4 sm:px-8 lg:px-12 border-b relative ${
          isLight ? 'border-black/10 bg-[var(--surface-raised)]' : 'border-white/10 bg-[var(--background)]'
        }`}>
          <div className="max-w-7xl mx-auto text-center">
            
            <div>
              <h2 className={`text-3xl sm:text-4xl lg:text-5xl font-medium mb-3 ${
                isLight ? 'text-[var(--foreground)]' : 'text-[var(--foreground)]'
              }`}>
                How we work with you
              </h2>

              <p className={`text-sm sm:text-base max-w-xl mx-auto mb-14 font-normal ${
                isLight ? 'text-[var(--foreground-secondary)]' : 'text-[var(--foreground-secondary)]'
              }`}>
                A disciplined four-step execution process designed to identify bottlenecks, architect custom solutions, and deploy systems that run autonomously.
              </p>
            </div>

            <WorkflowSteps />

          </div>
        </section>

        {/* ======================================================================= */}
        {/* SECTION 7: AUDIT TOOL (No "Free Instant Diagnostic" pill)                */}
        {/* ======================================================================= */}
        <section id="audit-tool" className={`py-24 px-4 sm:px-8 lg:px-12 border-b relative ${
          isLight ? 'border-black/10 bg-[var(--surface-card)]' : 'border-white/10 bg-[var(--background)]'
        }`}>
          <div className="max-w-7xl mx-auto">
            
            <div className="text-center mb-12">
              <h2 className={`text-3xl sm:text-4xl md:text-5xl font-medium mb-3 ${
                isLight ? 'text-[var(--foreground)]' : 'text-[var(--foreground)]'
              }`}>
                Is your website losing you customers?
              </h2>

              <p className={`text-sm sm:text-base max-w-xl mx-auto font-normal ${
                isLight ? 'text-[var(--foreground-secondary)]' : 'text-[var(--foreground-secondary)]'
              }`}>
                Run a diagnostic on your domain to inspect page speed, security headers, Core Web Vitals, and indexing health using our browser-native{' '}
                <Link href="/blog/screaming-frog-alternatives-free-seo-audit-tools/" className="text-teal-700 dark:text-teal-400 font-medium hover:underline">
                  free SEO audit tool
                </Link>.
              </p>
            </div>

            <div className={`rounded-2xl p-4 sm:p-8 border ${
                isLight ? 'bg-[var(--surface-raised)] border-black/10' : 'bg-[var(--surface-card)] border-white/10'
              }`}>
              <LazyAuditTool />
            </div>

          </div>
        </section>

        {/* ======================================================================= */}
        {/* SECTION 8: RECENT ARTICLES (No "Knowledgebase & Playbooks" pill)         */}
        {/* ======================================================================= */}
        <section id="dispatches" className={`py-24 px-4 sm:px-8 lg:px-12 border-b relative ${
          isLight ? 'border-black/10 bg-[var(--surface-raised)]' : 'border-white/10 bg-[var(--background)]'
        }`}>
          <div className="max-w-7xl mx-auto">
            
            <div className={`flex flex-col md:flex-row justify-between items-end mb-14 gap-6 pb-6 border-b ${
                isLight ? 'border-black/10' : 'border-white/10'
              }`}>
              <div>
                <h2 className={`text-3xl sm:text-4xl md:text-5xl font-medium ${
                  isLight ? 'text-[var(--foreground)]' : 'text-[var(--foreground)]'
                }`}>
                  Recent insights
                </h2>
              </div>

              <Link
                href="/blog/"
                className={`text-xs font-medium flex items-center gap-2 group hover:underline ${
                  isLight ? 'text-[#0f766e]' : 'text-[#2dd4bf]'
                }`}
              >
                <span>Read all insights</span>
                <ArrowRight size={16} className="" />
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
              {(posts && posts.length > 0 ? posts.slice(0, 3) : []).map((post, i) => (
                <div key={post.slug?.current || i} className="h-full">
                  <Link
                    href={`/blog/${post.slug?.current}/`}
                    prefetch={false}
                    className="group h-full block"
                  >
                    <article className={`h-full rounded-2xl overflow-hidden border transition-colors duration-300 flex flex-col ${
                      isLight 
                        ? 'bg-[var(--surface-card)] border-black/10 shadow-sm' 
                        : 'bg-[var(--surface-card)] border-white/10'
                    }`}>
                      
                      {/* Top Image */}
                      <div className="h-52 sm:h-48 bg-[var(--surface-raised)] relative overflow-hidden p-4 flex flex-col justify-start">
                        {post.image ? (
                          <Image
                            src={post.image}
                            alt={post.title}
                            fill
                            sizes="(max-width: 768px) 100vw, 500px"
                            className="object-cover"
                          />
                        ) : (
                          <div className="absolute inset-0" />
                        )}
                        
                        <div className="relative z-10 flex flex-wrap gap-2">
                          {post.categories && post.categories.length > 0 ? (
                            post.categories.slice(0, 2).map((cat) => (
                              <span
                                key={cat}
                                className="px-3 py-1 bg-black/80 border border-white/20 rounded-md text-xs font-medium text-white"
                              >
                                {cat}
                              </span>
                            ))
                          ) : (
                            <span className="px-3 py-1 bg-black/80 border border-white/20 rounded-md text-xs font-medium text-white">
                              Playbook
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Content */}
                      <div className="p-6 flex flex-col flex-grow">
                        <h3 className={`font-medium text-lg mb-2 transition-colors leading-snug ${
                          isLight ? 'text-[var(--foreground)] group-hover:text-teal-700' : 'text-[var(--foreground)] group-hover:text-teal-400'
                        }`}>
                          {post.title}
                        </h3>
                        <p className={`text-xs line-clamp-3 mb-6 flex-grow font-normal leading-relaxed ${
                          isLight ? 'text-[var(--foreground-secondary)]' : 'text-[var(--foreground-muted)]'
                        }`}>
                          {post.description}
                        </p>
                        <div className={`text-xs font-medium flex justify-end items-center gap-2 transition-colors ${
                          isLight ? 'text-teal-700 group-hover:text-teal-700' : 'text-teal-400 group-hover:text-teal-400'
                        }`}>
                          <span>Read playbook</span>
                          <ArrowRight size={16} className="" />
                        </div>
                      </div>

                    </article>
                  </Link>
                </div>
              ))}
            </div>

          </div>
        </section>

        {/* ======================================================================= */}
        {/* SECTION 9: FINALE CALL TO ACTION (No "Let's Work Together" pill)         */}
        {/* ======================================================================= */}
        <section className={`py-28 px-4 sm:px-8 lg:px-12 relative overflow-hidden text-center border-b ${
          isLight ? 'bg-[var(--surface-raised)]/90 border-black/10 text-[var(--foreground)]' : 'bg-[var(--background)] border-white/10 text-[var(--foreground)]'
        }`}>
          
          <div className="max-w-4xl mx-auto relative z-10">

            <h2 className={`text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-medium leading-[1.02] sm:leading-[0.98] mb-6 ${
              isLight ? 'text-[var(--foreground)]' : 'text-[var(--foreground)]'
            }`}>
              Ready to scale your revenue?
            </h2>

            <p className={`text-base sm:text-lg max-w-xl mx-auto leading-relaxed mb-12 font-normal ${
              isLight ? 'text-[var(--foreground-secondary)]' : 'text-[var(--foreground-secondary)]'
            }`}>
              Book a free 30-minute growth architecture review. We will inspect your current website, identify lead leaks, and show you where automation can save your business time.
            </p>

            {/* Direct Booking Actions */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 max-w-md mx-auto mb-16">
              <div className="w-full sm:w-auto">
                <Link
                  href="/contact/"
                  className={`w-full sm:w-auto h-12 px-6 inline-flex items-center justify-center gap-2 text-sm font-medium rounded-lg transition-colors active:scale-[0.98] ${
                    isLight 
                      ? 'bg-teal-700 hover:bg-teal-800 text-white' 
                      : 'bg-[#efe9de] hover:bg-white text-[#161513]'
                  }`}
                >
                  <span>Book strategy call</span>
                  <ArrowRight size={16} className="" />
                </Link>
              </div>

              <div className="w-full sm:w-auto">
                <Link
                  href="/about/"
                  className={`w-full sm:w-auto h-12 px-6 inline-flex items-center justify-center text-sm font-medium rounded-lg transition-colors active:scale-[0.98] ${
                    isLight 
                      ? 'bg-[var(--surface-card)] hover:bg-[#e7e1d5] text-[var(--foreground)] border border-black/10' 
                      : 'bg-white/[0.04] hover:bg-white/[0.08] text-[var(--foreground)] border border-white/10'
                  }`}
                >
                  About Alfaz
                </Link>
              </div>
            </div>

            {/* Redesigned Sleek Value Card (No Clunky Double-Box) */}
            <div className={`rounded-2xl p-7 sm:p-10 border max-w-2xl mx-auto mb-14 transition-colors ${
              isLight 
                ? 'bg-[var(--surface-card)] border-black/10 text-[var(--foreground)]' 
                : 'bg-[var(--surface-card)] border-white/10 text-[var(--foreground)]'
            }`}>
              <div className="text-center mb-6">
                <div className="inline-flex items-center gap-2 px-4 py-1 rounded-lg text-xs font-mono font-medium mb-3 bg-teal-500/10 text-teal-700 dark:text-teal-400 border border-teal-500/20">
                  <span>Weekly growth blueprints</span>
                </div>
                
                <h3 className={`text-2xl sm:text-3xl font-medium ${
                  isLight ? 'text-[var(--foreground)]' : 'text-[var(--foreground)]'
                }`}>
                  Actionable growth systems in your inbox
                </h3>
                
                <p className={`text-xs sm:text-sm mt-2 max-w-md mx-auto leading-relaxed ${
                  isLight ? 'text-[var(--foreground-secondary)]' : 'text-[var(--foreground-muted)]'
                }`}>
                  Every two weeks, I send n8n automation blueprints, SEO architectures, and lead generation frameworks. No spam, ever.
                </p>
              </div>

              <NewsletterForm 
                source="home_finale_newsletter" 
                variant="inline"
                buttonText="Get free playbooks"
                placeholder="Work email"
              />

              <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-6 mt-5 text-[11px] font-mono text-[var(--foreground-muted)] dark:text-[var(--foreground-muted)]">
                <span className="inline-flex items-center gap-2">
                  <CheckCircle2 size={16} className="text-[#16a34a]" />
                  <span>Zero spam</span>
                </span>
                <span>·</span>
                <span className="inline-flex items-center gap-2">
                  <CheckCircle2 size={16} className="text-[#16a34a]" />
                  <span>1-click unsubscribe</span>
                </span>
                <span>·</span>
                <span className="inline-flex items-center gap-2">
                  <CheckCircle2 size={16} className="text-[#16a34a]" />
                  <span>Free</span>
                </span>
              </div>
            </div>

            {/* Clean Direct Contact & Confidence Trust Bar (No Location / No Fixed Services) */}
            <div className={`pt-10 border-t flex flex-wrap items-center justify-center gap-6 sm:gap-12 text-xs font-mono ${
              isLight ? 'border-black/10 text-[var(--foreground-secondary)]' : 'border-white/10 text-[var(--foreground-muted)]'
            }`}>
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[#16a34a]" />
                <span className="text-[var(--foreground-muted)] dark:text-[var(--foreground-muted)]">Direct inquiries:</span>
                <a href="mailto:contact@whoisalfaz.me" className={`font-medium hover:underline ${
                  isLight ? 'text-teal-700' : 'text-teal-400'
                }`}>
                  contact@whoisalfaz.me
                </a>
              </div>

              <div className="flex items-center gap-2">
                <ShieldCheck size={16} className={isLight ? 'text-teal-700' : 'text-teal-400'} />
                <span>24-hour response time</span>
              </div>

              <div className="flex items-center gap-2">
                <span>Zero-obligation advisory</span>
              </div>
            </div>

          </div>

        </section>

      </div>

      {/* ========================================================================= */}
      {/* 10. CANONICAL CONTENT FOOTER (ABOUT + TECH STACK + FAQ)                    */}
      {/* ========================================================================= */}
      <HomeContentFooter />

    </div>
  );
}
