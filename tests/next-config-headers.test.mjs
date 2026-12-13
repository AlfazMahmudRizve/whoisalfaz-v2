import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

test('next.config.ts: must define long-lived edge cache headers for blog routes', () => {
  const content = fs.readFileSync(path.resolve('next.config.ts'), 'utf8');

  // Must have dedicated /blog/:path* header rule with s-maxage >= 604800 (7 days)
  const hasBlogCacheRule = content.includes('/blog/:path*') || content.includes('/blog/:slug*');
  assert.equal(hasBlogCacheRule, true, 'next.config.ts must have a dedicated header rule for /blog/:path*');

  // Must contain s-maxage of at least 604800 (7 days)
  const hasLongEdgeTTL = content.includes('s-maxage=604800') || content.includes('s-maxage=2592000');
  assert.equal(hasLongEdgeTTL, true, 'next.config.ts blog header must specify s-maxage=604800 (7 days) or higher');
});

test('next.config.ts: only /audit/embed opens framing, only to fasttools.me', () => {
  const content = fs.readFileSync(path.resolve('next.config.ts'), 'utf8');

  // Site-wide clickjacking protection stays in place.
  assert.equal(
    content.includes("{ key: 'X-Frame-Options', value: 'SAMEORIGIN' }"),
    true,
    'next.config.ts must keep X-Frame-Options: SAMEORIGIN for the site',
  );

  // The general header rule excludes the exact embed path only (so
  // /audit/embedded… and /audit/embed/<anything> keep SAMEORIGIN). The
  // source is asserted exactly: widening or narrowing this exclusion
  // changes which routes lose SAMEORIGIN.
  assert.equal(
    content.includes(
      "source: '/((?!api|_next|studio|go|audit/embed/?$).*)'",
    ),
    true,
    'general header rule source must exclude exactly audit/embed/?$',
  );

  // The embed rule drops X-Frame-Options (it reuses securityHeaders
  // minus that key) and names only https://fasttools.me.
  assert.equal(
    content.includes("header.key !== 'X-Frame-Options'"),
    true,
    'embed headers must drop X-Frame-Options',
  );
  assert.equal(
    content.includes('frame-ancestors https://fasttools.me;'),
    true,
    'embed CSP must allow framing by https://fasttools.me only',
  );

  // Exactly one framing-ancestor directive in the whole config, and it
  // is never a wildcard: a second occurrence could open another route
  // or widen the embed rule without tripping the checks above.
  assert.equal(
    content.split('frame-ancestors').length - 1,
    1,
    'next.config.ts must contain exactly one frame-ancestors directive',
  );
  assert.equal(
    content.includes('frame-ancestors *'),
    false,
    'frame-ancestors must never be a wildcard',
  );

  // Embed headers scope to /audit/embed and /audit/embed/ only
  // (:path(embed/?) — not embedded, nested, or double-slash paths), so
  // the no-slash redirect response carries them too.
  assert.equal(
    content.includes("source: '/audit/:path(embed/?)'"),
    true,
    'next.config.ts must scope embed headers to /audit/:path(embed/?)',
  );
});
