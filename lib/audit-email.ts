/**
 * lib/audit-email.ts — fix-list email for the audit tool.
 * All sending goes through the single Brevo client (lib/brevo.ts):
 * 8s timeouts, escaped HTML, logged outcomes. Callers send after the
 * response via next/server after().
 */
import {
  addBrevoContact,
  escapeHtml,
  getBrevoConfig,
  getBrevoSuppressionStatus,
  sendBrevoEmail,
  sendBrevoTemplateEmail,
} from './brevo';
import { SHARE_TTL_DAYS } from './audit-share';
import { mentionOnlyFindings, rankedFixes } from './audit/ranked-fixes';
import type { AuditResult, Finding } from './audit/types';

const AUDIT_LIST_ID = 9;

/**
 * Brevo transactional template "Audit report (whoisalfaz.me)" (created
 * 14 Dec 2026). Sending through the template — not raw htmlContent —
 * is what makes its {{ unsubscribe }} footer a real per-recipient
 * link and gets suppression honoured, which is what backs the
 * on-screen "Unsubscribe anytime" promise.
 */
const AUDIT_TEMPLATE_ID = (() => {
  const fromEnv = parseInt(process.env.BREVO_AUDIT_TEMPLATE_ID || '', 10);
  return Number.isNaN(fromEnv) || fromEnv <= 0 ? 16 : fromEnv;
})();

/**
 * Public contact address published on /contact and in the site schema.
 * Fix-list mail is sent from the Brevo sender, so replies are routed
 * here — the copy promises "reply to this email", and this is the
 * monitored inbox that makes that true.
 */
const REPLY_TO_EMAIL = 'contact@whoisalfaz.me';

/**
 * Numeric fields are coerced before interpolation. Stored results are
 * deep-validated on read, but this builder must never trust a
 * number-typed field to actually be a number (injection via payload).
 */
function num(value: unknown, fallback = 0): number {
  return typeof value === 'number' && Number.isFinite(value) ? Math.round(value) : fallback;
}

function safeGrade(value: unknown): string {
  return typeof value === 'string' && /^[A-F]$/.test(value) ? value : '-';
}

function safeResultUrl(value?: string): string | undefined {
  if (!value) return undefined;
  try {
    const url = new URL(value);
    return url.protocol === 'https:' || url.protocol === 'http:' ? url.href : undefined;
  } catch {
    return undefined;
  }
}

/**
 * Parsed final URL, or null. The audited URL is only ever interpolated
 * through this (hostname / origin), never raw — a stored payload with a
 * malformed finalUrl must not reach the HTML or the subject line.
 */
function safeFinalUrl(value: unknown): URL | null {
  if (typeof value !== 'string') return null;
  try {
    const url = new URL(value);
    return url.protocol === 'https:' || url.protocol === 'http:' ? url : null;
  } catch {
    return null;
  }
}

interface CopyPasteBlock {
  label: string;
  intro: string;
  code: string;
}

/**
 * Ready-to-paste starter blocks for the three AI Readiness fixes where
 * the reader would otherwise have to write the file from scratch.
 * Built from the audited origin/host where known; anything we cannot
 * know is a bracketed placeholder the copy tells them to replace.
 * The code is escaped at render time like every other interpolation.
 */
