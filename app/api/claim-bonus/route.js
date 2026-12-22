import { NextResponse } from 'next/server';
import { z } from 'zod';
import { escapeHtml } from '@/lib/utils';
import { addBrevoContact, getBrevoConfig, sendBrevoEmail } from '@/lib/brevo';
import { AUTHOR_NAME, CONTACT_EMAIL, SITE_URL } from '@/lib/site-config';

export const dynamic = 'force-dynamic';

const claimBonusSchema = z.object({
  name: z.string().trim().max(120).optional().nullable(),
  email: z.string().trim().email('Please provide a valid work email address.'),
  orderId: z.string().trim().max(120).optional().nullable(),
  hp_website: z.string().optional().nullable(),
});

export async function POST(request) {
  try {
    const body = await request.json();

    // 1. Honeypot anti-bot check
    if (typeof body?.hp_website === 'string' && body.hp_website.trim().length > 0) {
      console.warn('[Security] Bot detected via honeypot field.');
      return NextResponse.json({ success: true, message: 'Your request is being processed.' });
    }

    // 2. Zod Input Validation
    const parsed = claimBonusSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Please provide a valid work email address.' },
        { status: 400 },
      );
    }

    const rawName = (parsed.data.name || 'Friend').trim() || 'Friend';
    const rawEmail = parsed.data.email.toLowerCase();

    // Escape ONLY for HTML template interpolations (never for JSON SMTP recipients, subjects, or CRM fields)
    const safeName = escapeHtml(rawName);
    const safeEmail = escapeHtml(rawEmail);

    const downloadUrl = `${SITE_URL}/downloads/manychat-automation-bonus-pack.zip`;

    // 3. Brevo Transactional Email & CRM Sync
    const { apiKey, senderEmail, adminEmail } = getBrevoConfig();

    if (apiKey) {
      // Transactional Email HTML
      const htmlContent = `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <style>
            body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background-color: #0b0f19; color: #e2e8f0; margin: 0; padding: 24px; }
            .card { max-width: 600px; margin: 0 auto; background: #131b2e; border: 1px solid #1e293b; border-radius: 16px; overflow: hidden; }
            .header { background: linear-gradient(135deg, #7c3aed, #0d9488); padding: 32px; text-align: center; }
            .header h1 { color: #ffffff; margin: 0; font-size: 22px; font-weight: 800; }
            .content { padding: 32px; line-height: 1.6; color: #cbd5e1; }
            .btn { display: inline-block; background: #0d9488; color: #ffffff !important; padding: 14px 28px; text-decoration: none; border-radius: 8px; font-weight: bold; margin: 20px 0; }
            .box { background: #0f172a; border-left: 4px solid #7c3aed; padding: 14px; border-radius: 6px; margin: 16px 0; font-size: 13px; color: #94a3b8; }
            .footer { padding: 20px; text-align: center; font-size: 12px; color: #64748b; border-top: 1px solid #1e293b; }
          </style>
        </head>
        <body>
          <div class="card">
            <div class="header">
              <h1>🎉 Your ManyChat Automation Blueprint Pack</h1>
            </div>
            <div class="content">
              <p>Hi <strong>${safeName}</strong>,</p>
              <p>Thank you for requesting your <strong>Production Automation Blueprint Pack</strong> for ManyChat and n8n!</p>
              
              <p>Your production-ready n8n workflow templates, schemas, and Quick Start Guide are ready to download below:</p>

              <div style="text-align: center;">
                <a href="${downloadUrl}" class="btn">Download Blueprint Pack (.ZIP) →</a>
              </div>

              <h4 style="color: #f1f5f9; margin-top: 24px;">📦 Included Workflows:</h4>
              <ul style="color: #94a3b8; font-size: 14px;">
                <li><strong>ManyChat Async Timeout Handler:</strong> Solves 10s webhook timeouts with decoupled n8n queues.</li>
                <li><strong>Apollo to Brevo Lead Enrichment:</strong> Enriches B2B contacts and cleans CRM data.</li>
                <li><strong>Qdrant Multi-Tenant RAG Engine:</strong> Enterprise vector search pipeline for AI agents.</li>
              </ul>

              <hr style="border: 0; border-top: 1px solid #1e293b; margin: 28px 0;" />

              <p style="font-size: 13px; color: #94a3b8;">
                Need help deploying this into your agency or e-commerce stack? Feel free to reply directly to this email or book a triage call at <a href="${SITE_URL}/contact/" style="color: #0d9488;">whoisalfaz.me/contact/</a>.
              </p>

              <p style="margin-top: 24px; font-size: 14px;">
                Best regards,<br>
                <strong>${AUTHOR_NAME}</strong><br>
                <span style="font-size: 12px; color: #64748b;">Systems Architect · whoisalfaz.me</span>
              </p>
            </div>
            <div class="footer">
              Sent with ❤️ from whoisalfaz.me · Accelerated Growth Studio
            </div>
          </div>
        </body>
        </html>
      `;

      // Dispatch Brevo Transactional Emails (User Delivery + Admin Notification) & Sync Contact
      try {
        const adminAlertHtml = `
          <div style="font-family: sans-serif; background: #0f172a; color: #f8fafc; padding: 24px; border-radius: 12px;">
            <h2 style="color: #38bdf8; margin-top: 0;">🚨 New Blueprint Pack Download</h2>
            <p>A new user has requested the ManyChat &amp; n8n Automation Blueprint Pack:</p>
            <div style="background: #1e293b; padding: 16px; border-radius: 8px; margin: 16px 0;">
              <p style="margin: 6px 0;"><strong>👤 Name:</strong> ${safeName}</p>
              <p style="margin: 6px 0;"><strong>✉️ Email:</strong> <a href="mailto:${safeEmail}" style="color: #2dd4bf;">${safeEmail}</a></p>
              <p style="margin: 6px 0;"><strong>🕒 Date:</strong> ${new Date().toUTCString()}</p>
            </div>
            <p style="font-size: 12px; color: #94a3b8;">
              This contact has been tagged with <code>MANYCHAT_BLUEPRINT_DOWNLOAD: true</code> in your Brevo CRM.
            </p>
          </div>
        `;

        const adminRecipients = [{ email: CONTACT_EMAIL, name: 'Alfaz Contact' }];
        if (adminEmail && adminEmail.toLowerCase() !== CONTACT_EMAIL.toLowerCase()) {
          adminRecipients.push({ email: adminEmail, name: 'Alfaz Admin' });
        }

        const parsedListId = parseInt(process.env.BREVO_CONTACT_LIST_ID || '10', 10);
        const listId = Number.isNaN(parsedListId) ? 10 : parsedListId;

        await Promise.allSettled([
          // 1. Email to User with Download Link
          sendBrevoEmail({
            senderName: AUTHOR_NAME,
            to: [{ email: rawEmail, name: rawName }],
            replyTo: { email: senderEmail, name: AUTHOR_NAME },
            subject: '🎁 Your ManyChat & n8n Automation Blueprint Pack is Ready!',
            htmlContent,
          }),

          // 2. Instant Admin Alert to Alfaz (contact@whoisalfaz.me + configured admin email)
          sendBrevoEmail({
            senderName: 'WhoisAlfaz Lead Engine',
            to: adminRecipients,
            replyTo: { email: rawEmail, name: rawName },
            subject: `🚨 New Blueprint Download: ${rawName}`,
            htmlContent: adminAlertHtml,
          }),

          // 3. Upsert Contact in Brevo CRM with Tag
          addBrevoContact({
            email: rawEmail,
            name: rawName,
            listId,
            attributes: {
              FIRSTNAME: rawName,
              MANYCHAT_BLUEPRINT_DOWNLOAD: true,
            },
          }),
        ]);
      } catch (brevoErr) {
        console.error('[Brevo Sync Error]', brevoErr);
      }
    }

    return NextResponse.json({
      success: true,
      downloadUrl,
      message: 'Download link successfully prepared and dispatched to your email.',
    });
  } catch (err) {
    console.error('[Claim API Error]', err);
    return NextResponse.json({ error: 'An unexpected server error occurred.' }, { status: 500 });
  }
}
