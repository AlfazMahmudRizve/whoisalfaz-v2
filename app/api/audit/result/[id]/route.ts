/**
 * GET /api/audit/result/[id] — load a stored result for the results page.
 * 200: { result: AuditResult } (deep-validated on read)
 * 404: expired/unknown id. 503 kind 'server' when storage is down.
 * Encoded payloads are not accepted here; legacy v1 hashes are decoded
 * client-side by the results page and labelled as the old tool.
 */
import { NextResponse } from 'next/server';
import { auditError } from '@/lib/audit/http';
import { loadStoredAuditResult } from '@/lib/audit-share';

export const dynamic = 'force-dynamic';
export const maxDuration = 30;

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const lookup = await loadStoredAuditResult(decodeURIComponent(id));
  if (lookup.status === 'unavailable') {
    return auditError(
      'server',
      'Stored results are temporarily unavailable. Try again later, or re-run the audit.',
      503,
    );
  }
  if (lookup.status === 'missing') {
    return auditError(
      'invalid-url',
      'That result link has expired or does not exist. Re-run the audit for a current score.',
      404,
    );
  }
  return NextResponse.json({ result: lookup.result });
}
