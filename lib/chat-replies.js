export const SAMPLE_QUERIES = [
    "How do I prevent duplicate leads in an n8n workflow?",
    "What is the cost difference between Zapier and self-hosted n8n?",
    "How can I optimize Next.js Core Web Vitals for maximum SEO performance?",
    "What are the prerequisites for building an enterprise RevOps engine?"
];

export const DEFAULT_CHAT_RESPONSE =
    "I'm a localized virtual assistant trained on Alfaz's systems and business. I can answer questions about n8n lead deduplication, Zapier vs. self-hosted n8n costs, Next.js Core Web Vitals & SEO, enterprise RevOps prerequisites, or Alfaz's pricing, services, tech stack, and booking. What would you like to know?";

const KNOWLEDGE_RULES = [
    // --- Specific Technical Intents (evaluated BEFORE broad agency intents) ---
    {
        id: 'n8n-deduplication',
        match: (text) =>
            /\b(duplicates?|dedup(?:e|ing|licat\w*)?|idempoten\w*)\b/i.test(text),
        response:
            "To prevent duplicate leads in an n8n workflow, enforce deduplication across three layers:\n• Generate a deterministic idempotency key (e.g., normalized lowercase email + lead source) right at the webhook/trigger step.\n• Check a fast lookup store (Redis or Postgres) or use n8n's built-in Remove Duplicates node to drop repeat payloads before downstream steps execute.\n• Use CRM upsert operations keyed by email or company domain instead of blind create calls so retries update existing records cleanly."
    },
    {
        id: 'zapier-vs-n8n-cost',
        match: (text) =>
            /\b(costs?|pricing|prices?|cheaper|expensive|vs|versus|compar\w*|difference|alternatives?|migrat\w*|replace|savings?|roi|budget|billing)\b/i.test(text) &&
            ((/\bzapier\b/i.test(text) && /\bn8n\b/i.test(text)) ||
                (/\bself[- ]?hosted\b/i.test(text) && /\bn8n\b/i.test(text)) ||
                /\bzapier\b/i.test(text)),
        response:
            "The cost difference comes down to per-task billing vs. flat server infrastructure:\n• Zapier scales per task and per step, so high-volume multi-step workflows (50k–100k+ tasks/mo) often reach $500–$1,500+/month.\n• Self-hosted n8n on a VPS/Docker stack (e.g., DigitalOcean or Hetzner) runs at a flat ~$10–$40/month regardless of execution count, loops, or branching logic.\n• You can calculate your exact break-even and annual savings with the interactive ROI Calculator at /labs/roi/."
    },
    {
        id: 'nextjs-cwv-seo',
        match: (text) =>
            /\b(core\s+web\s+vitals|cwv|lcp|cls|inp|ttfb)\b/i.test(text) ||
            (/\bnext\.?js\b/i.test(text) &&
                /\b(seo|vitals|performance|speed|optimi[sz]\w*|cach(?:e|ing)|isr|ssg|ssr|headless)\b/i.test(text)) ||
            /\bheadless\s+architecture\b/i.test(text),
        response:
            "To maximize Next.js Core Web Vitals and SEO performance:\n• Serve marketing and content routes with static generation or ISR + edge caching to keep TTFB low and crawl efficiency high.\n• Use `next/image` (with explicit dimensions and `priority` on the hero) and `next/font` to optimize LCP and prevent CLS.\n• Minimize client-side JavaScript by defaulting to React Server Components and lazy-loading non-critical widgets to keep INP fast.\n• Ship clean semantic HTML, canonical URLs, and structured JSON-LD schema for search engines."
    },
    {
        id: 'enterprise-revops',
        match: (text) =>
            !/\b(pricing|prices?|rates?|costs?|hire|book|contact|offer|services?)\b/i.test(text) &&
            /\b(enterprise\s+revops|revops\s+engine|revops|revenue\s+operations)\b/i.test(text),
        response:
            "Building an enterprise RevOps engine requires four foundational prerequisites:\n• Single CRM source of truth (e.g., HubSpot or Salesforce) with clear ownership across marketing, sales, and customer success.\n• Standardized data schema and hygiene rules—required fields, normalized emails/domains, and strict deduplication.\n• End-to-end lifecycle event tracking from first touch and MQL/SQL handoff through closed-won and renewal.\n• Automated lead enrichment, scoring, and SLA-backed routing with alerting so qualified leads never stall."
    },
    {
        id: 'n8n-self-healing',
        match: (text) =>
            /\b(self[- ]?healing|error\s+workflows?|dead[- ]?letter|retry\s+logic|backoff)\b/i.test(text) &&
            /\b(n8n|workflows?|automations?)\b/i.test(text),
        response:
            "To design self-healing n8n workflows:\n• Enable Retry On Fail (which uses a fixed Wait Between Tries delay) for brief blips, or wrap flaky HTTP/API calls in a Wait + Loop/IF counter when you need true exponential backoff.\n• Attach a dedicated Error Trigger workflow that captures the failed execution ID, node name, and payload, then alerts Slack/email or pushes the payload to a dead-letter queue for replay.\n• Combine retries with idempotency keys and CRM upserts so replaying failed runs never creates duplicate records."
    },

    // --- General Business & Agency Intents ---
    {
        id: 'pricing',
        match: (text) =>
            /\b(pricing|prices?|costs?|rates?|fees?|charges?|quotes?|budget|estimates?|how\s+much)\b/i.test(text),
        response:
            "My pricing is structured to deliver immediate ROI:\n• Automation Workflows start at $750\n• Headless Web Systems start at $1,500\n• Strategy & Consulting is $200/hr\n\nWould you like to book a discovery call to get a custom quote?"
    },
    {
        id: 'contact',
        match: (text) =>
            /\b(contact|email|hire|book(?:ing)?|schedule|reach\s+out|in\s+touch|meetings?|discovery\s+call|call)\b/i.test(text),
        response:
            "You can reach Alfaz directly via email at contact@whoisalfaz.me, or you can use the Contact page on this site to book a free 30-minute discovery call."
    },
    {
        id: 'tech-stack',
        match: (text) =>
            /\b(tech\s+stack|stack|technolog(?:y|ies)|tools|software|frameworks?)\b/i.test(text) ||
            /\bwhat\s+(do\s+you|does\s+alfaz)\s+(use|build\s+with)\b/i.test(text),
        response:
            "Alfaz builds high-performance infrastructure. His core tech stack includes:\n• Next.js & React (Frontend/Backend)\n• n8n & Python (Enterprise Automation & AI)\n• Prisma (Database ORM)\n• Tailwind CSS (Styling)\n• Vercel & DigitalOcean (Deployment)"
    },
    {
        id: 'services',
        match: (text) =>
            /\b(services?|offer(?:s|ing)?|solutions?|what\s+(do\s+you|does\s+alfaz)\s+do|how\s+can\s+(you|alfaz)\s+help|automation|headless\s+web|consulting|agency|saas)\b/i.test(text),
        response:
            "Alfaz offers three core services:\n1. Custom Automation Workflows (n8n/Make)\n2. High-Performance Headless Web Apps (Next.js)\n3. RevOps Strategy & Consulting\n\nHe essentially builds the 'central nervous system' for scaling businesses so you can focus on revenue, not admin work."
    },
    {
        id: 'about',
        match: (text) =>
            /\b(who\s+(is|are)\s+(alfaz|you)|about\s+(alfaz|you)|your\s+name|background|bio|alfaz)\b/i.test(text),
        response:
            "I'm the designated virtual assistant for Alfaz Mahmud Rizve. Alfaz is a Full-Stack Automation Architect and Business Growth Consultant. He specializes in helping SaaS founders and agencies scale by replacing fragile 'Zapier Band-Aids' with enterprise-grade, autonomous systems."
    }
];

export function getChatReply(input) {
    const normalized = typeof input === 'string' ? input.trim() : '';
    if (!normalized) {
        return DEFAULT_CHAT_RESPONSE;
    }

    for (const rule of KNOWLEDGE_RULES) {
        if (rule.match(normalized)) {
            return rule.response;
        }
    }

    return DEFAULT_CHAT_RESPONSE;
}
