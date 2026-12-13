/**
 * lib/audit-email.ts — fix-list email for the audit tool.
 * All sending goes through the single Brevo client (lib/brevo.ts):
 * 8s timeouts, escaped HTML, logged outcomes. Callers send after the
 * response via next/server after().
 */
import { addBrevoContact, escapeHtml, getBrevoConfig, sendBrevoEmail } from './brevo';
import { mentionOnlyFindings, rankedFixes } from './audit/ranked-fixes';
import type { AuditResult } from './audit/types';

const AUDIT_LIST_ID = 9;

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
    return url.protocol === 'https:' || url.protocol === 'http:' ? value : undefined;
  } catch {
    return undefined;
  }
}

function hostOf(url: string): string {
  try {
    return new URL(url).hostname;
  } catch {
    return url;
  }
}

export function buildFixListHtml(result: AuditResult, resultUrl?: string): string {
  const fixes = rankedFixes(result.findings);
  const host = escapeHtml(hostOf(result.finalUrl));
  const score = num(result.score);
  const grade = safeGrade(result.grade);
  const scoreColor = score >= 80 ? '#16a34a' : score >= 50 ? '#d97706' : '#dc2626';
  const safeUrl = safeResultUrl(resultUrl);

  const categoryRows = result.categories
    .map((c) => {
      const value = c.score === null ? 'not measured' : `${num(c.score)}/100`;
      return `<tr><td style="padding:6px 0;color:#334155;">${escapeHtml(c.label)} <span style="color:#94a3b8;">(weight ${num(c.weight)})</span></td><td style="padding:6px 0;text-align:right;font-weight:700;color:#0f172a;">${value}</td></tr>`;
    })
    .join('');

  const fixItems = fixes.length
    ? fixes
        .map((f, i) => {
          const impact = f.fix!.impact === 'high' ? 'High impact' : f.fix!.impact === 'med' ? 'Medium impact' : 'Low impact';
          return `
            <li style="margin-bottom:16px;">
              <p style="margin:0 0 4px;font-weight:700;color:#0f172a;">${i + 1}. ${escapeHtml(f.title)}</p>
              ${f.evidence ? `<p style="margin:0 0 4px;color:#64748b;font-size:13px;">${escapeHtml(f.evidence)}</p>` : ''}
              <p style="margin:0;color:#334155;">${escapeHtml(f.fix!.text)}</p>
              <p style="margin:4px 0 0;color:#94a3b8;font-size:12px;">${impact} · about ${num(f.fix!.effortMinutes)} minutes (estimate)</p>
            </li>`;
        })
        .join('')
    : '<li style="color:#334155;">No fixes flagged in the checks that ran.</li>';

  const totalMinutes = fixes.reduce((s, f) => s + num(f.fix?.effortMinutes), 0);

  // Honest partition: passed + with-fixes + also-noted + not-checked
  // = checkCount (flaggedCount alone is only the with-fix subset).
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
  const alsoNotedItems = alsoNoted
    .map(
      (f) => `
            <li style="margin-bottom:12px;">
              <p style="margin:0 0 4px;font-weight:700;color:#0f172a;">${escapeHtml(f.title)}</p>
              ${f.evidence ? `<p style="margin:0;color:#64748b;font-size:13px;">${escapeHtml(f.evidence)}</p>` : ''}
            </li>`,
    )
    .join('');

  return `
  <div style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;max-width:640px;margin:0 auto;color:#1e293b;line-height:1.6;font-size:15px;padding:24px;">
    <p style="margin:0 0 4px;color:#64748b;font-size:13px;">whoisalfaz.me — site audit fix list</p>
    <h1 style="margin:0 0 8px;font-size:24px;color:#0f172a;">${host}: grade ${grade}, ${score}/100</h1>
    <p style="margin:0 0 16px;color:#334155;">${escapeHtml(result.verdict)}</p>
    <p style="margin:0 0 24px;"><span style="display:inline-block;background:${scoreColor};color:#fff;font-weight:700;padding:6px 14px;border-radius:999px;">${num(result.checkCount)} checks: ${partition}</span></p>

    <h2 style="font-size:17px;color:#0f172a;margin:0 0 8px;">Category scores</h2>
    <table style="width:100%;border-collapse:collapse;margin-bottom:24px;">${categoryRows}</table>

    <h2 style="font-size:17px;color:#0f172a;margin:0 0 4px;">Fix list, in order</h2>
    ${fixes.length ? `<p style="margin:0 0 16px;color:#64748b;font-size:13px;">${fixes.length} fixes, about ${totalMinutes} minutes in total (estimate).</p>` : ''}
    <ol style="padding-left:20px;margin:0 0 24px;">${fixItems}</ol>

    ${alsoNoted.length ? `<h2 style="font-size:17px;color:#0f172a;margin:0 0 4px;">Also noted</h2>
    <p style="margin:0 0 16px;color:#64748b;font-size:13px;">Flagged, but with no separate fix here — each is scored under its home category or counted in a score above, so it is not deducted twice.</p>
    <ul style="padding-left:20px;margin:0 0 24px;">${alsoNotedItems}</ul>` : ''}

    ${safeUrl ? `<p style="margin:0 0 16px;"><a href="${escapeHtml(safeUrl)}" style="display:inline-block;background:#0f766e;color:#ffffff;font-weight:700;font-size:14px;padding:12px 24px;border-radius:8px;text-decoration:none;">Open the full result</a></p>` : ''}
    <p style="margin:0 0 16px;color:#334155;">Questions on any item? Reply to this email and I will walk through it. To check progress after fixing, re-run the audit at <a href="https://whoisalfaz.me/audit/" style="color:#0f766e;">whoisalfaz.me/audit</a>.</p>
    <p style="margin:0;color:#94a3b8;font-size:12px;">${escapeHtml(result.methodology)} Checked ${escapeHtml(String(result.checkedAt).slice(0, 10))}.</p>
    <p style="margin:16px 0 0;color:#334155;">— Alfaz Mahmud Rizve, <a href="https://whoisalfaz.me" style="color:#0f766e;">whoisalfaz.me</a></p>
  </div>`;
}

