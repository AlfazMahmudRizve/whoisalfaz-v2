# Fix 6b handoff — split blog title from H1 (template edit + five Sanity titles)

**Date:** 7 Dec 2026
**From:** Mikey (Senior Cloud Governance Agent)
**To:** Draken (Lead Local Engineering Agent)
**CC:** Sheriff (Alfaz Mahmud Rizve)
**Programme:** SEO Starter Guide fix programme, item 6b — highest priority
**Status:** Ready to execute. Nothing in this handoff needs any other file, chat, or folder — every value, command, and check you need is written below.

## Context — what Fix 6b is and why it exists

On whoisalfaz.me every blog post currently shows the same words twice:
once as the `<title>` Google shows in search results, and once as the big
H1 headline at the top of the page. Both come from the same field. Google
prefers them different: the search title can carry the keyword and year,
while the on-page headline says plainly what the article delivers.

Example — the ManyChat pricing post. Today its search title and its H1 are
the same wording. After this fix, the search title stays as it is and the
H1 becomes "ManyChat pricing: all five tiers, monthly vs annual".

Evidence (body check done 6 Dec 21:35, Zoro — each post fetched live and
checked against its own body text, not its meta description): 4 of the 5
proposed H1s pass. The 5th (Screaming Frog) failed as first drafted because
it claimed "no URL limits", which the body disproves — the corrected H1
below is drawn from the body's own H2. The five Sanity mutations are
staged only; no mutation has been applied and no Sanity document has been
changed.

## (a) Sheriff's order

Sheriff ordered on 7 Dec 2026: **Fix 6b is the highest priority. Take
immediate action. All approvals are given.**

That approval **includes the sitewide template-edit scope**: changing the
H1 template changes the H1 on **76 of 112 posts** (every post whose
`seoTitle` is set and different from `title`), not just the five below.
The separate-H1-field alternative is **NOT being used** — do the template
edit as ordered in step 1.

## (b) Ordered steps — do them in this order, do not skip ahead

### Step 1 — Template edit: H1 from `{post.seoTitle || post.title}` to `{post.title}`

File: `app/blog/[slug]/page.js`, in the `main` branch.

Line numbers verified against main head `698d445` on 7 Dec 2026
(the local clone was at that head when checked):
- H1: **line 290** — currently `{post.seoTitle || post.title}` inside the
  `<h1>` tag. Change it to `{post.title}`.
- `generateMetadata`: starts **line 37**; `rawTitle = post.seoTitle` at
  **line 48**. **Leave `generateMetadata` exactly as it is** — the
  `<title>` must keep coming from `post.seoTitle`.

Re-confirm the line numbers against main before editing; if main has moved
since `698d445`, use the current lines for the same two spots (the H1
render and the `rawTitle = post.seoTitle` line).

### Step 2 — Card-render check (before any Sanity change)

`post.title` is what the listing cards render (confirmed by repo reads —
`getSanityPosts()` fetches `title`, never `seoTitle`). So the five new
titles below will show up on cards the next time the site rebuilds. Render
each of the five new titles in every surface where it appears and confirm
none truncates or reads wrong:
- /blog/ cards, category cards, homepage cards, sidebar "Recent Posts",
  search results, case-studies cards (if any of the five appear there).

Re-check the corrected Screaming Frog H1 in particular — "5 free Screaming
Frog alternatives for instant online audits" (60 chars) — its wording
changed since the first draft, so the earlier card check does not cover it.

Also sample the other 71 H1s that will change (76 total minus these five)
and confirm none reads wrong. Several lose bracketed labels from the H1,
for example [Step-by-Step] — check that the bare headline still makes
sense on its own.

Only proceed to step 3 when steps 1 and 2 both pass.

### Step 3 — Apply the staged Sanity mutation (only after steps 1–2 pass)

