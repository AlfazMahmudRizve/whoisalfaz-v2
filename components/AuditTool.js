'use client';

// Phase 2: the tool lives in components/audit/. This re-export keeps older
// imports working; new surfaces should use LazyAuditTool with a variant.
export { default } from './audit/AuditTool';
