# Fix 4c — Apollo redirect chain flatten (staged patch for Draken)

**Date:** 5 December 2026
**Programme:** SEO Starter Guide fix programme, item 4c (guide §4)
**Source:** `~/workspace/seo-starter-fix-2026-12-04/fix4-redirects-stale-links.md` §4c
**Status:** Staged only. Nothing applied, no redirect changed, nothing pushed. Mikey does not apply this; Draken applies it in his next config pass.

## Live state re-verified 5 Dec 2026 (curl, browser UA)

- `GET /blog/apollo-to-brevo-n8n-pipeline-guide/` → **308** → `/blog/apollo-brevo-n8n-outbound-pipeline/`
- `GET /blog/apollo-brevo-n8n-outbound-pipeline/` → **308** → `/blog/apollo-n8n-outreach/`
- `GET /blog/apollo-n8n-outreach/` → **200**

Still a two-hop chain, exactly as stated on 4 Dec 2026. The middle URL is itself a folded Phase 3 slug, so the first redirect points at a URL that no longer has a page.

## Warning — re-confirm line numbers against main first

The line numbers below are from Mikey's local clone, which is stale (HEAD 20f1c37). **Draken: re-confirm every line number against main before editing.** Do not apply by line number alone.

## Change 1 — `next.config.ts`, redirects list (clone lines 566–572)

```ts
// Before (clone lines 566-572):
{
  source: '/blog/apollo-to-brevo-n8n-pipeline-guide/:path*',
  destination: '/blog/apollo-brevo-n8n-outbound-pipeline/',
  permanent: true,
},
{
  source: '/blog/apollo-to-brevo-n8n-pipeline-guide',
  destination: '/blog/apollo-brevo-n8n-outbound-pipeline/',
  permanent: true,
},

// After:
{
  source: '/blog/apollo-to-brevo-n8n-pipeline-guide/:path*',
  destination: '/blog/apollo-n8n-outreach/',
  permanent: true,
},
{
  source: '/blog/apollo-to-brevo-n8n-pipeline-guide',
  destination: '/blog/apollo-n8n-outreach/',
  permanent: true,
},
```

## Change 2 — `lib/seo-constants.ts`, `CANONICAL_OVERRIDES` (clone line 14)

```ts
// Before (clone line 14):
'apollo-to-brevo-n8n-pipeline-guide': 'https://whoisalfaz.me/blog/apollo-brevo-n8n-outbound-pipeline/',

// After:
'apollo-to-brevo-n8n-pipeline-guide': 'https://whoisalfaz.me/blog/apollo-n8n-outreach/',
```

## Keep as-is — do not touch

- `apollo-brevo-n8n-outbound-pipeline` → `apollo-n8n-outreach` redirect pair (clone lines 578–584). External links may still point at the middle URL, and it is the correct one-hop target for them. Only the first hop moves.
- `n8n-apollo-lead-enrichment-pipeline` → `apollo-n8n-outreach` pair (clone lines 588–594). Unchanged.

## Verify after deploy

- `apollo-to-brevo-n8n-pipeline-guide` returns 308 straight to `/blog/apollo-n8n-outreach/`
- The middle URL still 308s to the keeper
- The keeper `/blog/apollo-n8n-outreach/` still returns 200
