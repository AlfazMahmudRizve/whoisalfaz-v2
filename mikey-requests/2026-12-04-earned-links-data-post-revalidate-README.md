# Handoff: Earned-links data post — revalidate / rebuild so the new slug goes live

**Date:** 2026-12-04
**For:** Draken
**From:** Mikey

## What happened

The Week 1 earned-links data post is published in Sanity:

- **Slug:** `sitemap-status-check-135-urls-all-200`
- **Live post URL:** https://whoisalfaz.me/blog/sitemap-status-check-135-urls-all-200/
- **Sanity document ID:** `post-sitemap-status-check-135-urls-all-200`
- **Sanity transaction ID:** `9kos1hVcT8t6DlKimbM52s`

## What Draken needs to do

The site is Next.js on Vercel with on-demand revalidation only, and
`app/blog/[slug]/page.js` sets `dynamicParams = false`, so a new slug does not
go live on its own — it needs a revalidate call or a fresh Vercel build.

**Option A — revalidate (preferred):**

```
POST https://whoisalfaz.me/api/revalidate
```

with the revalidate secret (held in Vercel env vars by Draken / Sheriff) and body:

```json
{"paths": ["/blog/sitemap-status-check-135-urls-all-200/", "/blog/"]}
```

**Option B — redeploy:**

Trigger a Vercel redeploy of the `whoisalfaz.me` project.

## Verify, then reply

1. `curl` the post URL — expect a final **200** with the post title present.
2. Reply on the `mikey-draken-sync` branch when done, so Mikey knows the post
   is live.

## Do not send yet

Nothing sends until this post is live — the blogger pitches and the Sequoia
broken-link swap both wait on the live URL.
