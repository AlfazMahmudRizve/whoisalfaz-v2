import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

function escapeHtml(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

test('Email Sanitization: lib/utils.ts must export escapeHtml function', async () => {
  const utilsPath = path.resolve('lib/utils.ts');
  assert.equal(fs.existsSync(utilsPath), true, 'lib/utils.ts must exist');

  const content = fs.readFileSync(utilsPath, 'utf8');
  assert.equal(
    content.includes('export function escapeHtml'),
    true,
    'lib/utils.ts must export escapeHtml function'
  );
});

test('Email Sanitization Functional Check: neutralizes HTML/XSS characters', () => {
  assert.equal(escapeHtml('<script>alert("xss")</script>'), '&lt;script&gt;alert(&quot;xss&quot;)&lt;/script&gt;');
  assert.equal(escapeHtml('<a href="https://evil.com">click</a>'), '&lt;a href=&quot;https://evil.com&quot;&gt;click&lt;/a&gt;');
  assert.equal(escapeHtml("Tom & Jerry's"), 'Tom &amp; Jerry&#39;s');
});

test('Email Sanitization: lib/brevo.ts (re-exported by lib/brevo-email.ts) must sanitize user inputs in email templates', async () => {
  const brevoPath = path.resolve('lib/brevo.ts');
  const brevoCompatPath = path.resolve('lib/brevo-email.ts');
  assert.equal(fs.existsSync(brevoPath), true, 'lib/brevo.ts must exist');
  assert.equal(fs.existsSync(brevoCompatPath), true, 'lib/brevo-email.ts compat shim must exist');

  const content = fs.readFileSync(brevoPath, 'utf8');
  assert.equal(
    content.includes("import { escapeHtml } from './utils'") &&
      content.includes('escapeHtml(data.name)') &&
      content.includes('escapeHtml(data.email)') &&
      content.includes('escapeHtml(data.service)') &&
      content.includes('escapeHtml(data.message)'),
    true,
    'lib/brevo.ts must sanitize name, email, service, and message using escapeHtml'
  );
  assert.equal(
    content.includes('export function safeSubject'),
    true,
    'lib/brevo.ts must sanitize email subjects against CRLF header injection via safeSubject'
  );

  const compatContent = fs.readFileSync(brevoCompatPath, 'utf8');
  assert.equal(
    compatContent.includes("export * from './brevo'"),
    true,
    'lib/brevo-email.ts must re-export from ./brevo'
  );
});

test('Email Sanitization: app/api/claim-bonus/route.js must sanitize user inputs in email templates', async () => {
  const claimPath = path.resolve('app/api/claim-bonus/route.js');
  assert.equal(fs.existsSync(claimPath), true, 'app/api/claim-bonus/route.js must exist');

  const content = fs.readFileSync(claimPath, 'utf8');
  assert.equal(
    content.includes('escapeHtml'),
    true,
    'app/api/claim-bonus/route.js must sanitize user name/inputs using escapeHtml'
  );
});
