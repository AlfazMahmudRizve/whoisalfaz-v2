/**
 * POST /api/audit/share — confirm a stored result is shareable.
 * Body: { resultId: string } — the id POST /api/audit returned when it
 * stored the run server-side. A client-supplied result object is never
 * accepted (that would let anyone mint a stored result with invented
 * scores), and there is no encode-into-URL fallback.
 * 200: { id, url, stored: true }
 * 400: missing/invalid id or a result payload was supplied.
 * 404: id unknown/expired. 503 { error: { kind: 'server', ... } } when
 * result storage is down — sharing is temporarily unavailable.
 */
import { NextResponse } from 'next/server';
import { auditError } from '@/lib/audit/http';
import { clientIp, consumeAuxQuota } from '@/lib/audit/rate-limit';
import { isResultId, loadStoredAuditResult } from '@/lib/audit-share';

export const dynamic = 'force-dynamic';
export const maxDuration = 30;

export async function POST(request: Request) {
  let body: { resultId?: unknown; result?: unknown };
  try {
    body = (await request.json()) as { resultId?: unknown; result?: unknown };
  } catch {
    return auditError('invalid-url', 'Send a JSON body with a resultId field.', 400);
  }
  if (body.result !== undefined) {
    return auditError(
      'invalid-url',
      'Share links reference a stored resultId from the audit run; result payloads are not accepted.',
      400,
    );
  }
  if (!isResultId(body.resultId)) {
    return auditError(
      'invalid-url',
      'Sharing needs the resultId returned by the audit run. Re-run the audit, then share.',
      400,
    );
  }

  const quota = await consumeAuxQuota(clientIp(request), 'share');
  if (!quota.allowed) {
    return auditError(
      'rate-limit',
      'Too many share requests from this connection. Wait a minute and try again.',
      429,
      quota.retryAfterSeconds,
    );
  }

  const lookup = await loadStoredAuditResult(body.resultId);
  if (lookup.status === 'unavailable') {
    return auditError(
      'server',
      'Sharing is temporarily unavailable — result storage is down. The result above still stands; try sharing again later.',
      503,
    );
  }
  if (lookup.status === 'missing') {
    return auditError(
      'invalid-url',
      'That result has expired or was not found. Re-run the audit, then share.',
      404,
    );
  }
  const origin = new URL(request.url).origin;
  return NextResponse.json({
    id: body.resultId,
    url: `${origin}/audit/results/${body.resultId}`,
    stored: true,
  });
}
