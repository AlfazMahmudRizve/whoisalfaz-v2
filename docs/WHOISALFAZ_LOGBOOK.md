# WhoisAlfaz Master Operational Logbook

**Entity:** Alfaz Mahmud Rizve (`https://whoisalfaz.me`)  
**Role:** GTM & RevOps Architect  
**Architecture:** Next.js 15, Tailwind CSS, Vercel Edge, Sanity CMS  
**Logbook Scope:** Exclusively for `whoisalfaz.me` brand authority, commercial services, n8n blog playbooks, Knowledge Graph entity citations, and personal profile backlinks. Never pollute with client-specific campaign work.

---

## 1. Executive Summary & Brand Inventory

* **Production URL:** `https://whoisalfaz.me/`
* **Commercial Services Live:**
  * `/services/n8n-automation`
  * `/services/custom-full-stack`
  * `/services/headless-architecture`
  * `/services/growth-consulting`
  * `/services/seo-organic-growth`
* **Official Profiles & Channels:**
  * **GitHub:** `https://github.com/AlfazMahmudRizve`
  * **LinkedIn:** `https://www.linkedin.com/in/alfaz-mahmud-rizve/`
  * **X (Twitter):** `https://x.com/whois_alfaz`
  * **YouTube (GTM & Automation):** `https://www.youtube.com/@whoisalfazz`
  * **YouTube (Product Reviews):** `https://www.youtube.com/@alfazreviews`
  * **TikTok (Tech Reviews):** `https://www.tiktok.com/@alfaz.tech.product`
  * **n8n Creator:** `https://n8n.io/creators/whoisalfaz/`
  * **Dev.to:** `https://dev.to/alfazreviews`
  * **Peerlist:** `https://peerlist.io/alfazreviews`

---

## 2. Profile & Entity Backlink Inventory

| Platform | Profile URL | Target URL | Rel Attribute | Status | Date Verified |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Peerlist** | `https://peerlist.io/alfazreviews` | `https://whoisalfaz.me/?ref=peerlist` | `rel="noreferrer nofollow ugc"` | **Live** | 2026-11-06 |
| **Dev.to** | `https://dev.to/alfazreviews` | `https://whoisalfaz.me` | `rel="noopener me ugc"` | **Live** (Brand profile link) | 2026-11-06 |
| **GitHub** | `https://github.com/AlfazMahmudRizve` | `https://whoisalfaz.me/` | Dofollow | **Live** | Active |
| **LinkedIn** | `https://www.linkedin.com/in/alfaz-mahmud-rizve/` | `https://whoisalfaz.me/` | Nofollow / Redirect | **Live** | Active |
| **X** | `https://x.com/whois_alfaz` | `https://whoisalfaz.me/` | `t.co` redirect (Nofollow) | **Live** | Active |
| **Krafera Gumroad** | `https://krafera.gumroad.com/l/pbeqo` | `https://whoisalfaz.me/blog/how-to-upgrade-to-n8n-3-without-breaking-workflows/` | Dofollow (DR 91) | **Live** | 2026-11-05 |
| **Hashnode** | `https://hashnode.com/@alfazreviews` | `https://whoisalfaz.me` | `rel="noopener noreferrer nofollow ugc"` | **Live** (Brand profile link) | 2026-11-06 |
| **Quora** | `https://www.quora.com/profile/Alfaz-Mahmud-Rizve` | `https://whoisalfaz.me` (in bio) | Nofollow / Entity | **Live** (Brand profile) | 2026-11-06 |
| **Contra** | `https://contra.com/alfazreviews` | `https://whoisalfaz.me` | `rel="noopener noreferrer nofollow ugc"` | **Live** (Creator profile) | 2026-11-06 |


---

## 3. Profile & Entity Audit Milestones (2026-11-07)

