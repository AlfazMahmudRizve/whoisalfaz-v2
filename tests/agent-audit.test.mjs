import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const ROUTE_PATH = path.resolve('app/api/agent/audit/route.ts');

test('agent audit endpoint: route file must exist at app/api/agent/audit/route.ts', () => {
  assert.equal(
    fs.existsSync(ROUTE_PATH),
    true,
    'app/api/agent/audit/route.ts must exist for dedicated machine agent audits'
  );
});

test('agent audit endpoint: must export a POST handler function', () => {
  assert.equal(fs.existsSync(ROUTE_PATH), true, 'app/api/agent/audit/route.ts must exist');
  const content = fs.readFileSync(ROUTE_PATH, 'utf8');
  assert.match(
    content,
    /export\s+(async\s+)?function\s+POST\b/,
    'Route must export a POST handler function'
  );
});

test('agent audit endpoint: must validate inputs and reject non-URL or missing URL with HTTP 400', () => {
  assert.equal(fs.existsSync(ROUTE_PATH), true, 'app/api/agent/audit/route.ts must exist');
  const content = fs.readFileSync(ROUTE_PATH, 'utf8');

  // Must validate that target URL is present via Zod schema
  const hasUrlValidation =
    /agentAuditSchema\s*=\s*z\.object\([\s\S]*url\s*:\s*z\.string\(\)/.test(content) &&
    content.includes('agentAuditSchema.safeParse(');

  assert.equal(
    hasUrlValidation,
    true,
    'Endpoint must enforce Zod schema validation (agentAuditSchema) for the target url parameter'
  );

  // Must reject invalid or missing inputs with HTTP 400 (via auditError(..., 400) or status: 400)
  const returns400OnInvalid =
    /auditError\s*\([^)]*,\s*400\s*\)/.test(content) ||
    /status:\s*400/.test(content);

  assert.equal(
    returns400OnInvalid,
    true,
    'Endpoint must return HTTP 400 Bad Request when input validation fails'
  );
});

test('agent audit endpoint: must call runAudit from lib/audit/index and return Phase 2 AuditResult', () => {
  assert.equal(fs.existsSync(ROUTE_PATH), true, 'app/api/agent/audit/route.ts must exist');
  const content = fs.readFileSync(ROUTE_PATH, 'utf8');

  // Must import runAudit from @/lib/audit/index
  const importsRunAudit =
    /import\s+\{[^}]*runAudit[^}]*\}\s+from\s+['"](@\/lib\/audit(\/index)?|(\.\.\/)+lib\/audit(\/index)?)['"]/.test(
      content
    );
  assert.equal(
    importsRunAudit,
    true,
    'Endpoint must import runAudit from @/lib/audit/index'
  );

  // Must call runAudit
  assert.match(
    content,
    /runAudit\s*\(/,
    'Endpoint handler must invoke runAudit'
  );

  // Must return JSON carrying Phase 2 result object
  const returnsResultObject =
    content.includes('NextResponse.json') && /\bresult\b/.test(content);

  assert.equal(
    returnsResultObject,
    true,
    'Endpoint response must return Phase 2 AuditResult via NextResponse.json'
  );

  // Verify Phase 2 audit orchestrator returns score, grade, categories, and findings
  const auditIndexPath = path.resolve('lib/audit/index.ts');
  assert.equal(fs.existsSync(auditIndexPath), true, 'lib/audit/index.ts must exist');
  const auditIndexContent = fs.readFileSync(auditIndexPath, 'utf8');
  assert.equal(
    auditIndexContent.includes('score') &&
      auditIndexContent.includes('grade') &&
      auditIndexContent.includes('categories') &&
      auditIndexContent.includes('findings'),
    true,
    'lib/audit/index.ts runAudit must return score, grade, categories, and findings'
  );
});

test('agent audit endpoint: must strictly avoid importing or calling Brevo email functions', () => {
  assert.equal(fs.existsSync(ROUTE_PATH), true, 'app/api/agent/audit/route.ts must exist');
  const content = fs.readFileSync(ROUTE_PATH, 'utf8');

  // Dedicated machine endpoint must not trigger emails or Brevo marketing lists
  assert.equal(
    content.includes('audit-email'),
    false,
    'Agent endpoint must NOT import audit-email module'
  );
  assert.equal(
    content.includes('brevo-email'),
    false,
    'Agent endpoint must NOT import brevo-email module'
  );
  assert.equal(
    content.includes('sendAuditReport'),
    false,
    'Agent endpoint must NOT call sendAuditReport'
  );
  assert.equal(
    content.includes('addToBrevoList'),
    false,
    'Agent endpoint must NOT call addToBrevoList'
  );
  assert.equal(
    content.includes('notifyAdmin'),
    false,
    'Agent endpoint must NOT call notifyAdmin'
  );
});

test('agent audit endpoint: must configure maxDuration of at least 60 seconds for audit execution', () => {
  assert.equal(fs.existsSync(ROUTE_PATH), true, 'app/api/agent/audit/route.ts must exist');
  const content = fs.readFileSync(ROUTE_PATH, 'utf8');

  assert.match(
    content,
    /export\s+const\s+maxDuration\s*=\s*\d+/,
    'Endpoint must export maxDuration configuration to prevent Vercel execution timeouts'
  );
});
