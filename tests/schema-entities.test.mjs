import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import ts from 'typescript';

const ROOT = process.cwd();
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');

// Transpile a TS module to CJS and run it, resolving @/lib/site-config to the
// real (also transpiled) site-config so constants under test are the live ones.
function loadModule(rel, siteConfig) {
  const { outputText } = ts.transpileModule(read(rel), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  });
  const mod = { exports: {} };
  const localRequire = (specifier) => {
    if (specifier === '@/lib/site-config' && siteConfig) return siteConfig;
    throw new Error(`Unexpected require "${specifier}" from ${rel}`);
  };
  new Function('module', 'exports', 'require', outputText)(mod, mod.exports, localRequire);
  return mod.exports;
}

const config = loadModule('lib/site-config.ts');
const schema = loadModule('lib/seo-schema.ts', config);
const { PERSON_ID, ORGANIZATION_ID, WEBSITE_ID, LOGO_ID, CANONICAL_SAME_AS, CONTACT_EMAIL } = config;

test('canonical entity @ids', () => {
  assert.equal(PERSON_ID, 'https://whoisalfaz.me/#person');
  assert.equal(ORGANIZATION_ID, 'https://whoisalfaz.me/#organization');
  assert.equal(WEBSITE_ID, 'https://whoisalfaz.me/#website');
  assert.equal(LOGO_ID, 'https://whoisalfaz.me/#logo');
});

test('getPersonNode: single canonical Person, canonical sameAs', () => {
  const person = schema.getPersonNode();
  assert.equal(person['@type'], 'Person');
  assert.equal(person['@id'], PERSON_ID);
  assert.equal(person.url, 'https://whoisalfaz.me/about/');
  assert.deepEqual(person.sameAs, CANONICAL_SAME_AS);
});

test('getOrganizationNode: founder is a pure @id reference, not a nested Person', () => {
  const org = schema.getOrganizationNode();
  assert.equal(org['@type'], 'Organization');
  assert.equal(org['@id'], ORGANIZATION_ID);
  assert.deepEqual(org.founder, { '@id': PERSON_ID });
  assert.equal(org.logo['@id'], LOGO_ID);
  assert.equal(org.logo.url, 'https://whoisalfaz.me/logo.png');
  assert.equal(org.contactPoint.email, CONTACT_EMAIL);
  assert.deepEqual(org.sameAs, CANONICAL_SAME_AS);
});

test('getWebSiteNode: publisher is a pure @id reference', () => {
  const site = schema.getWebSiteNode();
  assert.equal(site['@type'], 'WebSite');
  assert.equal(site['@id'], WEBSITE_ID);
  assert.deepEqual(site.publisher, { '@id': ORGANIZATION_ID });
});

const fixture = {
  title: 'Example Post',
  description: 'Example description.',
  slug: 'example-post',
  datePublished: '2026-12-01T00:00:00.000Z',
  dateModified: '2026-12-02T00:00:00.000Z',
};

test('article graph declares no Person/Organization/WebSite nodes (layout owns them)', () => {
  const result = schema.generateUnifiedArticleGraph(fixture);
  const graph = result['@graph'];
  const entityNodes = graph.filter((n) =>
    ['Person', 'Organization', 'WebSite'].includes(n['@type']),
  );
  assert.deepEqual(entityNodes, []);
  assert.ok(!JSON.stringify(result).includes('#author'), 'retired #author @id must not appear');

  const article = graph.find((n) => n['@id'].endsWith('#article'));
  assert.deepEqual(article['@type'], ['Article', 'TechArticle']);
  assert.deepEqual(article.author, { '@id': PERSON_ID });
  assert.deepEqual(article.publisher, { '@id': ORGANIZATION_ID });

  const webPage = graph.find((n) => n['@type'] === 'WebPage');
  assert.deepEqual(webPage.isPartOf, { '@id': WEBSITE_ID });
  assert.ok(graph.some((n) => n['@type'] === 'BreadcrumbList'));
  // Non-allowlist slug: no FAQPage / ItemList.
  assert.ok(!graph.some((n) => n['@type'] === 'FAQPage'));
  assert.ok(!graph.some((n) => n['@type'] === 'ItemList'));
});

test('ManyChat guide: FAQPage + ItemList kept, ItemList has no isPartOf', () => {
  const result = schema.generateUnifiedArticleGraph({
    ...fixture,
    slug: 'manychat-alternatives-2026-top-tools-by-use-case',
    faqs: [{ question: 'Q?', answer: 'A.' }],
  });
  const graph = result['@graph'];
  const faq = graph.find((n) => n['@type'] === 'FAQPage');
  assert.ok(faq, 'FAQPage present for allowlisted slug');
  assert.equal(faq.mainEntity.length, 1);

  const itemList = graph.find((n) => n['@type'] === 'ItemList');
  assert.ok(itemList, 'ItemList present for allowlisted slug');
  // isPartOf domain is CreativeWork; ItemList is not one (Ahrefs schema error).
  assert.ok(!('isPartOf' in itemList), 'ItemList must not carry isPartOf');
  assert.equal(itemList.numberOfItems, 14);
  assert.equal(itemList.itemListElement.length, 14);
  assert.equal(itemList.itemListElement[13].name, 'Kadenzo');
});

function walk(dir) {
  return fs.readdirSync(path.join(ROOT, dir), { withFileTypes: true }).flatMap((entry) => {
    const rel = path.join(dir, entry.name);
    return entry.isDirectory() ? walk(rel) : [rel];
  });
}

test('source guards: no #author, Person declared only in lib/seo-schema.ts builder', () => {
  const files = [...walk('app'), ...walk('lib')].filter((f) => /\.(js|jsx|ts|tsx)$/.test(f));
  for (const file of files) {
    const src = read(file);
    assert.ok(!src.includes('#author'), `${file} must not reference #author`);
    assert.ok(!/"founder":\s*\{\s*"@type"/.test(src), `${file} nested founder Person`);
    if (file !== 'lib/seo-schema.ts') {
      assert.ok(
        !/["']@type["']:\s*["']Person["']/.test(src),
        `${file} re-declares a Person node; reference ${PERSON_ID} instead`,
      );
    }
  }
});

test('page schema references canonical entities by @id', () => {
  assert.match(read('app/about/page.js'), /"mainEntity": \{ "@id": "https:\/\/whoisalfaz\.me\/#person" \}/);
  assert.ok(!read('app/about/page.js').includes('alumniOf'));
  const editorial = read('app/editorial-policy/page.js');
  assert.match(editorial, /"author": \{ "@id": "https:\/\/whoisalfaz\.me\/#person" \}/);
  assert.match(editorial, /"publisher": \{ "@id": "https:\/\/whoisalfaz\.me\/#organization" \}/);
  assert.match(editorial, /"reviewedBy": \{ "@id": "https:\/\/whoisalfaz\.me\/#person" \}/);
  assert.match(read('app/services/page.js'), /"provider": \{ "@id": "https:\/\/whoisalfaz\.me\/#person" \}/);
  assert.match(read('app/services/[slug]/page.js'), /"provider": \{ "@id": "https:\/\/whoisalfaz\.me\/#person" \}/);
  assert.match(read('app/terms/page.js'), /"publisher": \{ "@id": "https:\/\/whoisalfaz\.me\/#person" \}/);
  const layout = read('app/layout.tsx');
  assert.match(layout, /"@graph": \[getWebSiteNode\(\), getPersonNode\(\), getOrganizationNode\(\)\]/);
});