* **Dev.to Profile Verified (`https://dev.to/alfazreviews`):**
  - **Avatar & Persona:** Official grey-suit profile photo live.
  - **Unified Bio & Work:** *"SEO Lead & QA Architect at TempMail10min | Built whoisalfaz.me & fasttools.me"*.
  - **Backlink Verification:** Renders `<a href="https://whoisalfaz.me" target="_blank" rel="noopener me ugc">` (`rel="me"` provides semantic Schema identity linking to Google Knowledge Graph).
  - **Published Articles:** 2 active technical trend articles with pure Dofollow in-body PageRank links.

* **Hashnode Profile Verified (`https://hashnode.com/@alfazreviews`):**
  - **Avatar & Persona:** Official grey-suit profile photo live.
  - **Unified Bio & Website:** Core bio, primary website button points directly to `https://whoisalfaz.me`.
  - **Published Articles:** 2 active syndication articles with full cross-domain canonical attributes.

* **Quora Profile Verified (`https://www.quora.com/profile/Alfaz-Mahmud-Rizve`):**
  - **Avatar & Persona:** Official grey-suit profile photo uploaded by Alfaz, rendering on profile and live answers.
  - **Answers Live:** 2 high-authority Q&A answers published.
  - **Strict Policy Note:** 2 consecutive answers contain outbound links. Next 4 answers must be pure zero-link answers to maintain the strict 5:1 anti-spam ratio.

---

## 4. Content Publishes (2026-12-06)

* **n8n 3.0 stable review published (`https://whoisalfaz.me/blog/n8n-3-stable-review/`):**
  - **Title:** "n8n 3.0 stable is out — what changed for your workflows" (55 chars). Sanity doc `post-n8n-3-stable-review`, QA PASS 6 Dec (facts verified live, links 200, disclosure present, no banned words).
  - **Cover:** Generated + uploaded to Sanity as the post's `image` field.
  - **Publish route:** Sanity publish by Mikey, Vercel rebuild triggered by a push to `main` (GitHub connector, Sheriff-approved per push) — Draken rebuild not needed for this one.

* **Fix 3 revalidation + earned-links data post build trigger (6 Dec 2026, ~21:35 +06):**
  - **Purpose:** one Vercel rebuild to make two Sanity changes live — the Fix 3 retagging (30 posts, categories to 10/8/8/6/7/7) and the earned-links data post (slug sitemap-status-check-135-urls-all-200, in Sanity since 4 Dec, still 404). Both need a fresh build; this push triggers it via the proven GitHub route (Sheriff-approved per push).
  - **Draken fixes verified live by Mikey 6 Dec evening (commit b9da0bf):** Fix 4c Apollo redirect — single 308 hop to /blog/apollo-n8n-outreach/ (200); Fix 5 sitemap lastmod — genuine per-route dates, no bulk stamp; Fix 6a footer aria-labels — present in live homepage HTML (Facebook, Instagram, LinkedIn, YouTube).
  - **Still open:** Fix 4a n8n-cloud redirect target (Zoro assessing remove vs retarget — Sheriff decides); Fix 6b H1s (Zoro body check + staged Sanity mutation, then Draken template edit); homepage patch (applies after live category counts verify 10/8/8/6/7/7); earned-links sends (Gabe first) once the data post returns 200.

---

## 5. Weekly audit #1 edits live via rebuild (2026-12-08)

