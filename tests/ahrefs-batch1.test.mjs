import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import ts from 'typescript';

const ROOT = process.cwd();
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');

function loadModule(rel, replacements = []) {
  let source = read(rel);
  for (const [from, to] of replacements) source = source.replace(from, to);
  const { outputText } = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  });
  const mod = { exports: {} };
  new Function('module', 'exports', 'require', outputText)(mod, mod.exports, () => ({}));
  return mod.exports;
}

test('article node is dual-typed Article + TechArticle', () => {
  const { generateUnifiedArticleGraph } = loadModule('lib/seo-schema.ts', [
    [
      "import { AUTHOR_NAME, CANONICAL_SAME_AS, SITE_URL } from '@/lib/site-config';",
      "const SITE_URL='https://whoisalfaz.me'; const AUTHOR_NAME='Alfaz Mahmud Rizve'; const CANONICAL_SAME_AS=[];",
    ],
  ]);
  const graph = generateUnifiedArticleGraph({ title: 'T', slug: 'some-post' })['@graph'];
  const article = graph.find((n) => n['@id'].endsWith('#article'));
  assert.deepEqual(article['@type'], ['Article', 'TechArticle']);
});

test('normalizeInternalHref rewrites merged slugs and /go/ slash only', () => {
  const { normalizeInternalHref, CANONICAL_OVERRIDES } = loadModule('lib/seo-constants.ts');
  // The three 2026-11-29 merged slugs, relative and absolute forms.
  for (const slug of [
    'what-stripe-takes-from-100-payment',
    'corrective-rag-crag-n8n-blueprint',
    'pinecone-namespaces-vs-qdrant-payload-filters-comparison',
  ]) {
    assert.equal(normalizeInternalHref(`/blog/${slug}/`), CANONICAL_OVERRIDES[slug]);
    assert.equal(normalizeInternalHref(`https://whoisalfaz.me/blog/${slug}`), CANONICAL_OVERRIDES[slug]);
  }
  assert.equal(normalizeInternalHref('/go/manychat'), '/go/manychat/');
  assert.equal(normalizeInternalHref('https://whoisalfaz.me/go/manychat?utm=x'), 'https://whoisalfaz.me/go/manychat/?utm=x');
  assert.equal(normalizeInternalHref('/go/manychat/'), '/go/manychat/');
  assert.equal(normalizeInternalHref('/blog/some-live-post/'), '/blog/some-live-post/');
  assert.equal(normalizeInternalHref('https://example.com/go/x'), 'https://example.com/go/x');
  assert.equal(normalizeInternalHref('#section'), '#section');
  assert.equal(normalizeInternalHref('mailto:contact@whoisalfaz.me'), 'mailto:contact@whoisalfaz.me');
});

test('static/service pages carry OG and Twitter images', () => {
  const files = [
    'app/services/page.js',
    'app/services/[slug]/page.js',
    'app/store/page.js',
    'app/blog/page.js',
    'app/portfolio/page.js',
    'app/partners/page.tsx',
    'app/labs/page.js',
    'app/labs/roi/layout.js',
    'app/privacy-policy/page.js',
    'app/editorial-policy/page.js',
    'app/claim-manychat-bonus/page.js',
  ];
  for (const file of files) {
    const src = read(file);
    const ogImages = src.match(/url: ["']\/featured-image\.png["']/g) || [];
    const twImages = src.match(/images: \[["']\/featured-image\.png["']\]/g) || [];
    assert.equal(ogImages.length, 1, `${file} openGraph image`);
    assert.equal(twImages.length, 1, `${file} twitter image`);
  }
  const partners = read('app/partners/page.tsx');
  assert.match(partners, /type: "website"/);
  assert.match(partners, /twitter: \{/);
});

test('sitemap core routes include claim-manychat-bonus', () => {
  assert.match(read('lib/site-urls.ts'), /'\/claim-manychat-bonus\/'/);
  assert.match(read('app/sitemap.ts'), /'\/claim-manychat-bonus\/':/);
});

test('contact FAQPage schema is generated from the visible faqs array', () => {
  const src = read('app/contact/page.js');
  assert.match(src, /"@type": "FAQPage"/);
  assert.match(src, /mainEntity": faqs\.map/);
  assert.match(src, /faqs\.map\(\(faq, idx\)/); // visible render uses same array
});
