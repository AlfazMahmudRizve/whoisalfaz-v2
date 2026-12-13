/**
 * Security — certificate, response headers, mixed content. Caching and
 * compression live under Performance (single scored home each); plain
 * HTTP is scored here (security.ssl) and only mentioned in Crawlability.
 */
import type { AuditContext } from '../fetch-context';
import type { Finding } from '../types';
import { finding, fix } from './shared';

export function securityFindings(ctx: AuditContext): Finding[] {
  const cat = 'security' as const;
  const out: Finding[] = [];
  const final = new URL(ctx.page.finalUrl);
  const headers = ctx.page.headers;

  // ── Certificate ───────────────────────────────────────────────────
  if (final.protocol !== 'https:') {
    out.push(finding(cat, 'security.ssl', 'critical',
      'No HTTPS — traffic is not encrypted', 30, undefined,
      fix('Install a TLS certificate (free via Let’s Encrypt on most hosts) and redirect HTTP to HTTPS.', 'high', 60)));
  } else if (!ctx.tls || ctx.tls.error) {
    // The page itself loaded over HTTPS, so a certificate was accepted;
    // only the expiry details could not be read. Not scored against the site.
    out.push(finding(cat, 'security.ssl', 'not-checked',
      'Certificate expiry was not checked this run', 0,
      'The page loaded over HTTPS, but the certificate details could not be read.'));
  } else if (ctx.tls.daysLeft <= 30) {
    // Note: an already-expired certificate fails the TLS handshake and
    // lands in the not-checked branch above; there is no reachable
    // "expired" state to score here.
    out.push(finding(cat, 'security.ssl', 'warning',
      `TLS certificate expires in ${ctx.tls.daysLeft} day${ctx.tls.daysLeft === 1 ? '' : 's'}`, 15,
      `Expires ${ctx.tls.validTo}, issued by ${ctx.tls.issuer}.`,
      fix('Renew the certificate and confirm automatic renewal is on.', 'high', 20)));
  } else {
    out.push(finding(cat, 'security.ssl', 'pass',
      `TLS certificate valid for ${ctx.tls.daysLeft} more days`, 0,
      `Issued by ${ctx.tls.issuer}, expires ${ctx.tls.validTo}.`));
  }

  // ── Headers ───────────────────────────────────────────────────────
  const csp = headers['content-security-policy'] ?? '';
  const headerChecks: {
    id: string;
    label: string;
    present: boolean;
    deduction: number;
    fixText: string;
    minutes: number;
  }[] = [
    {
      id: 'security.hsts',
      label: 'HSTS (Strict-Transport-Security)',
      present: Boolean(headers['strict-transport-security']),
      deduction: 12,
      fixText: 'Add Strict-Transport-Security with a max-age of at least 15552000 once HTTPS is stable.',
      minutes: 15,
    },
    {
      id: 'security.csp',
      label: 'Content-Security-Policy',
      present: Boolean(csp),
      deduction: 12,
      fixText: 'Add a Content-Security-Policy; start in report-only mode to catch breakage.',
      minutes: 90,
    },
    {
      id: 'security.x-content-type-options',
      label: 'X-Content-Type-Options',
      present: (headers['x-content-type-options'] ?? '').toLowerCase().includes('nosniff'),
      deduction: 8,
      fixText: 'Add X-Content-Type-Options: nosniff.',
      minutes: 10,
    },
    {
      id: 'security.frame-protection',
      label: 'Clickjacking protection (X-Frame-Options or CSP frame-ancestors)',
      present: Boolean(headers['x-frame-options']) || /frame-ancestors/i.test(csp),
      deduction: 8,
      fixText: 'Add X-Frame-Options: SAMEORIGIN or a CSP frame-ancestors rule.',
      minutes: 10,
    },
    {
      id: 'security.referrer-policy',
      label: 'Referrer-Policy',
      present: Boolean(headers['referrer-policy']),
      deduction: 5,
      fixText: 'Add Referrer-Policy: strict-origin-when-cross-origin.',
      minutes: 10,
    },
    {
      id: 'security.permissions-policy',
      label: 'Permissions-Policy',
      present: Boolean(headers['permissions-policy']),
      deduction: 5,
      fixText: 'Add a Permissions-Policy limiting camera, microphone and geolocation.',
      minutes: 15,
    },
  ];
  for (const check of headerChecks) {
    out.push(finding(cat, check.id, check.present ? 'pass' : 'warning',
      check.present ? `${check.label} is set` : `Missing ${check.label}`,
      check.present ? 0 : check.deduction, undefined,
      fix(check.fixText, check.deduction >= 12 ? 'med' : 'low', check.minutes)));
  }

  // ── Mixed content ─────────────────────────────────────────────────
  if (final.protocol === 'https:' && !ctx.page.bodyParseable) {
    out.push(finding(cat, 'security.mixed-content', 'not-checked',
      'Mixed content was not checked — the page body is not HTML', 0));
  } else if (final.protocol === 'https:' && ctx.page.root) {
    const insecure: string[] = [];
    const selectors = 'img[src], script[src], link[href], iframe[src], video[src], audio[src], source[src]';
    for (const el of ctx.page.root.querySelectorAll(selectors)) {
      const ref = el.getAttribute('src') ?? el.getAttribute('href') ?? '';
      if (/^http:\/\//i.test(ref)) insecure.push(ref);
    }
    out.push(finding(cat, 'security.mixed-content',
      insecure.length === 0 ? 'pass' : 'warning',
      insecure.length === 0
        ? 'No mixed content on the page'
        : `${insecure.length} insecure http:// asset${insecure.length === 1 ? '' : 's'} on an HTTPS page`,
      insecure.length === 0 ? 0 : Math.min(15, 5 + insecure.length * 2),
      insecure.length ? insecure.slice(0, 3).join('; ') : undefined,
      fix('Serve every asset over HTTPS or use protocol-relative URLs.', 'med', 30)));
  }

  return out;
}