* **Purpose:** one Vercel rebuild to make 11 staged Sanity edits live — 5 title/meta fixes from weekly audit #1 (6 Dec) plus 6 content updates + internal links from the audit follow-up (8 Dec). Draken is off and holds the revalidation secret, so this push triggers the rebuild instead of a revalidation, via the proven GitHub route (Sheriff-approved per push).
* **Title/meta fixes (Sanity txn k65RCwneGCK1WQ0HWoXcI9, 6 Dec, staged until this rebuild):** ManyChat pricing ("ManyChat Pricing 2026: Pro from $29/mo Annual"), AI traffic in GA4, December core update (neutral copy), Dify export guide, CashOps (meta drops "zero-latency"). /audit/ title/meta NOT included — no Sanity post exists for /audit/; that is a code change for Draken.
* **Content updates + internal links (8 Dec, staged until this rebuild):**
  - Screaming Frog alternatives — "Best for — at a glance" verdict box at top; comparison matrix completed to 7 tools (SEOptimer, Spotibo, Google Search Console added); three pairwise H3s (Frog vs Ahrefs Webmaster Tools, vs SEOptimer, vs Spotibo). Spotibo free corrected 500 → 300 URLs/month in three places (live pricing page: 300/month, 100/project, 3 projects).
  - GA4 AI traffic — per-assistant H2s (Gemini, Claude, Perplexity, Grok); "How to track AI traffic in GA4 in 4 steps" H2. Transica regex already present verbatim, verified against the live guide, left untouched.
  - Stripe fees — direct-answer H2 "How much does Stripe charge per transaction?" (2.9% + $0.30 US domestic); refund-fee H3 (Stripe keeps the original fee since April 2020); tracking-payments FAQ (no fee for tracking; only optional Sigma sync from $65/month); "How to lower Stripe fees" H2 (volume discounts via Custom package only, no percentage published).
  - ManyChat pricing — cross-link to the alternatives page in the FAQ. Alternatives page already has a full GoHighLevel section; Dify vs n8n posts already link to the export guide.
  - Internal links — November core-update post links forward to the December post; December core-update post links to the GA4 post.
* **Held:** December core-update status line — no direct read of Google's Search Status Dashboard could be completed, so no status claim was added. CashOps page held (cause of impression fall unknown). New note: Google released a separate December 2026 spam update on 8 Dec 08:29 UTC (rollout up to a week) — different from the core update.
* **Verification:** QA + reviewer approved all six edits before staging; every new claim traced to a named live source.

---

## 6. Reachlee section in ManyChat Alternatives guide (2026-12-10)

* **Purpose:** one Vercel rebuild to make the staged Sanity edit live — the new Reachlee entry in the Best ManyChat Alternatives guide. The Sanity write is done; the live page picks it up only after this rebuild (no revalidation secret available to Zoro).
* **Sanity edit (txn 1VvRRsuhdmih6iNZ9S2TaC, 10 Dec, QA PASS):** guide "Best ManyChat Alternatives [2026]: Top Chatbots Ranked" (slug manychat-alternatives-2026-top-tools-by-use-case, doc post-manychat-alternatives-2026-top-tools-by-use-case) — new entry 4. Reachlee after InstantDM in "Best ManyChat Alternatives for Instagram DM Automation", plus one Final Verdict table row directly under Chatfuel ("Instagram DM Automation (flat price)" | Reachlee | Flat $9/mo Pro, unlimited DMs, no per-contact billing | Free / $9/mo). 8 lines added, 0 removed; no other field changed.
* **Link:** plain https://reachlee.co, dofollow. No rel="sponsored", nofollow, /go/, or affiliate link. Affiliate dropped entirely (Sheriff/Mikey decision, 10 Dec) — a link swap means a dofollow link.
* **Link swap:** Tushar Kapil (Reachlee founder) accepted 10 Dec. Once the section is verified live, Sheriff sends him the link and he adds ours to reachlee.co/for/agencies/ (copy about automating agency workflows, pointing at the 30 Days of n8n series). Sponsored guide declined by Tushar — not re-pitched.
* **Still owed after this push:** live verification (curl 200, Reachlee section + plain dofollow link + verdict row present), then the email draft to Tushar for Sheriff to send, then verification of Reachlee's return link when it lands.

---

## 7. n8n CVE-2026-149414 exposure-check post (2026-12-13)

