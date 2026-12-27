import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import ts from 'typescript';

const ROOT_DIR = process.cwd();

function resolveLocalFile(basePath) {
  const candidates = [
    basePath,
    `${basePath}.ts`,
    `${basePath}.tsx`,
    `${basePath}.js`,
    `${basePath}.mjs`,
    path.join(basePath, 'index.ts'),
    path.join(basePath, 'index.js'),
  ];
  for (const candidate of candidates) {
    if (fs.existsSync(candidate) && fs.statSync(candidate).isFile()) {
      return path.resolve(candidate);
    }
  }
  return null;
}

const moduleCache = new Map();

function loadTranspiledModule(filePath) {
  const resolved = path.resolve(filePath);
  if (moduleCache.has(resolved)) {
    return moduleCache.get(resolved).exports;
  }

  const source = fs.readFileSync(resolved, 'utf8');
  const { outputText } = ts.transpileModule(source, {
    fileName: resolved,
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
      esModuleInterop: true,
    },
  });

  const mod = { exports: {} };
  moduleCache.set(resolved, mod);

  const localRequire = (specifier) => {
    if (specifier === 'react') {
      return { cache: (fn) => fn };
    }
    if (specifier === 'lucide-react') {
      return new Proxy({}, { get: () => () => null });
    }
    if (specifier === 'next-sanity') {
      return {
        createClient() {
          return {
            fetch(query, params) {
              const handler = globalThis.__MOCK_SANITY_FETCH__;
              if (!handler) {
                throw new Error('Unexpected Sanity fetch without mock handler');
              }
              return handler(query, params);
            },
          };
        },
      };
    }
    if (specifier.startsWith('@/')) {
      const target = resolveLocalFile(path.join(ROOT_DIR, specifier.slice(2)));
      if (target) return loadTranspiledModule(target);
    }
    if (specifier.startsWith('./') || specifier.startsWith('../')) {
      const target = resolveLocalFile(path.resolve(path.dirname(resolved), specifier));
      if (target) return loadTranspiledModule(target);
    }
    throw new Error(`Unexpected external require "${specifier}" from ${resolved}`);
  };

  const fn = new Function('exports', 'require', 'module', '__filename', '__dirname', outputText);
  fn(mod.exports, localRequire, mod, resolved, path.dirname(resolved));
  return mod.exports;
}

const { normalizePostList } = loadTranspiledModule(path.resolve('lib/sanity.client.ts'));
const { buildCanonicalSiteData, getCanonicalSiteData } = loadTranspiledModule(
  path.resolve('lib/site-urls.ts')
);

test('normalizePostList: preserves rawSlug without mutating original post objects', () => {
  const originalLegacy = {
    title: 'Legacy Lead Gen',
    slug: { current: 'outstanding-ideas-for-b2b-lead-generation' },
    date: '2024-01-10',
  };
  const originalCanonical = {
    title: 'Canonical Cold Email',
    slug: { current: 'cold-email-machine-apollo-aisdr-brevo' },
    date: '2025-05-01',
  };

  const normalized = normalizePostList([originalLegacy, originalCanonical]);

  // Original objects must not be mutated in place
  assert.equal(originalLegacy.slug.current, 'outstanding-ideas-for-b2b-lead-generation');
  assert.equal('rawSlug' in originalLegacy, false);
  assert.equal(originalCanonical.slug.current, 'cold-email-machine-apollo-aisdr-brevo');
  assert.equal('rawSlug' in originalCanonical, false);

  // Returned objects preserve rawSlug while normalizing slug.current
  assert.equal(normalized[0].rawSlug, 'outstanding-ideas-for-b2b-lead-generation');
  assert.equal(normalized[0].slug.current, 'cold-email-machine-apollo-aisdr-brevo');
  assert.equal(normalized[1].rawSlug, 'cold-email-machine-apollo-aisdr-brevo');
  assert.equal(normalized[1].slug.current, 'cold-email-machine-apollo-aisdr-brevo');
});

