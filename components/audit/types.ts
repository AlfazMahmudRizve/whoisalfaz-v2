/**
 * Frontend view of the frozen Phase 2 contract.
 * `lib/audit/types.ts` (backend-owned) has landed and matches the contract
 * exactly, so the core types are re-exported from there — one source of
 * truth. Only client-side extras live here.
 */
export type {
  AuditResult,
  CategoryId,
  CategoryResult,
  Finding,
  Severity,
} from '@/lib/audit/types';

import type { AuditResult } from '@/lib/audit/types';

/** Backend kinds plus the client-side 45s timeout. */
export type AuditErrorKind =
  | 'timeout'
  | 'rate-limit'
  | 'unreachable'
  | 'server'
  | 'invalid-url';

export interface AuditApiResponse {
  /** Absent when the main run failed but the rival succeeded (mainError). */
  result?: AuditResult;
  rival?: AuditResult;
  resultId?: string;
  rivalError?: { kind: string; message: string };
  mainError?: { kind: string; message: string };
}