function copyPasteBlock(finding: Finding, origin: string | null): CopyPasteBlock | null {
  const siteRoot = origin ?? 'https://[your-domain]';
  switch (finding.id) {
    case 'ai.crawler-access':
      return {
        label: 'Copy-paste: robots.txt rules',
        intro:
          'Add these rules to your existing robots.txt — do not replace the whole file. ' +
          'Important: once a crawler has its own named group below, it ignores your ' +
          'User-agent: * group, so anything private in that group stops applying to these ' +
          'three crawlers. Only remove a blanket Disallow: / for these three; keep any ' +
          'path-specific Disallow rules, and copy the Disallow lines for private or admin ' +
          'paths from your * group into each named group below (replace the commented ' +
          'example line in each group with your own paths). Training crawlers ' +
          '(GPTBot, ClaudeBot, Google-Extended) are deliberately not included: allowing or blocking ' +
          'them is a separate content-use choice and is not scored here.',
        code: [
          '# Allow AI search crawlers to read this site',
          'User-agent: OAI-SearchBot',
          'Allow: /',
          '# Disallow: /admin/  (copy your private paths here)',
          '',
          'User-agent: ChatGPT-User',
          'Allow: /',
          '# Disallow: /admin/  (copy your private paths here)',
          '',
          'User-agent: PerplexityBot',
          'Allow: /',
          '# Disallow: /admin/  (copy your private paths here)',
        ].join('\n'),
      };
    case 'ai.llms-txt':
      return {
        label: 'Copy-paste: starter llms.txt',
        intro:
          `Save this as a plain-text file at ${siteRoot}/llms.txt. Replace every bracketed ` +
          'placeholder first, and delete any line that does not apply to your site. llms.txt ' +
          'is a proposed convention that is meant to give machines a short map of your key ' +
          'pages; publishing it does not guarantee that AI answers will mention or cite ' +
          'your site.',
        code: [
          '# [Your business or site name]',
          '',
          '> [One sentence on what the business does and who it serves.]',
          '',
          '## Key pages',
          '',
          `- [Homepage](${siteRoot}/): [what visitors find here]`,
          `- [Services or products](${siteRoot}/[services-page]/): [what you offer]`,
          `- [About](${siteRoot}/[about-page]/): [who is behind the business]`,
          `- [Contact](${siteRoot}/[contact-page]/): [how to get in touch]`,
        ].join('\n'),
      };
    case 'ai.json-ld':
      return {
        label: 'Copy-paste: JSON-LD starter',
        intro:
          'Paste this into the page <head>, replace every bracketed placeholder, and remove any ' +
          'sameAs line for a profile you do not have — do not leave placeholders live. Change ' +
          '"Organization" to "Person" or "LocalBusiness" if that describes you better. If the page ' +
          'already has a valid JSON-LD identity block, add any missing fields (such as sameAs) to ' +
          'that block instead of adding a second one. If the existing block failed to parse, fix ' +
          'or replace that block instead of adding a second identity block.',
        code: [
          '<script type="application/ld+json">',
          '{',
          '  "@context": "https://schema.org",',
          '  "@type": "Organization",',
          '  "name": "[Your business or site name]",',
          `  "url": "${siteRoot}",`,
          '  "sameAs": [',
          '    "[https://www.linkedin.com/company/your-profile]",',
          '    "[https://x.com/your-handle]"',
          '  ]',
          '}',
          '</script>',
        ].join('\n'),
      };
    default:
      return null;
  }
}

/**
 * Structured template params for Brevo template 16. Brevo escapes
 * param values in template HTML (dashboard preview 14 Dec 2026 showed
 * report_html tags escaped), so no HTML is passed through params:
 * every value here is plain text and the template
 * (docs/brevo-audit-report-template.html) holds all markup, looping
 * categories / steps / also_noted. Optional sections use 0-or-1 item
 * arrays (step.blocks, result_link) instead of conditionals, and
 * copy that varies (zero fixes, missing result link) is selected
 * here so the template stays branch-free.
 */