test('buildCanonicalSiteData: excludes normalized legacy slugs via rawSlug while keeping canonical documents', () => {
  const normalizedPosts = normalizePostList([
    {
      title: 'Legacy Lead Gen (Excluded)',
      slug: { current: 'outstanding-ideas-for-b2b-lead-generation' },
      description: 'Old legacy post',
      date: '2024-01-01',
    },
    {
      title: 'Canonical Cold Email Machine',
      slug: { current: 'cold-email-machine-apollo-aisdr-brevo' },
      description: 'Canonical post',
      date: '2025-02-01',
    },
    {
      title: 'Legacy Lead Capture (Excluded)',
      slug: { current: 'outstanding-ideas-for-b2b-lead-capture' },
      description: 'Old capture post',
      date: '2024-01-02',
    },
    {
      title: 'Canonical WhatsApp Lead Capture',
      slug: { current: 'manychat-whatsapp-b2b-lead-capture-agency' },
      description: 'Canonical capture post',
      date: '2025-03-01',
    },
    {
      title: 'Non-Excluded Legacy Redirect',
      slug: { current: 'outstanding-ideas-for-youtube-shorts' },
      description: 'Redirected to canonical target',
      date: '2025-04-01',
    },
    {
      title: 'Non-Canonical Duplicate',
      slug: { current: 'lead-enrichment-with-n8n' },
      description: 'Should be filtered by NON_CANONICAL_SLUGS',
      date: '2025-04-02',
    },
  ]);

  const data = buildCanonicalSiteData(normalizedPosts, []);

  assert.deepEqual(
    data.posts.map((p) => ({ slug: p.slug, title: p.title })),
    [
      {
        slug: 'cold-email-machine-apollo-aisdr-brevo',
        title: 'Canonical Cold Email Machine',
      },
      {
        slug: 'manychat-whatsapp-b2b-lead-capture-agency',
        title: 'Canonical WhatsApp Lead Capture',
      },
      {
        slug: 'automated-youtube-shorts-generator',
        title: 'Non-Excluded Legacy Redirect',
      },
    ]
  );

  // Verify standalone excluded legacy post (without a canonical counterpart) is also excluded
  const legacyOnly = buildCanonicalSiteData(
    normalizePostList([
      {
        title: 'Legacy Only',
        slug: { current: 'outstanding-ideas-for-b2b-lead-generation' },
        date: '2024-01-01',
      },
    ]),
    []
  );
  assert.equal(legacyOnly.posts.length, 0);
});

test('getCanonicalSiteData: propagates Sanity post fetch rejections instead of returning empty arrays', async () => {
  const outageError = new Error('Sanity posts API 503');
  globalThis.__MOCK_SANITY_FETCH__ = async (query) => {
    if (query.includes('_type == "post"')) {
      throw outageError;
    }
    return [{ name: 'AI', slug: { current: 'ai' }, count: 2 }];
  };

  const origError = console.error;
  console.error = () => {};
  try {
    await assert.rejects(() => getCanonicalSiteData(), (err) => {
      assert.strictEqual(err, outageError);
      return true;
    });
  } finally {
    console.error = origError;
    delete globalThis.__MOCK_SANITY_FETCH__;
  }
});

test('getCanonicalSiteData: propagates Sanity category fetch rejections instead of returning empty arrays', async () => {
  const outageError = new Error('Sanity categories API timeout');
  globalThis.__MOCK_SANITY_FETCH__ = async (query) => {
    if (query.includes('_type == "category"')) {
      throw outageError;
    }
    return [
      {
        title: 'Healthy Post',
        slug: { current: 'healthy-post' },
        date: '2025-05-01',
      },
    ];
  };

  const origError = console.error;
  console.error = () => {};
  try {
    await assert.rejects(() => getCanonicalSiteData(), (err) => {
      assert.strictEqual(err, outageError);
      return true;
    });
  } finally {
    console.error = origError;
    delete globalThis.__MOCK_SANITY_FETCH__;
  }
});

test('source guard: lib/site-urls.ts must not swallow Sanity errors into empty arrays', () => {
  const content = fs.readFileSync(path.resolve('lib/site-urls.ts'), 'utf8');
  assert.equal(
    /\.catch\s*\([\s\S]*?return\s*\[\s*\]/.test(content),
    false,
    'lib/site-urls.ts must not catch Sanity rejections and return []'
  );
});
