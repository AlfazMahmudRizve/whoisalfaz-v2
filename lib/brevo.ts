/**
 * lib/brevo.ts — the single Brevo client.
 * Merges the old lib/brevo-email.ts and the plumbing that lib/audit-email.ts
 * used to re-implement. Every call has an 8s timeout, every interpolated
 * string is escaped, every outcome is logged.
 */
import { escapeHtml } from './utils';

export { escapeHtml };

const BREVO_TIMEOUT_MS = 8000;

export function getBrevoConfig() {
  return {
    apiKey: process.env.BREVO_API_KEY,
    senderEmail: process.env.BREVO_SENDER_EMAIL || 'noreply@whoisalfaz.me',
    adminEmail: process.env.BREVO_ADMIN_EMAIL,
  };
}

/** Strip CR/LF so user input cannot inject extra headers via the subject. */
export function safeSubject(text: string): string {
  return text.replace(/[\r\n]+/g, ' ').slice(0, 200);
}

export async function brevoFetch(endpoint: string, body: object): Promise<boolean> {
  const { apiKey } = getBrevoConfig();
  if (!apiKey) {
    console.error(`[Brevo] API key not configured for ${endpoint} — not sent.`);
    return false;
  }
  try {
    const res = await fetch(`https://api.brevo.com/v3${endpoint}`, {
      method: 'POST',
      headers: { 'api-key': apiKey, 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(BREVO_TIMEOUT_MS),
    });
    if (!res.ok) {
      console.error(`[Brevo] ${endpoint} error (${res.status}):`, (await res.text()).slice(0, 300));
      return false;
    }
    console.log(`[Brevo] ${endpoint} ok (${res.status}).`);
    return true;
  } catch (error) {
    console.error(
      `[Brevo] ${endpoint} failed:`,
      error instanceof Error ? error.message : String(error),
    );
    return false;
  }
}

/**
 * GET helper for read-only Brevo lookups. Returns the HTTP status and
 * parsed JSON body (null when unparsable / unreachable / no API key),
 * so callers can tell "not found" (404) apart from "check failed".
 */
export async function brevoGetJson(
  endpoint: string,
): Promise<{ status: number; data: unknown }> {
  const { apiKey } = getBrevoConfig();
  if (!apiKey) {
    console.error(`[Brevo] API key not configured for GET ${endpoint} — check skipped.`);
    return { status: 0, data: null };
  }
  try {
    const res = await fetch(`https://api.brevo.com/v3${endpoint}`, {
      method: 'GET',
      headers: { 'api-key': apiKey, accept: 'application/json' },
      signal: AbortSignal.timeout(BREVO_TIMEOUT_MS),
    });
    const data: unknown = await res.json().catch(() => null);
    return { status: res.status, data };
  } catch (error) {
    console.error(
      `[Brevo] GET ${endpoint} failed:`,
      error instanceof Error ? error.message : String(error),
    );
    return { status: 0, data: null };
  }
}

export type BrevoSuppressionStatus = 'blacklisted' | 'clear' | 'unknown';

/**
 * Has this address unsubscribed / been blocklisted? Checks both
 * suppression surfaces Brevo keeps: the contact record
 * (emailBlacklisted) and the transactional blocked/unsubscribed list
 * (where an unsubscribe click on a transactional email lands).
 * A 404 contact with no blocked-list entry is a new address: 'clear'.
 * Any failed check is 'unknown' — callers must not treat it as clear.
 */
export async function getBrevoSuppressionStatus(
  email: string,
): Promise<BrevoSuppressionStatus> {
  const normalized = email.trim().toLowerCase();
  const contact = await brevoGetJson(`/contacts/${encodeURIComponent(normalized)}`);
  if (contact.status === 200) {
    if (!contact.data || typeof contact.data !== 'object') return 'unknown';
    if ((contact.data as { emailBlacklisted?: unknown }).emailBlacklisted === true) {
      return 'blacklisted';
    }
  } else if (contact.status !== 404) {
    return 'unknown';
  }
  // Paginate the blocked list: returning 'clear' after only the first
  // page would re-subscribe anyone unsubscribed beyond it. Brevo caps
  // this endpoint at 100 per page; the response count says when to
  // stop. Page cap and time budget fail closed ('unknown').
  const PAGE_SIZE = 100;
  const MAX_PAGES = 50;
  const deadline = Date.now() + 10_000;
  for (let page = 0; page < MAX_PAGES; page++) {
    if (Date.now() > deadline) return 'unknown';
    const blocked = await brevoGetJson(
      `/smtp/blockedContacts?limit=${PAGE_SIZE}&offset=${page * PAGE_SIZE}`,
    );
    if (blocked.status !== 200 || !blocked.data || typeof blocked.data !== 'object') {
      return 'unknown';
    }
    const { contacts, count } = blocked.data as { contacts?: unknown; count?: unknown };
    if (!Array.isArray(contacts)) return 'unknown';
    const hit = contacts.some(
      (c) =>
        c &&
        typeof c === 'object' &&
        typeof (c as { email?: unknown }).email === 'string' &&
        (c as { email: string }).email.trim().toLowerCase() === normalized,
    );
    if (hit) return 'blacklisted';
    const seen = page * PAGE_SIZE + contacts.length;
    if (contacts.length < PAGE_SIZE) return 'clear';
    if (typeof count === 'number' && seen >= count) return 'clear';
  }
  return 'unknown';
}

export interface BrevoEmailInput {
  to: { email: string; name?: string }[];
  subject: string;
  htmlContent: string;
  senderName?: string;
  replyTo?: { email: string; name?: string };
}

export async function sendBrevoEmail(input: BrevoEmailInput): Promise<boolean> {
  const { senderEmail } = getBrevoConfig();
  return brevoFetch('/smtp/email', {
    sender: { name: input.senderName || 'Alfaz Mahmud — whoisalfaz.me', email: senderEmail },
    to: input.to,
    ...(input.replyTo ? { replyTo: input.replyTo } : {}),
    subject: safeSubject(input.subject),
    htmlContent: input.htmlContent,
  });
}

export interface BrevoTemplateEmailInput {
  to: { email: string; name?: string }[];
  templateId: number;
  /** Structured plain-text values; Brevo escapes param HTML. */
  params: Record<string, unknown>;
  /** Overrides the template's default subject when provided. */
  subject?: string;
  senderName?: string;
  replyTo?: { email: string; name?: string };
  tags?: string[];
}

/**
 * Send via a Brevo transactional template. Template sends are what
 * make {{ unsubscribe }} substitute a real per-recipient link and
 * suppression get honoured — raw htmlContent sends get neither.
 */
export async function sendBrevoTemplateEmail(
  input: BrevoTemplateEmailInput,
): Promise<boolean> {
  const { senderEmail } = getBrevoConfig();
  return brevoFetch('/smtp/email', {
    sender: { name: input.senderName || 'Alfaz Mahmud — whoisalfaz.me', email: senderEmail },
    to: input.to,
    ...(input.replyTo ? { replyTo: input.replyTo } : {}),
    templateId: input.templateId,
    params: input.params,
    ...(input.subject ? { subject: safeSubject(input.subject) } : {}),
    ...(input.tags?.length ? { tags: input.tags } : {}),
  });
}

export async function addBrevoContact(data: {
  email: string;
  name?: string;
  listId: number;
  attributes?: Record<string, string>;
}): Promise<boolean> {
  const attributes: Record<string, string> = { ...(data.attributes ?? {}) };
  if (data.name) {
    attributes.FIRSTNAME = data.name.split(' ')[0];
    attributes.LASTNAME = data.name.split(' ').slice(1).join(' ') || '';
  }
  return brevoFetch('/contacts', {
    email: data.email,
    attributes,
    listIds: [data.listId],
    updateEnabled: true,
  });
}

// ─── Contact form ────────────────────────────────────────────────────────────
export async function sendContactNotification(data: {
  name: string;
  email: string;
  message: string;
  service: string;
}): Promise<boolean> {
  const { adminEmail } = getBrevoConfig();
  if (!adminEmail) {
    console.error('[Brevo] BREVO_ADMIN_EMAIL not configured — contact notification not sent.');
    return false;
  }
  const safeName = escapeHtml(data.name);
  const safeEmail = escapeHtml(data.email);
  const safeService = escapeHtml(data.service);
  const safeMessage = escapeHtml(data.message);
  return sendBrevoEmail({
    senderName: 'whoisalfaz.me',
    to: [{ email: adminEmail }],
    replyTo: { email: data.email, name: data.name },
    subject: `New Contact: ${data.service} — ${data.name}`,
    htmlContent: `
            <h2>New Contact Form Submission</h2>
            <table style="border-collapse:collapse;width:100%;max-width:600px;">
                <tr><td style="padding:8px;border:1px solid #ddd;font-weight:bold;">Name</td><td style="padding:8px;border:1px solid #ddd;">${safeName}</td></tr>
                <tr><td style="padding:8px;border:1px solid #ddd;font-weight:bold;">Email</td><td style="padding:8px;border:1px solid #ddd;"><a href="mailto:${safeEmail}">${safeEmail}</a></td></tr>
                <tr><td style="padding:8px;border:1px solid #ddd;font-weight:bold;">Service</td><td style="padding:8px;border:1px solid #ddd;">${safeService}</td></tr>
                <tr><td style="padding:8px;border:1px solid #ddd;font-weight:bold;">Message</td><td style="padding:8px;border:1px solid #ddd;">${safeMessage}</td></tr>
            </table>
            <p style="margin-top:16px;color:#666;font-size:12px;">Sent from whoisalfaz.me contact form</p>
        `,
  });
}

export async function sendContactAutoResponder(data: {
  name: string;
  email: string;
  service: string;
}): Promise<boolean> {
  const firstName = escapeHtml(data.name.split(' ')[0]);
  const safeService = escapeHtml(data.service);
  return sendBrevoEmail({
    to: [{ email: data.email, name: data.name }],
    subject: 'Received: Your inquiry to whoisalfaz.me',
    htmlContent: `
            <div style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;max-width:600px;margin:0 auto;color:#333;line-height:1.6;font-size:15px;padding:20px;">
                <p>Hi ${firstName},</p>
                <p>I received your inquiry regarding <strong>${safeService}</strong>.</p>
                <p>I typically review new project requests and reply within 24 hours. If your request is urgent, you can book a discovery session directly on my calendar here:</p>
                <p><a href="https://whoisalfaz.me/contact/" style="display:inline-block;background-color:#0f172a;color:#ffffff;padding:12px 24px;text-decoration:none;border-radius:6px;font-weight:600;font-size:14px;">Book a Strategy Call</a></p>
                <br>
                <p>Best,<br><strong>Alfaz Mahmud Rizve</strong><br><a href="https://whoisalfaz.me" style="color:#2563eb;">whoisalfaz.me</a></p>
            </div>
        `,
  });
}

// ─── Lists / newsletter ──────────────────────────────────────────────────────
export async function addContactToBrevoList(data: {
  email: string;
  name?: string;
  service?: string;
  source?: string;
  listId?: number;
}): Promise<boolean> {
  const listId = data.listId || parseInt(process.env.BREVO_CONTACT_LIST_ID || '10', 10);
  if (Number.isNaN(listId)) return false;
  const attributes: Record<string, string> = {};
  if (data.service) attributes.SERVICE_INTEREST = data.service;
  if (data.source) attributes.SIGNUP_SOURCE = data.source;
  return addBrevoContact({ email: data.email, name: data.name, listId, attributes });
}

export async function sendNewsletterWelcome(email: string): Promise<boolean> {
  return sendBrevoEmail({
    to: [{ email }],
    subject: 'Welcome to the whoisalfaz.me newsletter',
    htmlContent: `
            <div style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;max-width:600px;margin:0 auto;color:#333;line-height:1.6;font-size:15px;padding:20px;">
                <p>Hey there</p>
                <p>You're now on the list. I send practical, no-fluff playbooks on AI automation, technical SEO, and scaling agency workflows.</p>
                <p>No spam. No filler. Just things that actually move the needle.</p>
                <p>While you wait for the first issue, here are some resources you might find useful:</p>
                <ul style="padding-left:20px;">
                    <li><a href="https://whoisalfaz.me/audit/" style="color:#2563eb;">Run a free SEO audit on your site</a></li>
                    <li><a href="https://whoisalfaz.me/blog/" style="color:#2563eb;">Read the latest on the blog</a></li>
                    <li><a href="https://whoisalfaz.me/services/" style="color:#2563eb;">See what I build for clients</a></li>
                </ul>
                <br>
                <p>Talk soon,<br><strong>Alfaz Mahmud Rizve</strong><br><a href="https://whoisalfaz.me" style="color:#2563eb;">whoisalfaz.me</a></p>
            </div>
        `,
  });
}