export function buildAuditEmailParams(result: AuditResult, resultUrl?: string) {
  const fixes = rankedFixes(result.findings);
  const finalUrl = safeFinalUrl(result.finalUrl);
  const host = finalUrl?.hostname ?? 'your site';
  const origin = finalUrl?.origin ?? null;
  const score = num(result.score);
  const grade = safeGrade(result.grade);
  const safeUrl = safeResultUrl(resultUrl);
  if (!safeUrl) {
    console.warn(
      '[Audit Email] buildAuditEmailParams called without a usable resultUrl — result link block omitted from the fix-list email.',
    );
  }
  const categoryLabel = (finding: Finding): string =>
    result.categories.find((c) => c.id === finding.category)?.label ?? finding.category;
  const alsoNoted = mentionOnlyFindings(result.findings);
  const passedCount = result.findings.filter((f) => f.severity === 'pass').length;
  const notCheckedCount = result.findings.filter(
    (f) => f.severity === 'not-checked',
  ).length;
  const partition = [
    `${passedCount} passed`,
    `${fixes.length} with fixes`,
    ...(alsoNoted.length > 0 ? [`${alsoNoted.length} also noted`] : []),
    ...(notCheckedCount > 0 ? [`${notCheckedCount} not checked`] : []),
  ].join(' · ');
  const totalMinutes = fixes.reduce((sum, f) => sum + num(f.fix?.effortMinutes), 0);
  const closingStep = fixes.length + 1;
  // Retention + $99 diagnostic (Variant B soft mention) ride the
  // existing closing param so no Brevo template edit is needed for
  // them. Approved terms only: no booking/payment CTA, provider,
  // unapproved-terms claims until those terms are signed off.
  const retentionLine = safeUrl
    ? ` Keep this email${fixes.length ? ': the full step list above stays here' : ''}. The result link expires ${SHARE_TTL_DAYS} days after the run; after that, re-run the audit for a current score.`
    : '';
  const diagnosticLine =
    (grade === 'A' || !fixes.length
      ? ' No diagnostic is needed on this result; if a later change raises questions, Alfaz offers'
      : ' If you want a second pair of eyes before you start, Alfaz offers') +
    ' a 45-minute diagnostic call for $99, credited in full toward the $1,500 n8n Revenue System or toward audit fixes quoted in writing before work starts, if you start within 60 days of the call. Reply to this email if that would help.';

  return {
    headline: `Grade ${grade} (${score}/100) for ${host}`,
    host,
    grade,
    score: String(score),
    score_color: score >= 80 ? '#16a34a' : score >= 50 ? '#d97706' : '#dc2626',
    verdict: result.verdict,
    check_count: String(num(result.checkCount)),
    partition,
    result_link: safeUrl ? [{ url: safeUrl }] : [],
    categories: result.categories.map((c) => ({
      label: c.label,
      weight_label:
        c.score === null
          ? `(${num(c.weight)}% published weight — not measured this run, excluded from the score)`
          : `(${num(c.weight)}% published weight)`,
      descriptor: c.descriptor ?? '',
      value: c.score === null ? 'not measured' : `${num(c.score)}/100`,
    })),
    fix_heading: fixes.length ? 'Your step-by-step fix plan' : 'Fixes flagged',
    fix_intro: fixes.length
      ? `Work from Step 1 down — the steps are ordered by score impact, shortest effort first within each impact level. ${fixes.length} step${fixes.length === 1 ? '' : 's'}, about ${totalMinutes} minutes in total (estimate).`
      : 'No fixes flagged in the checks that ran, so there are no steps to work through.',
    steps: fixes.map((f, i) => {
      const block = copyPasteBlock(f, origin);
      return {
        title: `Step ${i + 1}: ${f.title}`,
        meta: `${categoryLabel(f)} · ${
          f.fix!.impact === 'high'
            ? 'High score impact'
            : f.fix!.impact === 'med'
              ? 'Medium score impact'
              : 'Low score impact'
        } · about ${num(f.fix!.effortMinutes)} minutes (estimate)`,
        why: f.evidence ?? `Flagged in the ${categoryLabel(f)} checks.`,
        what: f.fix!.text,
        blocks: block ? [block] : [],
      };
    }),
    also_noted_heading: alsoNoted.length ? 'Also noted' : '',
    also_noted_intro: alsoNoted.length
      ? 'Flagged, but with no separate fix here — each is scored under its home category or counted in a score above, so it is not deducted twice.'
      : '',
    also_noted: alsoNoted.map((f) => ({
      title: f.title,
      evidence: f.evidence ?? '',
    })),
    closing_title: fixes.length
      ? `Step ${closingStep}: re-run the audit, then decide`
      : 'Re-run the audit, then decide',
    closing_before_link: fixes.length
      ? 'Once the steps above are done, '
      : 'After your next site change, ',
    closing_after_link: fixes.length
      ? ' and check that the flagged steps have cleared. The new grade is a summary of the whole run, not proof on its own that each fix landed — look at the individual checks.'
      : ' and compare the new grade and checks with this run.',
    closing_reply: fixes.length
      ? 'That is the full fix list from this run — nothing held back. If you would rather have it done in code and checked again afterwards, that is the service Alfaz offers: technical SEO and AI readiness fixes, worked through step by step. Reply to this email, or see '
      : 'No fixes flagged in the checks that ran. If you want a second look after your next change, or help with technical SEO and AI readiness work, reply to this email, or see ',
    closing_reply_after_link:
      (fixes.length
        ? ' for what that covers. No pressure either way — the steps above are yours to use.'
        : ' for what Alfaz offers.') +
      retentionLine +
      diagnosticLine,
    methodology: result.methodology,
    checked_date: String(result.checkedAt).slice(0, 10),
  };
}

