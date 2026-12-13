/**
 * POST /api/audit/email — post-results email capture.
 * Body: { email: string, resultId: string, name?: string }
 * The resultId must reference a result stored server-side by
 * POST /api/audit; a client-supplied result object is never accepted.
 * 200: { ok: true } — delivery happens after the response via after(),
 * so the UI says "requested", not "sent".
 * Errors use the frozen { error: { kind, message, retryAfterSeconds? } } shape.
 */
import { after, NextResponse } from 'next/server';
import { z } from 'zod';
import { auditError } from '@/lib/audit/http';
import { clientIp, consumeAuxQuota, consumeEmailQuota } from '@/lib/audit/rate-limit';
import { isResultId, loadStoredAuditResult } from '@/lib/audit-share';
import { deliverAuditEmail } from '@/lib/audit-email';

export const dynamic = 'force-dynamic';
export const maxDuration = 30;

const emailSchema = z.object({
  email: z.string().email(),
  resultId: z.string().optional(),
  result: z.unknown().optional(),
  name: z.string().max(120).optional().or(z.literal('')),
});

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return auditError('invalid-url', 'Send a JSON body with an email field.', 400);
  }
  const parsed = emailSchema.safeParse(body);
  if (!parsed.success) {
    return auditError('invalid-url', 'Enter a valid email address.', 400);
  }
  const { email, resultId, name } = parsed.data;

  if (parsed.data.result !== undefined) {
    return auditError(
      'invalid-url',
      'Fix-list emails reference a stored resultId from the audit run; result payloads are not accepted.',
      400,
    );
  }
  if (!isResultId(resultId)) {
    return auditError(
      'invalid-url',
      'That result was not stored, so the fix list cannot be emailed for it. Re-run the audit, then request the fix list.',
      400,
    );
  }

  const auxQuota = await consumeAuxQuota(clientIp(request), 'email');
  if (!auxQuota.allowed) {
    return auditError(
      'rate-limit',
      'Too many fix-list requests from this connection. Wait a minute and try again.',
      429,
      auxQuota.retryAfterSeconds,
    );
  }

  const lookup = await loadStoredAuditResult(resultId);
  if (lookup.status === 'unavailable') {
    return auditError(
      'server',
      'Emailing the fix list is temporarily unavailable — result storage is down. The full fix list is on this page.',
      503,
    );
  }
  if (lookup.status === 'missing') {
    return auditError(
      'invalid-url',
      'That result has expired or was not found. Re-run the audit, then request the fix list.',
      400,
    );
  }
  const result = lookup.result;

  const quota = await consumeEmailQuota(email);
  if (!quota.allowed) {
    return auditError(
      'rate-limit',
      'Too many fix-list emails to this address. Try again later.',
      429,
      quota.retryAfterSeconds,
    );
  }

  const origin = new URL(request.url).origin;
  const resultUrl = `${origin}/audit/results/${resultId}`;

  after(async () => {
    await deliverAuditEmail(email, result, {
      name: name || undefined,
      resultUrl,
    });
  });

  return NextResponse.json({ ok: true });
}
