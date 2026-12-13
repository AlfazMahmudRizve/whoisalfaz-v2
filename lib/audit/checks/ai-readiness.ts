/**
 * AI Readiness — can AI crawlers reach and read this site?
 * Measures access and machine-readability only: robots rules for named AI
 * crawlers, JSON-LD presence/validity/completeness, llms.txt, answer-shaped
 * content signals, canonical/robots consistency. It does not measure
 * whether AI answers mention the site — that needs prompt-tracking data.
 */
import type { AuditContext } from '../fetch-context';
import { hasSpecificGroup, isPathAllowed } from '../robots';
import type { Finding } from '../types';
import { finding, fix, looksLikeHtml, notCheckedEvidence, resourceState, truncate } from './shared';

/** Search / user-fetch crawlers: blocking these hides the site from AI answers. */
const SEARCH_BOTS = ['OAI-SearchBot', 'ChatGPT-User', 'PerplexityBot'] as const;
/** Training crawlers: blocking these is a content-use choice, not scored. */
const TRAINING_BOTS = ['GPTBot', 'ClaudeBot', 'Google-Extended'] as const;

interface JsonLdBlock {
  parsed: unknown | null;
  error?: string;
}

function collectTypes(node: unknown, into: Set<string>): void {
  if (Array.isArray(node)) {
    node.forEach((n) => collectTypes(n, into));
    return;
  }
  if (node && typeof node === 'object') {
    const obj = node as Record<string, unknown>;
    const type = obj['@type'];
    if (typeof type === 'string') into.add(type);
    if (Array.isArray(type)) type.forEach((t) => typeof t === 'string' && into.add(t));
    if (Array.isArray(obj['@graph'])) obj['@graph'].forEach((n) => collectTypes(n, into));
  }
}

function findTypedNodes(node: unknown, types: string[], into: Record<string, unknown>[]): void {
  if (Array.isArray(node)) {
    node.forEach((n) => findTypedNodes(n, types, into));
    return;
  }
  if (node && typeof node === 'object') {
    const obj = node as Record<string, unknown>;
    const type = obj['@type'];
    const typeList = Array.isArray(type) ? type : [type];
    if (typeList.some((t) => typeof t === 'string' && types.includes(t))) into.push(obj);
    if (Array.isArray(obj['@graph'])) {
      obj['@graph'].forEach((n) => findTypedNodes(n, types, into));
    }
  }
}