export async function sendAuditFixListEmail(
  email: string,
  result: AuditResult,
  opts: { name?: string; resultUrl?: string } = {},
): Promise<boolean> {
  const fixCount = rankedFixes(result.findings).length;
  const host = safeFinalUrl(result.finalUrl)?.hostname ?? 'your site';
  const gradeLine = `Grade ${safeGrade(result.grade)} (${num(result.score)}/100) for ${host}`;
  // Template send (not raw htmlContent) so {{ unsubscribe }} in the
  // template footer substitutes a real per-recipient link. The API
  // subject overrides the template default, keeping the grade subject.
  // Params are structured plain text only — Brevo escapes param HTML
  // (preview-verified 14 Dec 2026); markup lives in the template.
  const ok = await sendBrevoTemplateEmail({
    to: [{ email, ...(opts.name ? { name: opts.name } : {}) }],
    replyTo: { email: REPLY_TO_EMAIL, name: 'Alfaz Mahmud Rizve' },
    templateId: AUDIT_TEMPLATE_ID,
    subject: `${gradeLine} — ${fixCount ? 'your step-by-step fix plan' : 'your audit result'}`,
    tags: ['audit-report'],
    params: buildAuditEmailParams(result, opts.resultUrl),
  });
  console.log(`[Audit Email] Fix list to ${email}: ${ok ? 'sent' : 'FAILED'}`);
  return ok;
}

export async function notifyAdminAudit(
  email: string,
  result: AuditResult,
  opts: { name?: string; emailSent?: boolean } = {},
): Promise<boolean> {
  const { adminEmail } = getBrevoConfig();
  if (!adminEmail) {
    console.warn('[Audit Email] BREVO_ADMIN_EMAIL not set — admin notification skipped.');
    return false;
  }
  const safeEmail = escapeHtml(email);
  const safeName = escapeHtml(opts.name || 'Audit user');
  const parsedFinalUrl = safeFinalUrl(result.finalUrl);
  const safeUrl = parsedFinalUrl ? escapeHtml(parsedFinalUrl.href) : null;
  const categorySummary = result.categories
    .map((c) => `${escapeHtml(c.label)}: ${c.score === null ? 'not measured' : `${num(c.score)}/100`}`)
    .join('<br>');
  const ok = await sendBrevoEmail({
    senderName: 'Audit System',
    to: [{ email: adminEmail }],
    replyTo: { email, ...(opts.name ? { name: opts.name } : {}) },
    subject: `New audit lead: ${parsedFinalUrl?.hostname ?? 'your site'} — grade ${safeGrade(result.grade)} (${num(result.score)}/100)`,
    htmlContent: `
      <div style="font-family:monospace;padding:20px;">
        <h2>New audit fix-list request</h2>
        <p>Name: ${safeName}<br>
        Email: <a href="mailto:${safeEmail}">${safeEmail}</a><br>
        URL: ${safeUrl ? `<a href="${safeUrl}">${safeUrl}</a>` : 'not available (stored URL could not be parsed)'}<br>
        Grade: ${safeGrade(result.grade)} (${num(result.score)}/100) · ${num(result.flaggedCount)} with fixes of ${num(result.checkCount)} checks</p>
        <p>${categorySummary}</p>
        <p>${escapeHtml(result.verdict)}</p>
        <p>Fix-list email: ${opts.emailSent === undefined ? 'unknown' : opts.emailSent ? 'sent' : 'FAILED — check Brevo template 16 is active'}</p>
      </div>`,
  });
  console.log(`[Audit Email] Admin notification: ${ok ? 'sent' : 'FAILED'}`);
  return ok;
}

