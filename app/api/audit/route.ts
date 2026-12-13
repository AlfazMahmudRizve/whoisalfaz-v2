/**
 * POST /api/audit — frozen Phase 2 contract.
 * Body: { url: string, rivalUrl?: string, email?: string, name?: string }
 * 200:  { result: AuditResult, rival?: AuditResult, resultId?: string,
 *         rivalError?: { kind, message }, mainError?: { kind, message } }
 *         rivalError: rival failed, main succeeded. mainError: main
 *         failed but the rival succeeded — the rival result is returned
 *         with the error note instead of being discarded.
 * Errors: { error: { kind, message, retryAfterSeconds? } }
 *         400 invalid-url · 429 rate-limit · 502 unreachable · 500 server
 *
 * Email: the frontend captures email AFTER results via POST /api/audit/email.
 * An email passed here is still honoured (sent after the response) for
 * older callers. resultId is the stored-result id (180-day TTL, no PII)
 * when Redis is available; sharing also works via POST /api/audit/share.
 */
import { after, NextResponse } from 'next/server';
import { z } from 'zod';
import { runAudit } from '@/lib/audit/index';
import { AuditGuardError, AuditUnreachableError, normalizeTargetUrl } from '@/lib/audit/guard';
import { auditError, mapAuditException } from '@/lib/audit/http';
import { clientIp, consumeEmailQuota, consumeExtraAuditUnit } from '@/lib/audit/rate-limit';
import { storeAuditResult } from '@/lib/audit-share';
import { deliverAuditEmail } from '@/lib/audit-email';

export const dynamic = 'force-dynamic';
export const maxDuration = 60;

const auditSchema = z.object({
  url: z.string().min(3).max(2048),
  rivalUrl: z.string().min(3).max(2048).optional().or(z.literal('')),
  email: z.string().email().optional().or(z.literal('')),
  name: z.string().max(120).optional().or(z.literal('')),
});

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return auditError('invalid-url', 'Send a JSON body with a url field.', 400);
  }
  const parsed = auditSchema.safeParse(body);
  if (!parsed.success) {
    return auditError('invalid-url', 'Enter a valid website URL and, if given, a valid email.', 400);
  }
  const { url, rivalUrl, email, name } = parsed.data;
  const hasRival = Boolean(rivalUrl && rivalUrl.trim());

  try {
    // Validate both URLs up front so a bad rival fails fast, before quota burn.
    normalizeTargetUrl(url);
    if (hasRival) normalizeTargetUrl(rivalUrl as string);
  } catch (err) {
    return mapAuditException(err, 'url validation');
  }

  // Compare counts double: proxy counted unit one, this is unit two.
  if (hasRival) {
    const quota = await consumeExtraAuditUnit(clientIp(request));
    if (!quota.allowed) {
      return auditError(
        'rate-limit',
        'Too many audits from this connection. Wait a minute and try again.',
        429,
        quota.retryAfterSeconds,
      );
    }
  }

  try {
    const [main, rival] = await Promise.allSettled([
      runAudit(url),
      hasRival ? runAudit(rivalUrl as string) : Promise.resolve(null),
    ]);

    if (main.status === 'rejected') {
      // Main failed but the rival succeeded: return the rival with an
      // error note rather than discarding a completed run.
      if (hasRival && rival.status === 'fulfilled' && rival.value) {
        const err = main.reason;
        return NextResponse.json({
          rival: rival.value,
          mainError:
            err instanceof AuditGuardError
              ? { kind: 'invalid-url', message: err.message }
              : err instanceof AuditUnreachableError
                ? { kind: 'unreachable', message: err.message }
                : { kind: 'server', message: 'Your site could not be audited this run.' },
        });
      }
      throw main.reason;
    }
    const result = main.value;

    const resultId = (await storeAuditResult(result)) ?? undefined;
    const origin = new URL(request.url).origin;
    const resultUrl = resultId ? `${origin}/audit/results/${resultId}` : undefined;

    if (email) {
      const emailQuota = await consumeEmailQuota(email);
      if (!emailQuota.allowed) {
        console.warn(`[Audit] Email cap hit for ${email}; fix list not sent.`);
      } else {
        after(async () => {
          await deliverAuditEmail(email, result, {
            name: name || undefined,
            resultUrl,
          });
        });
      }
    }

    const payload: Record<string, unknown> = { result, ...(resultId ? { resultId } : {}) };
    if (hasRival) {
      if (rival.status === 'fulfilled' && rival.value) {
        payload.rival = rival.value;
      } else if (rival.status === 'rejected') {
        const err = rival.reason;
        payload.rivalError =
          err instanceof AuditGuardError
            ? { kind: 'invalid-url', message: err.message }
            : err instanceof AuditUnreachableError
              ? { kind: 'unreachable', message: err.message }
              : { kind: 'server', message: 'The rival site could not be audited this run.' };
      }
    }
    return NextResponse.json(payload);
  } catch (err) {
    return mapAuditException(err, 'POST /api/audit');
  }
}
