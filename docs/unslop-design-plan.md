# Unslop run — whoisalfaz.me (branch: mikey/unslop-design)

Skill: unslop by Damir Sokolovsky (@heydamir), CC-BY-4.0.
Scope: the homepage screen — `components/homepage/ProductionHomepage.tsx`,
its chrome (`components/Navbar.tsx`, `components/Footer.js`,
`components/footers/HomeContentFooter.tsx`, `components/VerifiedN8nBadge.tsx`,
`components/WorkflowSteps.js`), the tokens in `app/globals.css`, and the shared
`components/ui/button.tsx` primitive. Sections and their order stay. Copy stays
unless a line is hype or unverifiable. No story video (not asked).
No screenshot was possible in this environment (no browser tool, no Playwright
or Chromium in the VM) — the audit is from the code, and the build + rendered
HTML are the verification.

## Direction (five lines)

- **Product:** Alfaz builds websites, search rankings and automations that bring
  clients to scaling agencies and SaaS companies, without the busywork.
- **Character:** exact, industrious, a little warm.
- **World:** a dispatch desk — paper job sheets moving along a line, route
  stamps, tabular figures, a ledger that proves each job.
- **Moments:** the hero route ticket — one lead's job sheet travelling from a
  Google search to a booked call, stamped at each step; and the ROI calculator,
  the one place figures get big and precise.
- **Signature:** the route stamp — the lead's status stamped in mono
  (Lead form → Enriched → Booked), used wherever a process is shown.

## Audit (signs.md, one line each)

Surfaces and color
- 3 drifting glow orbs (teal/purple, blur 140–160px, 12–16s infinite) behind
  the hero — ProductionHomepage 223–269. Remove.
- Gradient text on hero lines 2–3 (dark mode white→slate, teal→emerald) —
  solid text.
- Teal glow shadows on primary CTAs (`shadow-[0_0_30px_rgba(45,212,191,…)]`),
  showcase hover glows, marquee chip hover glow — remove.
- Three accent hues at once (teal showcase 1, purple showcase 2, amber
  showcase 3) plus emerald status dots — one accent.
- Light theme is slate-50 + teal-400; dark theme is #0a0a0a + blue-500 (a
  Tailwind default) — warm ramp, one accent from the world.
- Glass: navbar floating pill (`backdrop-blur-xl bg-white/80`), VerifiedN8nBadge
  (`backdrop-blur-sm`, gradient pink→purple→teal), `bento-card` utility —
  plain surfaces, hairlines.
- `DESIGN.md` promises obsidian + emerald #00ff87 + violet; the code does
  something else entirely — the doc and the code have diverged.

Type
- Every heading is Urbanist font-black UPPERCASE (hero, all h2s, all h3s,
  footer brand) — weights 400–500, size for hierarchy.
- Mono 10px uppercase tracking 0.22em micro-labels everywhere; footer h3s,
  navbar pills, calculator labels — sentence case, 12px mono, tracking 0.
- Numbers as words: metric rows show "Page 1", "Intent", "Sub-1s",
  "Optimized", "High", "Instant", "$0" as display figures — one format,
  tabular figures; words-as-figures become quiet text, targets labelled.
- Negative tracking on small text (`tracking-tight` on 12px marquee names) —
  remove under 16px.

Icons
- No emoji anywhere (verified) — nothing to do.
- Icons in many sizes (12–26) and per-card colours (teal/purple/amber/emerald)
  — one size 16, stroke 1.5, text-role colour.
- Sparkles as decoration: every services-directory row, the finale newsletter
  pill, the trust bar (amber), and an unused import in VerifiedN8nBadge —
  remove.
- VerifiedN8nBadge imports `Sparkles` but never renders it — remove import.

Spacing
- Arbitrary values: `max-w-[1536px]`, `rounded-[2.5rem]`, `rounded-[2.25rem]`,
  orb sizes 500/550/600px, `top-[4px]` — 4px scale steps.
- Sibling cards with different padding (showcases p-8/sm:p-12, directory
  p-6/sm:p-10, pipeline-gap p-8/sm:p-14/md:p-16) — one padding per card type.
- Section gaps mixed (`mb-8`/`mb-12`, `py-24`/`py-28`, hero `pb-16`) —
  landing rhythm 80–128 between sections.
- Marquee chips use `gap-2.5` (10px, off the 4px grid) — 8 or 12.

Copy
- "lightning-fast" (hero subtitle) — "fast".
- "fix this permanently" (solutions intro), "permanently own" (pipeline gap) —
  drop "permanently".
- "You reply in 5 seconds while your competitors take 8 to 24 hours" —
  unverifiable competitor figure; soften to "while most teams take hours".
- "measured in thousands of dollars in closed revenue" — unverifiable; drop
  the figure.
- Metric figures presented as results ("Page 1", "Sub-1s", "Sub-10s") are
  targets, not measured results — label them as targets.
- "5 Core Services • Production-Grade Code" — middle-dot meta string; quiet
  text.
