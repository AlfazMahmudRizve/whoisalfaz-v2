/**
 * SEO Basics — meta, headings, images, content basics, social cards.
 * All counts come from the one parsed server-rendered document.
 */
import type { AuditContext } from '../fetch-context';
import type { Finding } from '../types';
import { finding, fix, truncate } from './shared';

export function seoFindings(ctx: AuditContext): Finding[] {
  const cat = 'seo' as const;
  const root = ctx.page.bodyParseable ? ctx.page.root : null;
  const out: Finding[] = [];
  if (!root) {
    return [
      finding(cat, 'seo.not-checked', 'not-checked',
        'SEO Basics was not checked — the page body could not be parsed', 0),
    ];
  }

  const meta = (selector: string): string | null => {
    const el = root.querySelector(selector);
    const content = el?.getAttribute('content')?.trim();
    return content ? content : null;
  };

  // ── Indexability (the silent killer) ──────────────────────────────
  const robotsMeta = (meta('meta[name="robots"]') ?? '').toLowerCase();
  const xRobots = (ctx.page.headers['x-robots-tag'] ?? '').toLowerCase();
  const noindex = /\bnoindex\b/.test(robotsMeta) || /\bnoindex\b/.test(xRobots);
  out.push(
    finding(
      cat,
      'seo.noindex',
      noindex ? 'critical' : 'pass',
      noindex
        ? 'Page tells search engines not to index it (noindex)'
        : 'Page is indexable (no noindex directive)',
      noindex ? 40 : 0,
      noindex
        ? `Found in ${/\bnoindex\b/.test(robotsMeta) ? 'meta robots tag' : 'X-Robots-Tag header'}.`
        : undefined,
      fix('Remove the noindex directive if this page should appear in search results.', 'high', 5),
    ),
  );

  // ── Title / description ───────────────────────────────────────────
  const title = root.querySelector('title')?.text?.trim() || null;
  if (!title) {
    out.push(finding(cat, 'seo.title', 'critical', 'Missing title tag', 15, undefined,
      fix('Add a descriptive title of about 50-60 characters.', 'high', 10)));
  } else if (title.length < 15 || title.length > 65) {
    out.push(finding(cat, 'seo.title', 'warning',
      `Title is ${title.length} characters`, 5,
      `"${truncate(title, 90)}" — about 50-60 characters usually fits search results.`,
      fix('Rewrite the title to about 50-60 characters with the main topic first.', 'med', 10)));
  } else {
    out.push(finding(cat, 'seo.title', 'pass', `Title tag present (${title.length} characters)`, 0,
      `"${truncate(title, 90)}"`));
  }

  const description = meta('meta[name="description"]');
  if (!description) {
    out.push(finding(cat, 'seo.meta-description', 'warning', 'Missing meta description', 12,
      'Search engines will pick their own snippet text.',
      fix('Add a meta description of about 120-160 characters that states what the page offers.', 'high', 10)));
  } else if (description.length < 70 || description.length > 170) {
    out.push(finding(cat, 'seo.meta-description', 'tip',
      `Meta description is ${description.length} characters`, 4,
      'About 120-160 characters usually fits the search snippet.',
      fix('Adjust the meta description to about 120-160 characters.', 'low', 10)));
  } else {
    out.push(finding(cat, 'seo.meta-description', 'pass',
      `Meta description present (${description.length} characters)`, 0));
  }

  // ── Canonical / viewport ──────────────────────────────────────────
  const canonical = root.querySelector('link[rel="canonical"]')?.getAttribute('href')?.trim() || null;
  if (!canonical) {
    out.push(finding(cat, 'seo.canonical', 'warning', 'No canonical URL declared', 8, undefined,
      fix('Add a self-referencing canonical link to the preferred URL of this page.', 'med', 10)));
  } else {
    let canonicalNote = canonical;
    let mismatch = false;
    try {
      const c = new URL(canonical, ctx.page.finalUrl);
      const f = new URL(ctx.page.finalUrl);
      const norm = (p: string) => (p.length > 1 ? p.replace(/\/$/, '') : p);
      mismatch = c.origin !== f.origin || norm(c.pathname) !== norm(f.pathname);
      canonicalNote = mismatch
        ? `Canonical points to ${c.toString()} but the page loaded at ${f.toString()}.`
        : c.toString();
    } catch {
      canonicalNote = `Canonical value "${truncate(canonical, 90)}" is not a valid URL.`;
      mismatch = true;
    }
    out.push(finding(cat, 'seo.canonical', mismatch ? 'warning' : 'pass',
      mismatch ? 'Canonical URL does not match the loaded page' : 'Canonical URL set and self-referencing',
      mismatch ? 6 : 0, canonicalNote,
      fix('Point the canonical at the exact preferred URL, or redirect this URL to it.', 'med', 15)));
  }

  const viewport = meta('meta[name="viewport"]');
  out.push(finding(cat, 'seo.viewport', viewport ? 'pass' : 'warning',
    viewport ? 'Viewport meta tag present' : 'Missing viewport meta tag', viewport ? 0 : 8,
    viewport ? undefined : 'Phones will render the page at desktop width.',
    fix('Add <meta name="viewport" content="width=device-width, initial-scale=1">.', 'high', 5)));

  // ── Open Graph / Twitter ──────────────────────────────────────────
  const ogTitle = meta('meta[property="og:title"]');
  const ogDesc = meta('meta[property="og:description"]');
  const ogImage = meta('meta[property="og:image"]');
  out.push(finding(cat, 'seo.open-graph',
    ogTitle && ogDesc ? 'pass' : 'warning',
    ogTitle && ogDesc ? 'Open Graph title and description set' : 'Open Graph tags incomplete',
    ogTitle && ogDesc ? 0 : 6,
    `og:title ${ogTitle ? 'set' : 'missing'}, og:description ${ogDesc ? 'set' : 'missing'}.`,
    fix('Add og:title and og:description so shared links show a proper preview.', 'med', 10)));
  out.push(finding(cat, 'seo.og-image', ogImage ? 'pass' : 'warning',
    ogImage ? 'Open Graph image set' : 'No og:image — shared links show no picture',
    ogImage ? 0 : 6, ogImage ? truncate(ogImage, 110) : undefined,
    fix('Add an og:image (1200x630) for link previews.', 'med', 20)));

  const twitterCard = meta('meta[name="twitter:card"]');
  out.push(finding(cat, 'seo.twitter-card', twitterCard ? 'pass' : 'tip',
    twitterCard ? `Twitter/X card set (${twitterCard})` : 'No Twitter/X card tag',
    twitterCard ? 0 : 3, undefined,
    fix('Add <meta name="twitter:card" content="summary_large_image">.', 'low', 5)));

  // ── hreflang / favicon ────────────────────────────────────────────
  const hreflangs = root.querySelectorAll('link[rel="alternate"][hreflang]');
  if (hreflangs.length) {
    out.push(finding(cat, 'seo.hreflang', 'pass',
      `${hreflangs.length} hreflang alternate${hreflangs.length === 1 ? '' : 's'} declared`, 0));
  } else {
    // Only flag when the page itself evidences other languages: a
    // non-English lang/og:locale, or links into language-path sections.
    const langAttr = (root.querySelector('html')?.getAttribute('lang') ?? '').toLowerCase();
    const ogLocale = (meta('meta[property="og:locale"]') ?? '').toLowerCase();
    const langPathLinks = root
      .querySelectorAll('a[href]')
      .filter((a) =>
        /^\/(es|fr|de|pt|it|nl|ja|zh|ko|ar|hi|bn|ru|tr|pl|sv|da|no|fi)(\/|$)/i.test(
          (() => { try { return new URL(a.getAttribute('href') ?? '', ctx.page.finalUrl).pathname; } catch { return ''; } })(),
        ),
      ).length;
    const multiLangEvidence =
      (langAttr && !langAttr.startsWith('en')) ||
      (ogLocale && !ogLocale.startsWith('en')) ||
      langPathLinks > 0;
    if (multiLangEvidence) {
      out.push(finding(cat, 'seo.hreflang', 'tip',
        'No hreflang alternates declared, though the page evidences other languages', 2,
        langPathLinks > 0
          ? `${langPathLinks} link${langPathLinks === 1 ? '' : 's'} into language-path sections, but no hreflang alternates.`
          : `Page language is ${langAttr || ogLocale}, but no hreflang alternates are declared.`,
        fix('Declare each language version with hreflang links, including a self-reference.', 'low', 30)));
    } else {
      out.push(finding(cat, 'seo.hreflang', 'not-checked',
        'hreflang not judged — no evidence of other language versions on this page', 0));
    }
  }

  const favicon = root.querySelector(
    'link[rel="icon"], link[rel="shortcut icon"], link[rel="apple-touch-icon"]',
  );
  out.push(finding(cat, 'seo.favicon', favicon ? 'pass' : 'tip',
    favicon ? 'Favicon declared' : 'No favicon declared', favicon ? 0 : 3, undefined,
    fix('Add a favicon link so tabs and bookmarks show your mark.', 'low', 10)));

  // ── Headings ──────────────────────────────────────────────────────
  const h1s = root.querySelectorAll('h1');
  if (h1s.length === 0) {
    out.push(finding(cat, 'seo.h1', 'warning', 'No H1 heading', 10, undefined,
      fix('Add one H1 that states the page topic.', 'high', 10)));
  } else if (h1s.length > 1) {
    out.push(finding(cat, 'seo.h1', 'warning', `${h1s.length} H1 headings on one page`, 5,
      h1s.slice(0, 3).map((h) => `"${truncate(h.text, 60)}"`).join(', '),
      fix('Keep one H1 for the page topic; demote the rest to H2.', 'med', 15)));
  } else {
    out.push(finding(cat, 'seo.h1', 'pass', 'One H1 heading', 0,
      `"${truncate(h1s[0].text, 90)}"`));
  }

  const headings = root.querySelectorAll('h1, h2, h3, h4, h5, h6');
  let skips = 0;
  let empty = 0;
  let prevLevel = 0;
  for (const h of headings) {
    const level = Number(h.tagName.slice(1));
    if (prevLevel && level > prevLevel + 1) skips++;
    if (!h.text.trim()) empty++;
    prevLevel = level;
  }
  out.push(finding(cat, 'seo.heading-order',
    headings.length === 0 ? 'not-checked' : skips === 0 && empty === 0 ? 'pass' : 'tip',
    headings.length === 0
      ? 'Heading order not judged — the page has no headings'
      : skips === 0 && empty === 0
        ? `Heading order is clean (${headings.length} headings)`
      : `Heading structure has ${skips} level skip${skips === 1 ? '' : 's'} and ${empty} empty heading${empty === 1 ? '' : 's'}`,
    skips === 0 && empty === 0 ? 0 : 4,
    undefined,
    fix('Use headings in order (H2 under H1, H3 under H2) and remove empty headings.', 'low', 20)));

  // ── Images ────────────────────────────────────────────────────────
  const images = root.querySelectorAll('img');
  if (images.length === 0) {
    out.push(finding(cat, 'seo.images-alt', 'not-checked',
      'No images in server-rendered HTML — alt text not judged', 0,
      'Alt-text coverage cannot be judged on this page.'));
  } else {
    const withAlt = images.filter((img) => (img.getAttribute('alt') ?? '').trim().length > 0).length;
    const altPct = Math.round((withAlt / images.length) * 100);
    out.push(finding(cat, 'seo.images-alt',
      altPct >= 90 ? 'pass' : altPct >= 50 ? 'warning' : 'critical',
      `${withAlt} of ${images.length} images have alt text (${altPct}%)`,
      altPct >= 90 ? 0 : altPct >= 50 ? 6 : 12,
      'Counted in server-rendered HTML.',
      fix('Write short alt text for content images; leave decorative images with empty alt.', 'med', 45)));

    const withDims = images.filter(
      (img) => img.getAttribute('width') && img.getAttribute('height'),
    ).length;
    const dimPct = Math.round((withDims / images.length) * 100);
    out.push(finding(cat, 'seo.images-dimensions',
      dimPct >= 80 ? 'pass' : 'tip',
      `${withDims} of ${images.length} images declare width and height (${dimPct}%)`,
      dimPct >= 80 ? 0 : 4,
      'Missing dimensions let the layout jump while images load.',
      fix('Set width and height attributes (or aspect-ratio in CSS) on images.', 'low', 30)));

    const lazy = images.filter(
      (img) => (img.getAttribute('loading') ?? '').toLowerCase() === 'lazy',
    ).length;
    out.push(finding(cat, 'seo.images-lazy',
      images.length < 4 || lazy > 0 ? 'pass' : 'tip',
      images.length < 4
        ? `Few images (${images.length}); lazy-loading not critical here`
        : lazy > 0
          ? `${lazy} of ${images.length} images use lazy-loading`
          : `None of the ${images.length} images use lazy-loading`,
      images.length < 4 || lazy > 0 ? 0 : 4,
      undefined,
      fix('Add loading="lazy" to images below the first screen; keep the hero image eager.', 'low', 15)));
  }

  // ── Content basics ────────────────────────────────────────────────
  // Visible text only: script/style/noscript/template/svg subtrees are
  // code and markup, not words a reader (or crawler) sees.
  const SKIP_TEXT = new Set(['SCRIPT', 'STYLE', 'NOSCRIPT', 'TEMPLATE', 'SVG', 'IFRAME']);
  const collectText = (node: { nodeType: number; text?: string; rawTagName?: string; childNodes?: unknown[] }): string => {
    if (node.nodeType === 3) return node.text ?? '';
    if (node.rawTagName && SKIP_TEXT.has(node.rawTagName.toUpperCase())) return '';
    return (node.childNodes ?? [])
      .map((child) => collectText(child as typeof node))
      .join(' ');
  };
  const bodyEl = root.querySelector('body');
  const bodyText = (bodyEl ? collectText(bodyEl as never) : '')
    .replace(/\s+/g, ' ')
    .trim();
  const words = bodyText ? bodyText.split(' ').filter(Boolean).length : 0;
  out.push(finding(cat, 'seo.word-count',
    words >= 300 ? 'pass' : words >= 100 ? 'tip' : 'warning',
    `About ${words} words of visible text in server-rendered HTML`,
    words >= 300 ? 0 : words >= 100 ? 3 : 8,
    'Text added by JavaScript after load is not counted.',
    fix('Add plain text that answers what the page is for; thin pages are hard to rank.', 'med', 60)));

  const origin = new URL(ctx.page.finalUrl).origin;
  let internal = 0;
  let external = 0;
  for (const a of root.querySelectorAll('a[href]')) {
    const href = a.getAttribute('href')?.trim() ?? '';
    if (!href || href.startsWith('#') || /^(mailto:|tel:|javascript:)/i.test(href)) continue;
    try {
      if (new URL(href, ctx.page.finalUrl).origin === origin) internal++;
      else external++;
    } catch {
      /* ignore unparseable hrefs */
    }
  }
  out.push(finding(cat, 'seo.links',
    internal >= 3 ? 'pass' : 'tip',
    `${internal} internal and ${external} external links`,
    internal >= 3 ? 0 : 4,
    internal >= 3 ? undefined : 'Few internal links make it harder for crawlers to find related pages.',
    fix('Link to related pages on your own site from the body text.', 'low', 20)));

  const lang = root.querySelector('html')?.getAttribute('lang')?.trim() || null;
  out.push(finding(cat, 'seo.lang', lang ? 'pass' : 'warning',
    lang ? `Page language declared (${lang})` : 'No lang attribute on <html>',
    lang ? 0 : 5, undefined,
    fix('Add lang="en" (or the page language) to the <html> tag.', 'low', 5)));

  const charset =
    root.querySelector('meta[charset]')?.getAttribute('charset')?.trim() ||
    (ctx.page.headers['content-type']?.match(/charset=([^;]+)/i)?.[1] ?? null);
  out.push(finding(cat, 'seo.charset', charset ? 'pass' : 'tip',
    charset ? `Character encoding declared (${charset})` : 'No character encoding declared',
    charset ? 0 : 3, undefined,
    fix('Add <meta charset="utf-8"> as the first tag in <head>.', 'low', 5)));

  return out;
}