/**
 * List add with the never-re-subscribe guard: suppression is checked
 * first, and anything but 'clear' (blacklisted, or the check itself
 * failed) skips the add — a missed list add is recoverable, undoing
 * an unsubscribe is not.
 */
async function addToAuditListGuarded(
  email: string,
  name: string | undefined,
  website: string,
): Promise<boolean> {
  const suppression = await getBrevoSuppressionStatus(email);
  if (suppression !== 'clear') {
    console.log(
      `[Audit Email] Brevo list add for ${email}: skipped (suppression=${suppression})`,
    );
    return false;
  }
  const ok = await addBrevoContact({
    email,
    name,
    listId: AUDIT_LIST_ID,
    attributes: { WEBSITE: website, SIGNUP_SOURCE: 'audit-tool' },
  });
  console.log(`[Audit Email] Brevo list add for ${email}: ${ok ? 'ok' : 'FAILED'}`);
  return ok;
}

export async function addAuditContactToBrevoList(
  email: string,
  result: AuditResult,
  opts: { name?: string } = {},
): Promise<boolean> {
  return addToAuditListGuarded(email, opts.name, result.finalUrl);
}

/**
 * Send fix list + list add + admin note together; logs each outcome.
 *
 * Explicit decision on unsubscribed repeat requesters: the report
 * send is still attempted — they have just explicitly requested this
 * one email, which is fresh consent for that send — but they are NOT
 * re-added to the list (see addAuditContactToBrevoList). Brevo's own
 * suppression may still block delivery to a blocklisted address; that
 * outcome is logged, not worked around.
 */
export async function deliverAuditEmail(
  email: string,
  result: AuditResult,
  opts: { name?: string; resultUrl?: string } = {},
): Promise<{ emailSent: boolean; contactAdded: boolean; adminNotified: boolean }> {
  // Sequence list-add before the send: a fast unsubscribe click must
  // never race the suppression check and get re-added afterwards.
  const contactAdded = await addAuditContactToBrevoList(email, result, opts);
  const emailSent = await sendAuditFixListEmail(email, result, opts);
  const adminNotified = await notifyAdminAudit(email, result, {
    ...opts,
    emailSent,
  });
  console.log(
    `[Audit Email] Delivery for ${email}: email=${emailSent} contact=${contactAdded} admin=${adminNotified}`,
  );
  return { emailSent, contactAdded, adminNotified };
}

// ─── Legacy signatures (old callers) ───────────────────────────────────────
export async function sendAuditReport(
  email: string,
  name: string,
  results: AuditResult,
): Promise<boolean> {
  return sendAuditFixListEmail(email, results, { name });
}

export async function notifyAdmin(
  name: string,
  email: string,
  _url: string,
  results: AuditResult,
): Promise<boolean> {
  return notifyAdminAudit(email, results, { name });
}

export async function addToBrevoList(
  email: string,
  name: string,
  url: string,
): Promise<boolean> {
  return addToAuditListGuarded(email, name, url);
}