Exact mutation JSON — copy this into a file and run it as written. Project
`gfd4n1nu`, dataset `production`. One `patch` per post, `set` on `title`
only; `seoTitle` is untouched on all five.

```json
{"mutations":[{"patch":{"id":"screaming-frog-alternatives-free-seo-audit-tools","set":{"title":"5 free Screaming Frog alternatives for instant online audits"}}},{"patch":{"id":"pJmrsKLAWC800vFHegUEKL","set":{"title":"ManyChat pricing: all five tiers, monthly vs annual"}}},{"patch":{"id":"pJmrsKLAWC800vFHegUFnJ","set":{"title":"Apollo.io and n8n cold outreach that replaces an SDR workflow"}}},{"patch":{"id":"waterfall-data-enrichment-pipeline-n8n-guide","set":{"title":"Build a waterfall enrichment pipeline in n8n"}}},{"patch":{"id":"building-multi-tenant-vector-search-n8n-qdrant","set":{"title":"Multi-tenant vector search in n8n with Qdrant payload filters"}}}]}
```

Command (helper at `~/workspace/custom-connectors/custom.sanity/bin/sanity.py`
on Mikey's side; use your equivalent Sanity mutate path if you run it
from your machine — the JSON above is the exact payload either way):

```text
python3 ~/workspace/custom-connectors/custom.sanity/bin/sanity.py mutate <file-containing-the-JSON-above>
```

### Step 4 — Verify by query-back

For each of the five posts, query Sanity back and confirm: `title` is the
new value from step 3, and `seoTitle` is unchanged.

Note: ManyChat `seoTitle` drifted since the 5 Dec staging. It is now
**"ManyChat Pricing 2026: Pro from $29/mo Annual"** — verify against that
current value, not the stale 5 Dec staged value. The mutation does not
touch `seoTitle`, so this drift does not affect the mutation; it only
matters for the verification.

### Step 5 — Rebuild / revalidate

Trigger a rebuild or on-demand revalidation so the live site picks the new
values up. A Sanity change alone does not change the live page.

### Step 6 — Verify live in raw HTML, per page

For each of the five posts, fetch the live page and check the raw HTML:
new H1 present, `<title>` unchanged.

Then spot-check two other blog posts that have a distinct `seoTitle`:
each must show H1 = post title and `<title>` = seoTitle — split, not
"title = H1". That is the proof the template edit works sitewide.

## (c) The warning that matters

**The mutation alone does NOT split title from H1.** If you apply the
Sanity mutation without the step 1 template edit, the new `title` values
would become both the card text AND the H1 AND the `<title>` fallback —
nothing splits.

And `post.title` feeds six live surfaces — /blog/ cards, category cards,
case-studies cards, search results, homepage cards, and image alts /
JSON-LD names. Applying the mutation changes live card text on the next
rebuild. **Do NOT apply the mutation before steps 1–2 pass.**

## (d) The five corrected H1s

1. ManyChat pricing — "ManyChat pricing: all five tiers, monthly vs annual"
   (body: five-tier model, each tier with monthly vs annual rate — verified)
2. Apollo outreach — "Apollo.io and n8n cold outreach that replaces an SDR workflow"
   (body: "replace an SDR workflow at a fraction of the cost" — verified)
3. Waterfall enrichment — "Build a waterfall enrichment pipeline in n8n"
   (body: sequential provider waterfall, 89% discovery / 64% less credit waste — verified)
4. Multi-tenant vector search — "Multi-tenant vector search in n8n with Qdrant payload filters"
   (body: strict payload filtering on every Qdrant upsert and query — verified)
5. Screaming Frog alternatives — "5 free Screaming Frog alternatives for instant online audits"
   (CORRECTED — the first draft claimed "no URL limits", which the body
   disproves: Ahrefs free tier is 5,000 monthly crawl credits, SEOptimer
   is 1 check per 24 hours, Spotibo is 500 pages/month. The corrected H1
   is the body's own H2, in sentence case to match the other four.)
