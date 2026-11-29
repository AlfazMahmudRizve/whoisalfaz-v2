# Cannibalisation cleanup — handover (2026-11-29)

Sheriff approved the auditor's resolution plan. This batch resolves the 20
true site-wide splits (Dify 761 impr, Apollo 103, ManyChat LeadConnector 85,
Pinecone 32, Stripe 15, Qdrant 3) plus the one dormant merge.

## 1. Content — 11 staged drafts (Draken publishes)

Each file is a FULL post document (all live fields preserved, real `_id`
included). Publish with the new parameterised script — dry-run first:

```
node scripts/updatePost.js <slug> mikey-requests/2026-11-29-cannibalisation-<slug>.json --dry-run
node scripts/updatePost.js <slug> mikey-requests/2026-11-29-cannibalisation-<slug>.json
```

Then `node scripts/triggerRevalidate.js /blog/<slug>/ /blog/ /` per the SOP.

| # | File (slug) | Change |
|---|---|---|
| 1 | dify-ai-workflow-orchestration-vs-n8n-ai-agent-nodes | 400+ → 1,000+ native nodes / 2,000+ integrations (3 spots); pointer to architecture page |
| 2 | dify-workflow-to-python-agent-export-guide | New section: difyctl, .ifpkg packages, what YAML leaves behind |
| 3 | dify-vs-n8n-architecture | Pointer to comparison page (mermaid diagram already present, none added); seoDescription completed (was truncated mid-sentence) |
| 4 | n8n-apollo-lead-enrichment-pipeline | New section: Apollo vs n8n — different jobs, often used together |
| 5 | manychat-to-n8n-integration-lead-scoring | New section: syncing leads to LeadConnector (GoHighLevel); FAQ pointer |
| 6 | manychat-alternatives-2026-top-tools-by-use-case | Link to the ManyChat–n8n guide in the LeadConnector pattern section; description + seoDescription completed (were truncated mid-sentence) |
| 7 | pinecone-vs-qdrant-n8n-rag-comparison | Benchmark cross-link in the direct answer |
| 8 | pinecone-vs-qdrant-vultr-benchmark | RAG cross-link in the intro |
| 9 | pinecone-serverless-vs-qdrant-vultr-latency-benchmark | Namespaces FAQ answer moved in verbatim (the merge content) |
| 10 | building-multi-tenant-vector-search-n8n-qdrant | Related link to the schema page |
| 11 | n8n-multi-tenant-vector-schema | Related link to the blueprint page; description completed (was truncated mid-sentence) |

Do NOT delete the `pinecone-namespaces-vs-qdrant-payload-filters-comparison`
post from Sanity. September pattern: override + 301, no deletion.

### Metadata — what changed in this batch (and what did not)

The drafts preserve current live metadata exactly, except the 3
description completions in rows 3, 6, and 11 above. The live values were
truncated mid-sentence, so the drafts complete them (all ≤155 chars, no
new claims, no invented prices):

- dify-vs-n8n-architecture: seoDescription completed (was ending
  "...API throughput, and.").
- manychat-alternatives-2026-top-tools-by-use-case: description +
  seoDescription completed (were ending "...Botpress, and.").
- n8n-multi-tenant-vector-schema: description completed (was ending
  "...and automated tenant."; the live wording "automated tenant
  offboarding" is kept, in a shortened complete sentence).

No other metadata changes in this batch. In particular the
manychat-to-n8n title "[2026 Blueprint]" is already the live title — it
was NOT renamed here. If you compare these drafts against
data/all_sanity_posts_full.json in the repo, that snapshot is stale: 9 of
the 11 drafts differ from it in metadata and 2 posts are absent from it
entirely. Those are live-site edits that predate this batch. Compare
against the fresh live pull (~/workspace/gsc-gap/sanity-posts-cannib.json,
29 Nov) instead — the drafts match it exactly apart from the 3 fixes
above.

## 2. Code — this branch (reviewing coder reviews first, then Draken merges)

- `lib/seo-constants.ts`: 3 new CANONICAL_OVERRIDES (Stripe duplicate,
  CRAG duplicate, namespaces → serverless benchmark). Sitemap exclusion is
  automatic via NON_CANONICAL_SLUGS.
- `next.config.ts`: 1 new 301 pair (namespaces → serverless benchmark).
  Stripe/CRAG 301s already existed and were not duplicated.
- `app/sitemap.ts`: core + service `lastModified` bumped to 2026-11-29.

Checks run 29 Nov: `npx tsc --noEmit` clean; eslint 0 errors on touched
files; `next build` exit 0 (with public NEXT_PUBLIC_SANITY_PROJECT_ID);
all 14 test files pass individually. Note: `node --test tests/` as a
directory fails identically on pristine main — pre-existing runner issue,
not this change. Build output verified: prerendered sitemap lists 0 of the
3 retired slugs; all 3 canonical targets present; both namespaces redirect
rules in routes-manifest.json.

## 3. Review gate — updatePost.js

`scripts/updatePost.js` is NEW and UNREVIEWED. It must be reviewed by the
reviewing coder before Draken runs it. It refuses to create posts, resolves
the real `_id` by slug, refuses on `_id` mismatch or dropped fields (a
null-valued draft field counts as dropped when the live value is non-null),
and refuses drafts that introduce banned page words (checked across title,
description, seoTitle, seoDescription, and body). It needs SANITY_API_TOKEN
(or SANITY_WRITE_TOKEN) in .env.local, which only Draken holds.
