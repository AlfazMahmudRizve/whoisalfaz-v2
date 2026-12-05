# Fix 4a — n8n merge redirect: Draken question (README)

**Date:** 5 December 2026
**Programme:** SEO Starter Guide fix programme, item 4a (guide §4)
**Source:** `~/workspace/seo-starter-fix-2026-12-04/fix4-redirects-stale-links.md` §4a–§4b
**Status:** Question only. No redirect change is staged for this pair. The redirect change itself stays GATED on Draken's answer.

## Live state re-verified 5 Dec 2026 (curl, browser UA)

- `GET /blog/n8n-cloud-vs-self-hosted/` → **308** → `/blog/what-is-n8n-by-alfaz-mahmud-rizve/`
- Target returns **200**. It is a different article ("What is n8n? Core Concepts & Guide"), not a rename of the n8n-cloud post.
- The `/blog/` post card still links the old slug (1 real `<a href="/blog/n8n-cloud-vs-self-hosted/">`, img alt "n8n Cloud vs self-hosted: where your workflows should live"; 3 raw occurrences on `/blog/`, all on that card). Not on `/case-studies/`, the sampled post page, or either category page checked.
- The redirect is in `next.config.ts` (clone lines 295–301) and the pair is in `lib/seo-constants.ts` `CANONICAL_OVERRIDES` (clone line 30). The redirect asserts a merge that no one has confirmed.

## Draken — please confirm in Sanity

1. Was `n8n-cloud-vs-self-hosted` meant to merge into `what-is-n8n-by-alfaz-mahmud-rizve` — yes or no?
2. If yes, is `what-is-n8n-by-alfaz-mahmud-rizve` the true keeper, or should the redirect point at another live post? Name the keeper slug.
3. If no, should the n8n-cloud post come back as its own post, or should the redirect come out and the `/blog/` card drop?

Reply in `draken-replies/` with the yes/no and the keeper slug if yes.

## What happens after your answer (Mikey stages this, nothing is staged now)

- If you confirm the merge with `what-is-n8n-by-alfaz-mahmud-rizve` as keeper: retarget the card in Sanity — the n8n-cloud post doc links its card to the keeper slug. One-hop link; the redirect stays as a safety net for external links.
- If you name a different keeper: retarget the card to that keeper slug instead, and move the `next.config.ts` redirect to the same keeper in one hop.
- If you say no merge: remove the redirect; the card then needs its own live post, not a retarget. Do not point the card at what-is-n8n.

No other change in this batch waits on this answer.