* **Purpose:** one Vercel rebuild to make the new main post live — "n8n CVE-2026-149414: Are You Actually Exposed? Check Your Version" (`https://whoisalfaz.me/blog/n8n-cve-2026-149414-sandbox-escape-exposure-check/`). New slug, so a fresh build is required (dynamicParams = false); this push triggers it via the proven GitHub route (Sheriff-approved per push). Sheriff gave the go 13 Dec 09:52; the post syndicates in the 13 Dec 18:00 evening parasite round once live.
* **Sanity:** staged as draft `drafts.post-n8n-cve-2026-149414-sandbox-escape-exposure-check` on 13 Dec (txn oBo0Kty0103Wkx5bj6Jv3z, query-back verified, raw perspective), published on Sheriff's tap (createOrReplace published doc + delete draft) immediately before this push. Cover JPG 1200x630, asset `image-1ce8e19bf39abf72858fe951016992643d52820c-1200x630-jpg`. Category n8n-automation. No affiliate or /go/ link — security piece, Hashnode-eligible for the round.
* **Claim verification (primary sources, checked 13 Dec 2026):** n8n advisory GHSA-w6f8-8qh4-h3j4 (sandbox escape, affected/fixed versions, workarounds); CVE.org record (affected before 2.49.2 and 3.0.0 to before 3.4.0, reporter dsekz, published 10 Dec); VulnCheck advisory (CVSS 7.7 High, CWE-787); npm registry (2.49.2 published 19 Nov 2026, latest 2.50.9 on 10 Dec); Docker Hub (3.4.0 tag pushed 24 Nov 2026); CISA KEV feed downloaded 13 Dec (catalogue 2026.12.11, 1,826 entries — CVE-2026-149414 not listed; only n8n entry is CVE-2025-68613 from 11 Mar 2026). Public exploit status stated dated and attributed (no exploit code found in Exploit-DB, Metasploit or nuclei-templates as of 12 Dec checks). QA + reviewer both APPROVE WITH FIXES; all fixes applied before staging.
* **Still owed after this push:** live verification (curl 200, title + exposure table + commands present), publish logged in `~/workspace/directory-logbooks/whoisalfaz.md`, then the 18:00 round syndicates the piece.

---

## 8. AI readiness audit case study (2026-12-13)

* **Purpose:** one Vercel rebuild to make the new main post live — "AI Readiness Audit: Crawler Access, Machine-Readability, and the Claims We Removed" (`https://whoisalfaz.me/blog/ai-readiness-audit/`, slug `ai-readiness-audit`). New slug, so a fresh build is required; this push triggers it via the proven GitHub route (Sheriff-approved per push). Sheriff gave the go 13 Dec.
* **Sanity:** case study published in Sanity 13 Dec — staged as draft `drafts.post-ai-readiness-audit` (txn oBo0Kty0103Wkx5bj6fpzv, query-back verified, raw perspective), published as `post-ai-readiness-audit` (txn oBo0Kty0103Wkx5bj6fqtf, createOrReplace published doc + delete draft). Cover JPG 1200x630, asset `image-ae9f096833c0dc2452de630e0b504f190c7cf98e-1200x630-jpg` (patch txn c1aoX1OjwoNYJcchrPK5I9). Category seo-optimization. Internal links verified in body before staging: `/audit/` x4, `/services/` x2, `/services/seo-organic-growth/` x1, `/blog/screaming-frog-alternatives-free-seo-audit-tools/` x1. GTM-reviewed, QA + reviewer passed before publish.
* **Still owed after this push:** live verification (curl 200, title + CTA present), publish logged in `~/workspace/directory-logbooks/whoisalfaz.md`. Distribution follows after live verification. Tonight's 18:00 round stays the n8n CVE piece — this case study does not take that slot.

- 2026-12-15 RevOps claim fixes in Sanity (HubSpot/Apollo/Brevo prices, n8n source-available, duplicate parenthetical removed; QA PASS, reviewer APPROVE). Rebuild trigger.

- 2026-12-16 ManyChat guide consistency fixes in Sanity (pick lists/table/verdict/FAQ reconciled, dated prices; QA PASS). Rebuild trigger.

- 2026-12-17 ManyChat guide merged answer block in Sanity (Direct Answer + Short answer merged into one; QA PASS). Rebuild trigger.

- 2026-12-18: Qdrant post key-like example scrubbed in Sanity to placeholders; rebuild trigger.

- 2026-12-18: ManyChat guide count corrected to 14 ranked tools in Sanity; rebuild trigger.

- 2026-12-18 Dexraflow write-up published in Sanity, rebuild trigger.
