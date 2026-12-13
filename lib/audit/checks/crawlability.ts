/**
 * Crawlability — robots.txt, sitemap depth, redirect chain, HTTPS
 * enforcement, page status, DNS. Migrates the old robots/sitemap and
 * DNS checks onto the shared context.
 */
import type { AuditContext } from '../fetch-context';
import { isPathAllowed } from '../robots';
import type { Finding } from '../types';
import { finding, fix, looksLikeHtml, notCheckedEvidence, resourceState } from './shared';

export function crawlabilityFindings(ctx: AuditContext): Finding[] {
  const cat = 'crawlability' as const;
  const out: Finding[] = [];
  const final = new URL(ctx.page.finalUrl);
  const pagePath = final.pathname + final.search;

  // ── Page status ───────────────────────────────────────────────────
  const status = ctx.page.status;
  out.push(finding(cat, 'crawl.page-status',
    status >= 200 && status < 300 ? 'pass' : 'critical',
    status >= 200 && status < 300
      ? `Page loads with HTTP ${status}`
      : `Page returned HTTP ${status || 'no response'}`,
    status >= 200 && status < 300 ? 0 : 25,
    status >= 400
      ? 'Crawlers see an error page here, whatever the body contains.' +
        ([401, 403, 429].includes(status)
          ? ' This status often means the site is blocking automated checks, so other findings may describe the block page, not the real page.'
          : '')
      : undefined,
    fix('Fix the server error or point the URL at a page that returns HTTP 200.', 'high', 30)));

  // ── HTTPS enforcement + redirect chain ────────────────────────────
  const hops = ctx.page.redirects.length;
  const requested = new URL(ctx.requestedUrl);
  if (final.protocol === 'https:') {
    out.push(finding(cat, 'crawl.https', 'pass',
      requested.protocol === 'http:'
        ? 'HTTP redirects to HTTPS'
        : 'Page is served over HTTPS', 0));
  } else {
    // Mention only (deduction 0, no fix): plain HTTP is scored once,
    // under Security (security.ssl), not deducted in two categories.
    out.push(finding(cat, 'crawl.https', 'warning',
      'Page is served over plain HTTP', 0,
      'Scored under Security, not deducted again here. Browsers mark it not secure and search engines prefer the HTTPS version.'));
  }

  out.push(finding(cat, 'crawl.redirect-chain',
    hops <= 1 ? 'pass' : 'warning',
    hops === 0
      ? 'No redirects — URL loads directly'
      : hops === 1
        ? 'One redirect before the page loads'
        : `${hops} redirects before the page loads`,
    hops <= 1 ? 0 : hops === 2 ? 8 : 14,
    hops
      ? ctx.page.redirects.map((r) => `${r.status} ${r.url}`).join(' → ') + ` → ${ctx.page.finalUrl}`
      : undefined,
    fix('Link and advertise the final URL directly so visitors and crawlers skip the chain.', 'med', 20)));

  // ── robots.txt ────────────────────────────────────────────────────
  const robotsState = resourceState(ctx.robots.status);
  const robotsHtml =
    robotsState === 'present' &&
    looksLikeHtml(ctx.robots.body, ctx.robots.headers['content-type']);
  if (robotsState === 'not-checked') {
    out.push(finding(cat, 'crawl.robots-txt', 'not-checked',
      'robots.txt was not checked this run', 0,
      notCheckedEvidence('robots.txt', ctx.robots.status)));
  } else if (robotsState === 'absent' || robotsHtml || !ctx.parsedRobots) {
    out.push(finding(cat, 'crawl.robots-txt', 'warning', 'No readable robots.txt', 12,
      robotsHtml
        ? '/robots.txt returns a web page, not a robots file (often an SPA fallback). Crawlers assume everything is allowed.'
        : `GET /robots.txt returned HTTP ${ctx.robots.status}. Crawlers assume everything is allowed.`,
      fix('Publish a robots.txt that allows public pages and names the sitemap.', 'med', 15)));
  } else {
    out.push(finding(cat, 'crawl.robots-txt', 'pass',
      ctx.robots.body.trim() === ''
        ? 'robots.txt is present but empty'
        : 'robots.txt found and parsed', 0,
      ctx.robots.body.trim() === ''
        ? 'The file exists but has no rules, so crawlers are allowed by default.'
        : `${ctx.parsedRobots!.groups.length} user-agent group${ctx.parsedRobots!.groups.length === 1 ? '' : 's'}.`));
    const allowed = isPathAllowed(ctx.parsedRobots!, '*', pagePath);
    out.push(finding(cat, 'crawl.robots-allows-page',
      allowed ? 'pass' : 'critical',
      allowed
        ? 'robots.txt allows crawlers on this page'
        : 'robots.txt blocks crawlers from this page',
      allowed ? 0 : 25,
      allowed ? undefined : `The "*" rules disallow ${pagePath}.`,
      fix('Remove the Disallow rule covering this path if the page should be crawled.', 'high', 10)));
    const listsSitemap = ctx.parsedRobots!.sitemaps.length > 0;
    out.push(finding(cat, 'crawl.robots-sitemap-ref',
      listsSitemap ? 'pass' : 'tip',
      listsSitemap ? 'Sitemap named in robots.txt' : 'robots.txt does not name a sitemap',
      listsSitemap ? 0 : 4,
      listsSitemap ? ctx.parsedRobots!.sitemaps[0] : undefined,
      fix('Add a Sitemap: line with the full sitemap URL to robots.txt.', 'low', 5)));
  }

  // ── Sitemap ───────────────────────────────────────────────────────
  const sm = ctx.sitemap;
  const sitemapState = resourceState(sm.resource.status);
  if (sitemapState === 'not-checked') {
    out.push(finding(cat, 'crawl.sitemap', 'not-checked',
      'Sitemap was not checked this run', 0,
      notCheckedEvidence(`The sitemap at ${sm.resource.requestedUrl}`, sm.resource.status)));
  } else if (sitemapState === 'absent') {
    out.push(finding(cat, 'crawl.sitemap', 'warning', 'No sitemap found', 14,
      `Checked ${sm.resource.requestedUrl} — HTTP ${sm.resource.status}.`,
      fix('Publish a sitemap.xml listing the public pages and name it in robots.txt.', 'high', 30)));
  } else if (!sm.validXml) {
    out.push(finding(cat, 'crawl.sitemap', 'warning',
      'Sitemap URL does not return a sitemap', 14,
      `${sm.resource.finalUrl} answered HTTP ${sm.resource.status} but the body is not sitemap XML (often an HTML fallback page), so crawlers get no URL list from it.`,
      fix('Serve real sitemap XML at that URL, or point robots.txt at the sitemap that exists.', 'high', 30)));
  } else {
    out.push(finding(cat, 'crawl.sitemap', sm.urlCount > 0 ? 'pass' : 'warning',
      sm.isIndex
        ? `Sitemap index with ${sm.childSitemapCount} child sitemap${sm.childSitemapCount === 1 ? '' : 's'}; first child lists ${sm.urlCount} URLs`
        : `Sitemap lists ${sm.urlCount} URL${sm.urlCount === 1 ? '' : 's'}`,
      sm.urlCount > 0 ? 0 : 10,
      sm.resource.finalUrl,
      fix('Regenerate the sitemap so it lists the live public pages.', 'med', 30)));

    if (sm.newestLastmod) {
      const ageDays = Math.floor((Date.now() - Date.parse(sm.newestLastmod)) / 86_400_000);
      const future = ageDays < 0;
      out.push(finding(cat, 'crawl.sitemap-lastmod',
        !future && ageDays <= 180 ? 'pass' : 'warning',
        future
          ? `Newest sitemap lastmod is ${sm.newestLastmod} — in the future`
          : `Newest sitemap lastmod is ${sm.newestLastmod} (${ageDays} days ago)`,
        !future && ageDays <= 180 ? 0 : 6,
        future
          ? 'A future lastmod is not credible; crawlers may ignore the dates entirely.'
          : ageDays > 180
            ? 'A stale sitemap suggests it is not regenerated when pages change.'
            : undefined,
        fix('Regenerate the sitemap on publish so lastmod dates stay honest.', 'low', 30)));
    } else {
      out.push(finding(cat, 'crawl.sitemap-lastmod', 'tip',
        'Sitemap has no lastmod dates', 3,
        'Without lastmod, crawlers cannot tell what changed.',
        fix('Include accurate lastmod dates in the sitemap.', 'low', 20)));
    }

    const checked = sm.sample.filter((s) => s.status !== null);
    if (!checked.length) {
      out.push(finding(cat, 'crawl.sitemap-sample', 'not-checked',
        'Sampled sitemap URLs were not checked this run', 0,
        sm.sampleSkippedReason ?? 'No sample was taken.'));
    } else {
      const bad = checked.filter((s) => (s.status as number) >= 400);
      out.push(finding(cat, 'crawl.sitemap-sample',
        bad.length === 0 ? 'pass' : 'warning',
        bad.length === 0
          ? `${checked.length} sampled sitemap URLs all respond`
          : `${bad.length} of ${checked.length} sampled sitemap URLs return errors`,
        bad.length === 0 ? 0 : 10,
        bad.length
          ? bad.map((s) => `${s.status} ${s.url}`).join('; ')
          : 'Sampled a spread of sitemap URLs.',
        fix('Remove dead URLs from the sitemap or restore the pages.', 'med', 30)));
    }
  }

  // ── DNS ───────────────────────────────────────────────────────────
  if (!ctx.dns.addresses.length && !ctx.dns.ipv6.length && ctx.dns.notChecked) {
    // Timeout / lookup failure: the check did not run. Not-checked,
    // deduction 0 — never scored as "no addresses".
    out.push(finding(cat, 'crawl.dns', 'not-checked',
      'DNS was not checked this run', 0,
      `${ctx.dns.error ?? 'The DNS lookup could not run.'} Not scored as missing.`));
  } else if (!ctx.dns.addresses.length && !ctx.dns.ipv6.length) {
    out.push(finding(cat, 'crawl.dns', 'warning', 'DNS lookup returned no addresses', 10,
      ctx.dns.error ?? 'No A or AAAA records were returned.',
      fix('Check the domain DNS records with your registrar or host.', 'high', 30)));
  } else if (!ctx.dns.addresses.length && ctx.dns.error) {
    // AAAA answered but the A lookup failed: IPv6-only is not measured.
    out.push(finding(cat, 'crawl.dns', 'not-checked',
      'IPv4 DNS was not checked this run', 0,
      `${ctx.dns.error} Not scored as missing.`));
    out.push(finding(cat, 'crawl.ipv6', 'pass', 'IPv6 (AAAA) record present', 0));
  } else if (!ctx.dns.addresses.length) {
    out.push(finding(cat, 'crawl.dns', 'tip',
      `DNS resolves over IPv6 only (${ctx.dns.ipv6.length} AAAA record${ctx.dns.ipv6.length === 1 ? '' : 's'}, no A record)`,
      3, 'Visitors and crawlers on IPv4-only networks cannot reach the site.',
      fix('Add an A record alongside the AAAA record.', 'med', 20)));
    out.push(finding(cat, 'crawl.ipv6', 'pass', 'IPv6 (AAAA) record present', 0));
  } else {
    out.push(finding(cat, 'crawl.dns', ctx.dns.timeMs <= 300 ? 'pass' : 'tip',
      `DNS resolves in ${ctx.dns.timeMs}ms (${ctx.dns.addresses.length} IPv4 address${ctx.dns.addresses.length === 1 ? '' : 'es'})`,
      ctx.dns.timeMs <= 300 ? 0 : 3,
      ctx.dns.addresses.length > 1 ? 'Multiple addresses usually means a CDN or load balancer.' : undefined,
      fix('Move DNS to a fast provider if lookups stay slow.', 'low', 30)));
    if (!ctx.dns.ipv6.length && ctx.dns.ipv6Error) {
      out.push(finding(cat, 'crawl.ipv6', 'not-checked',
        'IPv6 (AAAA) was not checked this run', 0,
        `${ctx.dns.ipv6Error} Not scored as missing.`));
    } else {
      out.push(finding(cat, 'crawl.ipv6', ctx.dns.ipv6.length ? 'pass' : 'tip',
        ctx.dns.ipv6.length ? 'IPv6 (AAAA) record present' : 'No IPv6 (AAAA) record',
        ctx.dns.ipv6.length ? 0 : 2, undefined,
        fix('Add an AAAA record if your host supports IPv6.', 'low', 20)));
    }
  }

  return out;
}
