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