export function aiReadinessFindings(ctx: AuditContext): Finding[] {
  const cat = 'ai-readiness' as const;
  const out: Finding[] = [];
  const root = ctx.page.bodyParseable ? ctx.page.root : null;
  if (!root) {
    // Consistent with SEO Basics: an unparseable body means this
    // category is not measured (score null, renormalised out).
    return [
      finding(cat, 'ai.not-checked', 'not-checked',
        'AI Readiness was not checked — the page body could not be parsed', 0),
    ];
  }
  const final = new URL(ctx.page.finalUrl);
  const pagePath = final.pathname + final.search;

  // ── AI crawler access from robots.txt ─────────────────────────────
  const robotsState = resourceState(ctx.robots.status);
  if (!ctx.parsedRobots && robotsState === 'not-checked') {
    // Same verdict as Crawlability: fetch failure = not checked,
    // never "allowed" (pass) and never "blocked".
    out.push(finding(cat, 'ai.crawler-access', 'not-checked',
      'AI crawler access was not checked — robots.txt could not be fetched', 0,
      notCheckedEvidence('robots.txt', ctx.robots.status)));
  } else if (!ctx.parsedRobots) {
    out.push(finding(cat, 'ai.crawler-access', 'pass',
      'No robots.txt rules block AI crawlers', 0,
      looksLikeHtml(ctx.robots.body, ctx.robots.headers['content-type'])
        ? '/robots.txt returns a web page, not a robots file, so no rules block any crawler.'
        : 'robots.txt was not found, so every crawler is allowed by default.'));
  } else {
    const robots = ctx.parsedRobots;
    const blockedSearch = SEARCH_BOTS.filter((bot) => !isPathAllowed(robots, bot, pagePath));
    const allowedSearch = SEARCH_BOTS.filter((bot) => isPathAllowed(robots, bot, pagePath));
    if (blockedSearch.length) {
      out.push(finding(cat, 'ai.crawler-access',
        blockedSearch.length === SEARCH_BOTS.length ? 'critical' : 'warning',
        `AI search crawlers blocked in robots.txt: ${blockedSearch.join(', ')}`,
        Math.min(24, blockedSearch.length * 8),
        `These crawlers fetch pages for AI answers. Allowed: ${allowedSearch.join(', ') || 'none'}. ` +
          'Blocking them means those assistants cannot read this page.',
        fix('Allow OAI-SearchBot, ChatGPT-User and PerplexityBot in robots.txt if you want AI assistants to be able to read the site.', 'high', 10)));
    } else {
      out.push(finding(cat, 'ai.crawler-access', 'pass',
        'AI search crawlers are allowed (OAI-SearchBot, ChatGPT-User, PerplexityBot)', 0,
        ctx.robots.body.trim() === ''
          ? 'robots.txt is present but empty, so AI crawlers are allowed by default — measured, not assumed.'
          : 'Checked against robots.txt rules for this page path.'));
    }

    const blockedTraining = TRAINING_BOTS.filter((bot) => !isPathAllowed(robots, bot, pagePath));
    const namedTraining = TRAINING_BOTS.filter((bot) => hasSpecificGroup(robots, bot));
    out.push(finding(cat, 'ai.training-crawlers', 'pass',
      blockedTraining.length
        ? `Training crawlers blocked by choice: ${blockedTraining.join(', ')}`
        : 'Training crawlers allowed (GPTBot, ClaudeBot, Google-Extended)',
      0,
      'Training crawlers collect content for model training. Blocking or allowing them is a content-use choice and is not scored here.' +
        (namedTraining.length ? ` Named in robots.txt: ${namedTraining.join(', ')}.` : '')));
  }

  // ── JSON-LD structured data ───────────────────────────────────────
  const blocks: JsonLdBlock[] = [];
  if (root) {
    for (const script of root.querySelectorAll('script[type="application/ld+json"]')) {
      const raw = script.text.trim();
      if (!raw) continue;
      try {
        blocks.push({ parsed: JSON.parse(raw) });
      } catch (err) {
        blocks.push({ parsed: null, error: err instanceof Error ? err.message : String(err) });
      }
    }
  }
  const types = new Set<string>();
  blocks.forEach((b) => b.parsed && collectTypes(b.parsed, types));
  const invalid = blocks.filter((b) => b.parsed === null);

  if (!blocks.length) {
    out.push(finding(cat, 'ai.json-ld', 'warning', 'No JSON-LD structured data on the page', 18,
      'Machines have to guess what this page and business are.',
      fix('Add JSON-LD describing the organisation and page (name, url, sameAs profile links).', 'high', 45)));
  } else if (invalid.length && types.size === 0) {
    out.push(finding(cat, 'ai.json-ld', 'warning',
      `${invalid.length} JSON-LD block${invalid.length === 1 ? '' : 's'} present but not valid JSON`, 15,
      truncate(invalid[0].error ?? 'Parse error', 120),
      fix('Fix the JSON syntax so parsers can read the structured data.', 'high', 20)));
  } else {
    out.push(finding(cat, 'ai.json-ld', 'pass',
      `Structured data found: ${[...types].slice(0, 8).join(', ') || 'untyped JSON-LD'}`, 0,
      `${blocks.length} JSON-LD block${blocks.length === 1 ? '' : 's'} in server-rendered HTML.`));
    if (invalid.length) {
      out.push(finding(cat, 'ai.json-ld-validity', 'warning',
        `${invalid.length} JSON-LD block${invalid.length === 1 ? ' is' : 's are'} invalid JSON`, 8,
        truncate(invalid[0].error ?? 'Parse error', 120),
        fix('Fix or remove the invalid JSON-LD block.', 'med', 20)));
    } else {
      out.push(finding(cat, 'ai.json-ld-validity', 'pass', 'All JSON-LD blocks parse as valid JSON', 0));
    }
  }

  // Schema completeness for identity types
  const identityNodes: Record<string, unknown>[] = [];
  blocks.forEach(
    (b) =>
      b.parsed &&
      findTypedNodes(b.parsed, ['Organization', 'LocalBusiness', 'Person', 'WebSite'], identityNodes),
  );
  if (blocks.length && identityNodes.length) {
    const node = identityNodes[0];
    const missing = ['name', 'url'].filter((k) => !node[k]);
    const hasSameAs = Array.isArray(node.sameAs) ? node.sameAs.length > 0 : Boolean(node.sameAs);
    if (missing.length || !hasSameAs) {
      out.push(finding(cat, 'ai.schema-completeness', 'tip',
        `Identity schema is missing ${[...missing, ...(hasSameAs ? [] : ['sameAs'])].join(', ')}`,
        6,
        `${String(node['@type'])} schema found. sameAs links connect the site to its profiles elsewhere.`,
        fix('Add name, url and sameAs profile links (LinkedIn, X, etc.) to the identity schema.', 'med', 20)));
    } else {
      out.push(finding(cat, 'ai.schema-completeness', 'pass',
        'Identity schema has name, url and sameAs links', 0,
        `${String(node['@type'])} schema checked.`));
    }
  } else if (blocks.length) {
    out.push(finding(cat, 'ai.schema-completeness', 'tip',
      'No Organization, LocalBusiness, Person or WebSite schema', 6,
      `Types found: ${[...types].join(', ') || 'none'}.`,
      fix('Add Organization (or Person/LocalBusiness) schema with name, url and sameAs links.', 'med', 30)));
  }

  // ── FAQ / question-shaped content ─────────────────────────────────
  const hasFaq = types.has('FAQPage') || types.has('QAPage');
  const questionHeadings = root
    ? root
        .querySelectorAll('h2, h3')
        .filter((h) => h.text.trim().endsWith('?')).length
    : 0;
  out.push(finding(cat, 'ai.faq-schema', hasFaq ? 'pass' : 'tip',
    hasFaq ? 'FAQ structured data present' : 'No FAQ structured data',
    hasFaq ? 0 : 4,
    hasFaq ? undefined : 'Only worth adding where the page genuinely answers questions.',
    fix('Where the page answers real questions, mark them up with FAQPage schema.', 'low', 30)));
  out.push(finding(cat, 'ai.question-headings',
    questionHeadings > 0 ? 'pass' : 'tip',
    questionHeadings > 0
      ? `${questionHeadings} question-style heading${questionHeadings === 1 ? '' : 's'}`
      : 'No question-style headings',
    questionHeadings > 0 ? 0 : 3,
    'Headings phrased as questions match how people ask assistants.',
    fix('Phrase some section headings as the questions customers actually ask, then answer in the first lines.', 'low', 30)));

  // ── llms.txt ──────────────────────────────────────────────────────
  const llmsState = resourceState(ctx.llms.status);
  const llmsHtml =
    llmsState === 'present' && looksLikeHtml(ctx.llms.body, ctx.llms.headers['content-type']);
  const llmsOk = llmsState === 'present' && !llmsHtml && ctx.llms.body.trim().length > 0;
  if (llmsState === 'not-checked') {
    out.push(finding(cat, 'ai.llms-txt', 'not-checked',
      'llms.txt was not checked this run', 0,
      notCheckedEvidence('llms.txt', ctx.llms.status)));
  } else {
    out.push(finding(cat, 'ai.llms-txt', llmsOk ? 'pass' : 'tip',
      llmsOk ? 'llms.txt published' : 'No llms.txt at the site root',
      llmsOk ? 0 : 5,
      llmsOk
        ? `${ctx.llms.bytes} bytes at /llms.txt. Presence only — this check does not judge its contents.`
        : llmsHtml
          ? '/llms.txt returns a web page, not a text file (often an SPA fallback), so no llms.txt is published.'
          : `GET /llms.txt returned HTTP ${ctx.llms.status}.`,
      fix('Publish a short /llms.txt listing the key pages and what the business does.', 'low', 20)));
  }

  // ── Canonical / robots consistency ────────────────────────────────
  const canonical = root?.querySelector('link[rel="canonical"]')?.getAttribute('href')?.trim() || null;
  const robotsMeta = (root?.querySelector('meta[name="robots"]')?.getAttribute('content') ?? '').toLowerCase();
  const noindex = /\bnoindex\b/.test(robotsMeta) ||
    /\bnoindex\b/.test((ctx.page.headers['x-robots-tag'] ?? '').toLowerCase());
  const starAllowed =
    robotsState === 'not-checked'
      ? null
      : ctx.parsedRobots
        ? isPathAllowed(ctx.parsedRobots, '*', pagePath)
        : true;
  const problems: string[] = [];
  if (!canonical) problems.push('no canonical URL');
  if (noindex) problems.push('page is noindex');
  if (starAllowed === false) problems.push('robots.txt blocks this path for all crawlers');
  // Mention only (deduction 0, no fix): each problem is scored once in
  // its home category — canonical + noindex under SEO Basics, the
  // robots block under Crawlability. Deducting here too double-counted.
  if (starAllowed === null && problems.length === 0) {
    // robots.txt could not be fetched: crawlability is unknown, so no
    // "page is crawlable" pass claim — not-checked, deduction 0.
    out.push(finding(cat, 'ai.canonical-robots-consistency', 'not-checked',
      'Canonical and robots consistency was not fully checked — robots.txt could not be fetched', 0,
      'The canonical and indexability signals on the page itself show no conflict, but whether robots.txt allows this path is unknown this run.'));
  } else {
    out.push(finding(cat, 'ai.canonical-robots-consistency',
      problems.length ? 'warning' : 'pass',
      problems.length
        ? `Crawler signals conflict: ${problems.join(', ')}`
        : 'Canonical and robots signals agree — page is crawlable and indexable',
      0,
      problems.length
        ? 'Scored under SEO Basics / Crawlability, not deducted again here. AI crawlers read the same signals.' +
          (starAllowed === null
            ? ' robots.txt itself could not be fetched this run, so its rules are unknown.'
            : '')
        : undefined));
  }

  return out;
}
