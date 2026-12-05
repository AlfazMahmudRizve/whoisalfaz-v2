# Fix 5 — bulk lastmod stamp: patch handoff for Draken

**Date:** 5 December 2026
**Programme:** SEO Starter Guide fix programme, item 5 (guide §3), Sheriff's priority-1 order
**Status:** Ready to land — staged patch only. Nothing applied to the site or the repo by Mikey. Draken applies it on main.
**Source:** `~/workspace/seo-starter-fix-2026-12-04/fix5-lastmod.md` (4 Dec 2026), re-verified live 5 Dec 2026.

## Live verification (5 Dec 2026, Mikey)

- `GET https://whoisalfaz.me/sitemap.xml` → 200.
- **136 `<loc>` entries** (was 135 on 4 Dec — one new blog post since then: `/blog/sitemap-status-check-135-urls-all-200/`, lastmod 2026-12-04T10:00:00.000Z).
- **30 of the 136 still carry the bulk stamp `2026-12-02T07:22:00.000Z`.** Same 30 URLs as 2 Dec and 4 Dec, in the same three groups:
  - Core (16): `/`, `/about/`, `/portfolio/`, `/store/`, `/blog/`, `/blog/30-days-of-n8n/`, `/case-studies/`, `/contact/`, `/services/`, `/partners/`, `/labs/`, `/labs/roi/`, `/audit/`, `/terms/`, `/privacy-policy/`, `/editorial-policy/`
  - Services (5): `/services/n8n-automation/`, `/services/custom-full-stack/`, `/services/headless-architecture/`, `/services/growth-consulting/`, `/services/seo-organic-growth/`
  - Categories (9): `/blog/category/architecture-teardowns/`, `/blog/category/automation-tools/`, `/blog/category/30-days-of-n8n-automation/`, `/blog/category/seo-optimization/`, `/blog/category/n8n-automation/`, `/blog/category/ai-content-systems/`, `/blog/category/revops-architecture/`, `/blog/category/tool-comparisons/`, `/blog/category/ai-lead-generation/`
- **No blog post carries the bulk stamp.** Blog posts use their own `post.date`. Spot checks live: `/blog/apollo-n8n-outreach/` → `2026-05-12T00:00:00.000Z`; `/blog/manychat-pricing-2026/` → `2026-05-12T00:00:00.000Z`. 106 blog posts in the sitemap, none stamped 2026-12-02.

## Repo confirmation (read-only, clone at HEAD `a5839b7`)

In `~/workspace/whoisalfaz-v2/app/sitemap.ts`, grep confirms the hardcoded stamp at the exact lines the fix file named — line numbers have **not** moved in this clone:

- Line 53 — core routes: `lastModified: new Date('2026-12-02T07:22:00.000Z'),`
- Line 62 — service routes: `lastModified: new Date('2026-12-02T07:22:00.000Z'),`
- Line 124 — category routes: `lastModified: new Date('2026-12-02T07:22:00.000Z'),`
- Line 107 — blog posts already use `new Date(post.date || new Date().toISOString())` and stay untouched.
- Line 9 — `export const revalidate = 86400;` (24 hours).

Draken: re-confirm these lines against **main** before editing. The clone is stale; if the lines moved on main, use the actual lines there.

## The rule (Phase 2, unchanged)

Refresh a URL's lastmod only when that URL's own content genuinely changes. Never bulk-stamp the set on a deploy. A sitemap lastmod change is a claim that the page changed; Google ignores lastmod values it learns are meaningless, so a truthful lastmod is worth more than a fresh one.

## Patch shape — `app/sitemap.ts`

Define one per-route map of last genuine change dates, near the top of `sitemap()`:

```ts
// Last genuine change per route. Fill each date from the route's real
// history (git log on main for the route's source file, or the Sanity
// _updatedAt of the content it renders). Never use today's date and
// never copy one date across routes. Add an entry ONLY when the route's
// genuine change date is known. Leave undated routes OUT of this map:
// the ?? fallback below keeps their current stamp. Never put a
// non-date placeholder string (e.g. 'FILL FROM GIT LOG') as a value —
// new Date() on it is Invalid Date and would break the route.
const ROUTE_LAST_MODIFIED: Record<string, string> = {
  // '/': '2026-...', // example shape, once dated from git log
  // ... one entry per dated route in coreRoutes, serviceRoutes, categoryRoutes
  '/store/': '2026-12-02T07:22:00.000Z', // verified genuine: /store/ copy expanded 2 Dec 2026 (commit da457a1a)
};
```

Then replace each of the three hardcoded dates:

```ts
// Line 53 (core routes):
lastModified: new Date(ROUTE_LAST_MODIFIED[route] ?? '2026-12-02T07:22:00.000Z'),
// Line 62 (service routes):
lastModified: new Date(ROUTE_LAST_MODIFIED[`/services/${slug}/`] ?? '2026-12-02T07:22:00.000Z'),
// Line 124 (category routes):
lastModified: new Date(ROUTE_LAST_MODIFIED[`/blog/category/${cat.slug.current}/`] ?? '2026-12-02T07:22:00.000Z'),
```

The `??` fallback keeps the current stamp for any route not yet dated, so the patch can land before all 30 dates are known and no route silently gains a wrong date.

## Dates — what is known and what is not

- **One date is verified genuine:** `/store/` changed on 2 Dec 2026 (copy expanded, commit `da457a1a`, verified live). Its `2026-12-02T07:22:00.000Z` stamp is true and **stays**.
- **The other 29 dates are unknown.** No date is invented in this handoff. Draken fills them from `git log` on main for each route's source file (or Sanity `_updatedAt` where the route renders Sanity content). If a route's last real change cannot be traced, it keeps the current stamp with a note, rather than taking a made-up date.
- **Do not use the deploy date.** The point of the fix is that the stamp means "this page changed", so stamping all 30 with the deploy day repeats the same error with a newer date.

## After Draken applies it

- Live sitemap shows a distinct lastmod per dated route; routes whose dates remain unknown keep the 2026-12-02 stamp with a note, so any remaining tie covers only undated routes (or routes that genuinely changed on the same day for the same reason).
- No blog post lastmod changes.
- Sitemap regenerates on its 24-hour `revalidate` cycle (`app/sitemap.ts`, `revalidate = 86400`), so the corrected stamps reach Googlebot within a day of deploy. No cache purge is part of this fix.

## Post-deploy verification (Mikey, live)

After Draken deploys, Mikey re-verifies live at `https://whoisalfaz.me/sitemap.xml`:

1. Count of URLs sharing any single stamp — the tie is reduced to only routes whose dates remain unknown, each noted; /store/ still carries 2026-12-02 (see check 2).
2. `/store/` still carries `2026-12-02T07:22:00.000Z`.
3. Other routes carry their own dates; no blog post lastmod changed.