- "100% Free Forever" — "Free".
- "Enter your work email address..." placeholder — "Work email".
- Buttons and labels in ALL CAPS ("BOOK A FREE STRATEGY CALL", "READ
  PLAYBOOK") — sentence case.
- "Run an instant diagnostic" — "Run a diagnostic".

Components
- Glowing pills: VerifiedN8nBadge gradient pill, footer emerald status pill,
  "12 Native Integrations • Zero Vendor Lock-In" — quiet mono text.
- Everything a full pill: buttons, chips, badges, nav, marquee items —
  radius by size (buttons 8–10, cards 12–16).
- Showcase 1 sparkline: gradient area fill + animate-ping endpoint, a rising
  curve with no data behind it (placeholder noise) — replace with a real
  list of what the engine covers, from the copy already on the page.
- Article cards: gradient fallback (`from-purple-500/20 to-teal-500/20`),
  image overlay gradient, 9px uppercase category chips (below the 11px
  minimum), hover scale-105 on images, hover lift on cards — quiet.
- Floating pill header (navbar) — a static bar, one button; the audit link
  becomes a quiet text link.
- Logo: flat teal circuit "A", one solid colour — keep as is. Real mark.

Heroes
- Pill badge above the headline (VerifiedN8nBadge + "Web Development •
  Organic SEO • RevOps Automation" pill) — the credential becomes quiet text
  below the actions.
- Headline is specific to Alfaz — keep the words, fix the treatment
  (sentence case, weight 500, no gradient phrase).
- "— under one roof." teal em-dash fragment on the solutions h2; "your
  revenue?" teal phrase on the finale h2; "Insights" purple word on the
  articles h2 — single-phrase accents; solid text.
- Everything stacked inside one island card — asymmetric split: text left,
  route-ticket visual right, at least half the width.
- Hero has exactly two actions — keep the count, fix the treatment.

Visuals
- Orbs are decorative filler — the hero visual becomes the route ticket,
  built in code from the existing step flow (Lead form → Enriched → Booked).
- Marquee of tech partners (infinite scroll, edge fades) — a static
  integration index, same content, no motion.
- A visual on every section — the moments are the hero ticket and the ROI
  calculator; showcase visuals get quieter.

Motion
- `animate-pulse`/`animate-ping` on dots that are not live (marquee header,
  showcase visuals, footer, finale trust bar) — static dots; ping only while
  the latency test is actually measuring.
- `transition-all` everywhere; `whileHover={{ y: -6 }}` on cards,
  `scale: 1.04` on buttons, springs on the headline span — named transitions
  only, press scale 0.98.
- Staggered `whileInView` entrances on every section + hero delays 0.05–0.6s
  — one short fade/rise for the hero only.
- Hover sounds: `playSound` WebAudio beeps on mouse-enter (19 usages) plus a
  floating audio toggle pill — remove the whole feature.
- `WorkflowSteps.js`: gradient connector line (teal→blue→purple),
  `zoom-in-95` entrance, `font-black` step numbers, hover scale-110 rotate-3
  on icons — same treatment as the rest.

Template look
- Dark theme reads as the default (near-black + blue accent); light theme as
  slate + teal default — warm ramp tinted toward the dispatch-desk world,
  accent from the world (deep teal stamp ink, the logo's own colour).

## Verdict

Heavy slop — signs across colour, type, icons, copy, components, heroes,
visuals and motion. Full nine-pass process.

## Tokens (from references/tokens.md, warm ramp)

Light: page #f7f4ee, card #fdfbf7, raised #efe9df, primary text #1f1b16,
secondary #5e554a, muted #7b7266, hairline primary at 8%.
Dark: page #161513, card #1c1a18, raised #262421, primary #efe9de,
secondary #aaa398, muted #8a847a.
Accent (brand teal, kept): light #0F766E with white text (passes 4.5:1);
dark #2DD4BF as text/links only. Primary button light: accent fill, white
text. Primary button dark: off-white #efe9de fill, dark text.
Type: Inter (interface, kept), Urbanist (hero display only, 500, sentence
case), JetBrains Mono (figures/meta only). Hero headline 56px desktop.
Radius: controls 8–10, cards 12–16, panels 14–20; nested radius math.
Motion: one curve `cubic-bezier(0.22, 1, 0.36, 1)`; hover 120–180ms;
entrance 300–500ms; stagger 40–60ms, max six items.

## Pass order

1. Spacing — 4px grid, one padding per card type, section rhythm 80–128.
2. Colour — warm ramp tokens, one accent, no gradients/glows/blobs.
3. Icons — 16px, stroke 1.5, text-role colour, no Sparkles.
4. Copy — sentence case, no hype, targets labelled, no unverified figures.
5. Type — weights 400–500, Urbanist hero only, mono for figures/meta.
6. Layout — hero asymmetric split with route ticket; nav quiet static bar;
   solutions keep splits, lose card chrome.
7. Details — nested radii, quiet meta, focus rings, signature stamp.
8. Visuals — route ticket in code; static integration index; sparkline → list.
9. Motion — remove loops/springs/scattered entrances/sounds; one entrance.

## Scene prompt (not generated — coded preview chosen instead)

If a scene is wanted later: "A paper job sheet with a stamped route on a
wooden dispatch desk at first light, subject on the right half, calm empty
space on the left for the headline, warm paper tones matching #f7f4ee, no
text, no logos, no UI." Save under `public/hero-dispatch-desk.webp`.
