# Fix 6 — Footer aria-labels + H1 template change (Draken handoff)

**Date:** 5 December 2026
**Programme:** SEO Starter Guide fix programme, item 6 (guide §5, §6), Sheriff's priority-1 order
**From:** Mikey
**For:** Draken — apply in your next template pass, re-confirming line numbers against main first.
**Status:** Staged only. Nothing applied, nothing pushed. Live re-verification 5 Dec 2026 confirms both items are still as stated in the 4 Dec brief (`~/workspace/seo-starter-fix-2026-12-04/fix6-anchors-titles.md`).

> Note on line numbers: the clone in `~/workspace/whoisalfaz-v2` is stale. Line numbers below are from the clone as read on 5 Dec 2026. Re-confirm them against main before editing.

## Live re-verification (5 Dec 2026, curl, browser UA)

- Homepage `https://whoisalfaz.me/` returned 200. All five footer social icon links still have only a `title` attribute and an SVG icon — no `aria-label`, no text. Still as stated.
- All five top pages returned 200 and still have `<title>` byte-identical to `<h1>`. Still as stated. (Titles: Screaming Frog "Best Screaming Frog Alternative: 5 Free Tools [2026]", ManyChat "ManyChat Pricing [2026]: Pro, WhatsApp & SMS Fees", Apollo "[Step-by-Step] Apollo.io & n8n AI Cold Outreach in 2026", Waterfall "Waterfall Data Enrichment: n8n, Apollo & Lusha [2026]", Qdrant "[2026 Blueprint] Multi-Tenant Vector Search with Qdrant".)

## 6a. Footer social links — add aria-label (one template change, sitewide)

**File:** `components/Footer.js`, "Connect & Social" block, clone lines ~95–135.

Each of the five links keeps its existing `title` attribute (it drives the hover tooltip). Add an `aria-label` with the same value so each link gets an accessible name. The live HTML shows the same five links with `title` and no `aria-label`:

| Link | Clone line | Current markup (clone) | Change |
|---|---|---|---|
| LinkedIn `https://www.linkedin.com/in/alfaz-mahmud-rizve/` | ~95 | `<a ... title="LinkedIn">` | Add `aria-label="LinkedIn"` |
| YouTube `https://www.youtube.com/@whoisalfazz` | ~104 | `<a ... title="YouTube">` | Add `aria-label="YouTube"` |
| Instagram `https://www.instagram.com/whois.alfaz/` | ~113 | `<a ... title="Instagram">` | Add `aria-label="Instagram"` |
| Facebook `https://facebook.com/alfazmahmudrizve` | ~122 | `<a ... title="Facebook">` | Add `aria-label="Facebook"` |
| Email `mailto:contact@whoisalfaz.me` | ~129 | `<a ... title="Email Directly">` | Add `aria-label="Email Directly"` |

Example (LinkedIn, clone line ~95):

```jsx
<a
  href="https://www.linkedin.com/in/alfaz-mahmud-rizve/"
  target="_blank"
  rel="noopener noreferrer"
  className="w-10 h-10 rounded-xl ..."
  title="LinkedIn"
  aria-label="LinkedIn"
>
```

Apply the same one-attribute addition to the other four links. No other change in the footer.

**Verify after deploy:** fetch the homepage raw HTML and confirm each of the five footer icon links carries its `aria-label`; the `title` attributes are still there.

## 6b. H1 template change — render post.title, not seoTitle

**File:** `app/blog/[slug]/page.js`, clone lines 289–291. `generateMetadata` (starts line 37 in the clone) is unchanged — it keeps rendering the `<title>` from `post.seoTitle` with its existing suffix and truncate rules.

```jsx
// Before (clone lines 289–291):
<h1 className="text-4xl md:text-5xl lg:text-6xl font-black ... uppercase text-balance">
  {post.seoTitle || post.title}
</h1>

// After:
<h1 className="text-4xl md:text-5xl lg:text-6xl font-black ... uppercase text-balance">
  {post.title}
</h1>
```

This change on its own does not split anything until the Sanity values change: the five staged Sanity title values are in `~/workspace/seo-starter-fix-2026-12-04/fix6-sanity-title-mutations.md` (staged only, not applied). The Sanity values and this template change land together.

### Card-render flag — check before applying

`post.title` also feeds listing cards and other surfaces that read `getSanityPosts()`. Changing the five `post.title` values changes card text too. Please check the card render with the new titles before applying:

- Screaming Frog: "5 free Screaming Frog alternatives with no URL limits"
- ManyChat: "ManyChat pricing: all five tiers, monthly vs annual"
- Apollo: "Apollo.io and n8n cold outreach that replaces an SDR workflow"
- Waterfall: "Build a waterfall enrichment pipeline in n8n"
- Qdrant: "Multi-tenant vector search in n8n with Qdrant payload filters"

If the card change is not wanted, the alternative is a separate H1 field in Sanity instead of reusing `title` — say so and the staged mutation will be reworked rather than applied. Either way the split applies to these five pages only; no bulk retitle.

Also outstanding before the Sanity values go in: Mikey checks each proposed H1 against its page body. The mutation stays staged until that check and this card-render check are both done.

**Verify after deploy:** each of the five pages shows the new H1 in raw HTML while the `<title>` is unchanged; a fresh sample of two other posts still shows title = H1 (expected — only the five were split).

## Out of scope for this handoff

- The 5 unlocated Semrush E4 links (urbancafe ×1, `/go/vultr-promo` ×2, `/services/` ×2) stay open, not closed. They need the Semrush page list or a fresh full crawl to locate; they are not claimed fixed.
- No Sanity data change is included here — the mutation file is staged only.