export async function sendAuditFixListEmail(
  email: string,
  result: AuditResult,
  opts: { name?: string; resultUrl?: string } = {},
): Promise<boolean> {
  const ok = await sendBrevoEmail({
    to: [{ email, ...(opts.name ? { name: opts.name } : {}) }],
    replyTo: { email: REPLY_TO_EMAIL, name: 'Alfaz Mahmud Rizve' },
    subject: `Your site audit fix list: ${hostOf(result.finalUrl)} — grade ${safeGrade(result.grade)} (${num(result.score)}/100)`,
    htmlContent: buildFixListHtml(result, opts.resultUrl),
  });
  console.log(`[Audit Email] Fix list to ${email}: ${ok ? 'sent' : 'FAILED'}`);
  return ok;
}

export async function notifyAdminAudit(
  email: string,
  result: AuditResult,
  opts: { name?: string } = {},
): Promise<boolean> {
  const { adminEmail } = getBrevoConfig();
  if (!adminEmail) {
    console.warn('[Audit Email] BREVO_ADMIN_EMAIL not set — admin notification skipped.');
    return false;
  }
  const safeEmail = escapeHtml(email);
  const safeName = escapeHtml(opts.name || 'Audit user');
  const safeUrl = escapeHtml(result.finalUrl);
  const categorySummary = result.categories
    .map((c) => `${escapeHtml(c.label)}: ${c.score === null ? 'not measured' : `${num(c.score)}/100`}`)
    .join('<br>');
  const ok = await sendBrevoEmail({
    senderName: 'Audit System',
    to: [{ email: adminEmail }],
    replyTo: { email, ...(opts.name ? { name: opts.name } : {}) },
    subject: `New audit lead: ${hostOf(result.finalUrl)} — grade ${safeGrade(result.grade)} (${num(result.score)}/100)`,
    htmlContent: `
      <div style="font-family:monospace;padding:20px;">
        <h2>New audit fix-list request</h2>
        <p>Name: ${safeName}<br>
        Email: <a href="mailto:${safeEmail}">${safeEmail}</a><br>
        URL: <a href="${safeUrl}">${safeUrl}</a><br>
        Grade: ${safeGrade(result.grade)} (${num(result.score)}/100) · ${num(result.flaggedCount)} with fixes of ${num(result.checkCount)} checks</p>
        <p>${categorySummary}</p>
        <p>${escapeHtml(result.verdict)}</p>
      </div>`,
  });
  console.log(`[Audit Email] Admin notification: ${ok ? 'sent' : 'FAILED'}`);
  return ok;
}

export async function addAuditContactToBrevoList(
  email: string,
  result: AuditResult,
  opts: { name?: string } = {},
): Promise<boolean> {
  const ok = await addBrevoContact({
    email,
    name: opts.name,
    listId: AUDIT_LIST_ID,
    attributes: { WEBSITE: result.finalUrl, SIGNUP_SOURCE: 'audit-tool' },
  });
  console.log(`[Audit Email] Brevo list add for ${email}: ${ok ? 'ok' : 'FAILED'}`);
  return ok;
}

/** Send fix list + list add + admin note together; logs each outcome. */
export async function deliverAuditEmail(
  email: string,
  result: AuditResult,
  opts: { name?: string; resultUrl?: string } = {},
): Promise<{ emailSent: boolean; contactAdded: boolean; adminNotified: boolean }> {
  const [emailSent, contactAdded, adminNotified] = await Promise.all([
    sendAuditFixListEmail(email, result, opts),
    addAuditContactToBrevoList(email, result, opts),
    notifyAdminAudit(email, result, opts),
  ]);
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
  return addBrevoContact({
    email,
    name,
    listId: AUDIT_LIST_ID,
    attributes: { WEBSITE: url, SIGNUP_SOURCE: 'audit-tool' },
  });
}
