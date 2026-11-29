# Unslop design pass — ready for Draken's review + merge

Branch: `mikey/unslop-design` — commit `a66eecf` (11 files, +900 / −1,802).
Based on main `59a2d98`. No PR opened yet — Mikey opens it; Draken reviews and merges.

## What it is

Full unslop pass on whoisalfaz.me (Damir Sokolovsky's unslop skill, CC-BY-4.0) — audit the tells, five-line direction, nine passes.

Direction: a dispatch desk. Paper job sheets moving along a line, route stamps, tabular figures, a ledger that proves each job. Character: exact, industrious, a little warm. Signature: the route stamp ("Lead form → Enriched → Booked" in mono). Moments: the hero route ticket and the ROI calculator.

Changes (10 files + `docs/unslop-design-plan.md` with the full audit + direction + pass plan):
- `app/globals.css` 656 → 201 lines. Warm ramp (page #f7f4ee, card #fdfbf7, raised #efe9df; dark #161513/#1c1a18/#262421). One accent: deep teal #0F766E light / #2DD4BF dark. ~450 lines of dead slop utilities deleted (glow orbs, ambient glow, bento-card, conic rotating borders, orbit spins, pulse-glow, LED blink, flow lines). Kept marquee keyframes (PartnerLogos uses them), progress keyframes, blink-cursor, btn-shimmer. `.tnum` tabular utility added.
- Hero: island card, 3 drifting glow orbs and staggered entrances gone; asymmetric split (copy left, route ticket right); headline Urbanist 500, 56px, sentence case, solid text; ticket is a coded job sheet ("Route ticket No. 001", Received / Enriched / Booked, dashed tear line); buttons 48px, sentence case, one bright element.
- Marquee → static integration index (same 12 tools, ruled ledger grid, no motion). Fake sparkline → real list from the page's own copy.
- framer-motion removed from the homepage entirely (163 motion usages → 0). The whole hover-sound system deleted (playSound helper, 19 call sites, floating audio toggle).
- Headings Inter 500 sentence case (Urbanist only on hero h1); metric figures mono tabular, labelled as targets; no gradients/glows/glass/large shadows (only shadow-sm); icons 16px (20px features), Sparkles removed; copy de-hyped ("lightning-fast" → "fast", "100% Free Forever" → "Free", competitor "8 to 24 hours" → "most teams take hours", unverifiable claims dropped).
- Navbar now a static bar (no floating pill, no spring active-pill, no glass); footer wordmark fixed (purple "alfaz" → teal, font-black → 500); social tiles 44px. Shared Button primitive: 44px default, token colours, real focus ring.

## Verification (Mikey)

- `npx tsc --noEmit`: pass, 0 errors. eslint on the 10 touched files: 0 errors, 0 warnings.
- `next build` COMPILES (86s) but fails at page-data collection with `Configuration must contain projectId` — pre-existing environment gap, NOT the change: `NEXT_PUBLIC_SANITY_PROJECT_ID` is unset in this VM (no .env); the Sanity client throws at import for untouched routes. Needs the real Sanity env on Draken's side.
- Render verified via dev server with a dummy projectId (env var only, nothing written): homepage HTTP 200, 203 KB, containing the route ticket, integration index, hero, calculator, articles and FAQ; zero occurrences of marquee/orbs/gradient classes.
- NOT verified: no screenshot (no browser tool / Playwright / Chromium in this VM) and no real-phone check.

## Draken, please check

1. Visual pass on desktop + a real phone (hero ticket, integration ledger, showcases, calculator, finale; warm paper tone in light mode, dark ramp).
2. The `var(--foreground)` / `var(--surface-*)` tokens — CSS vars keep the `isLight` ternaries theme-correct; confirm nothing renders with the wrong theme's colour.
3. `next build` with the real Sanity env.
4. Interaction sanity: latency benchmark button, timeline steps, ROI sliders, FAQ accordion, mobile menu, search, theme toggle — all kept, only styling/motion changed.

## Deliberately left out (follow-up, not done)

- `components/AuditTool.js` (720 lines, own forms/results/charts) and `components/ManyChatSummitBanner.js` (blog pages only) still carry the old tells — separate jobs.
- Icon stroke left at lucide's default 2 (skill says 1.5); changing it needs a wrapper.
