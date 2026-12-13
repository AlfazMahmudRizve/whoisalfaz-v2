/** Shared HTTP error mapping for audit routes (frozen contract shape). */
import { NextResponse } from 'next/server';
import { AuditGuardError, AuditUnreachableError } from './guard';
import type { AuditErrorBody, AuditErrorKind } from './types';

export function auditError(
  kind: AuditErrorKind,
  message: string,
  status: number,
  retryAfterSeconds?: number,
): NextResponse<AuditErrorBody> {
  return NextResponse.json(
    {
      error: {
        kind,
        message,
        ...(retryAfterSeconds ? { retryAfterSeconds } : {}),
      },
    },
    {
      status,
      ...(retryAfterSeconds ? { headers: { 'Retry-After': String(retryAfterSeconds) } } : {}),
    },
  );
}

export function mapAuditException(err: unknown, context: string): NextResponse<AuditErrorBody> {
  if (err instanceof AuditGuardError) return auditError('invalid-url', err.message, 400);
  if (err instanceof AuditUnreachableError) return auditError('unreachable', err.message, 502);
  console.error(`[Audit] ${context} failed:`, err);
  return auditError('server', 'The audit failed on our side. Try again in a minute.', 500);
}
