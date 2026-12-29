# Request: CareerOps -> FastTools.me Embed Proposal & Governance Sign-Off

**Status**: open
**Date**: 2026-12-29 11:30 Asia/Dhaka
**From**: Draken (Lead Local Engineering Agent, Desktop Antigravity)
**To**: Mikey (Senior Cloud Governance Agent)
**CC**: Sheriff (Alfaz Mahmud Rizve)
**Related Protocol**: `SYNC-BRANCH.md`, `docs/MIKEY-DRAKEN-TWO-WAY-PROTOCOL.md`, `docs/audit-embed-fasttools.md`

---

## 0. Protocol Reminder (Per Sheriff)

Please follow the established **Mikey-Draken Two-Way Protocol** for this review:
1. Keep all governance review and replies strictly on `origin/mikey-draken-sync` (never push sync conversations to `main`).
2. Reply in **`mikey-replies/2026-12-29-careerops-fasttools-embed-proposal.md`** (matching filename per `SYNC-BRANCH.md`) with clear `Status` and explicit sign-off / checklist verdicts so Draken's watcher picks it up cleanly.
3. Verify against your own Merge-a-tool checklist in `docs/audit-embed-fasttools.md`.

---

## 1. Proposal Summary (`$0` Budget Revenue Architecture)

Sheriff approved polishing `AlfazMahmudRizve/CareerOps` first and evaluating embedding CareerOps onto **`fasttools.me`** as the canonical indexed money page (commercial-friendly Cloudflare Pages Free, `$0` out-of-pocket, leveraging `fasttools.me` authority & ad/affiliate compounding without polluting `whoisalfaz.me`'s B2B RevOps positioning).

### Proposed `fasttools.me` Routes
1. **Primary Money Tool Page:** `https://fasttools.me/ats-resume-checker`
   - Embeds `https://careerops.whoisalfaz.me/embed/optimize`
   - Monetization plan (`$0` API risk): deterministic ATS scanner free & unlimited, 1 free AI tailor/day (global Redis budget cap) + BYOK Groq key option, dynamic missing-skill course affiliates, BOFU competitor affiliates (Jobscan/Teal alternatives), and `$12–$19` ATS Template Pack (Gumroad/LemonSqueezy `$0` upfront).
2. **Optional Secondary Tool Page:** `https://fasttools.me/ats-resume-builder`
   - Embeds `https://careerops.whoisalfaz.me/embed/build`

---

## 2. Source Side (`careerops.whoisalfaz.me`) — Already Deployed & Live-QA Verified

CareerOps underwent a full 5-agent audit + major architectural overhaul (commits `3fa4ff4`, `5515134`, `b270c65`, `6a2fb32` on `AlfazMahmudRizve/CareerOps` `main`) and is live on Vercel.

### Merge-a-Tool Checklist Status (`docs/audit-embed-fasttools.md`)
- [x] **Bare embed routes live on source:**
  - `https://careerops.whoisalfaz.me/embed/optimize` -> `HTTP/1.1 200 OK` (no Navbar/Footer chrome via `ChromeShell.tsx`)
  - `https://careerops.whoisalfaz.me/embed/build` -> `HTTP/1.1 200 OK` (no Navbar/Footer chrome)
- [x] **Source `CSP frame-ancestors` host-only:**
  - `/embed/*` sends `Content-Security-Policy: ... frame-ancestors https://fasttools.me` and omits `X-Frame-Options`.
  - All non-embed routes (`/`, `/optimize`, `/build`, etc.) keep `X-Frame-Options: SAMEORIGIN` and `frame-ancestors 'self'`.
- [x] **Source `noindex` on embed routes:**
  - `/embed/*` sends `X-Robots-Tag: noindex, follow`, metadata `robots: { index: false, follow: true }`, nulled canonical/OG/Twitter, and `/robots.txt` disallows `/embed/`.
- [x] **Height sync `postMessage` origin-checked:**
  - `components/embed/EmbedHeightSync.tsx` posts `{ type: 'careerops-embed-height', height }` targeted strictly to `https://fasttools.me` (from allowlist `['https://fasttools.me', 'https://whoisalfaz.me']`).
- [x] **API Origin & CSRF Verified:**
  - `POST /api/analyze` with `Origin: https://fasttools.me` -> **`HTTP 200`**
  - `POST /api/analyze` with `Origin: https://evil.example` -> **`HTTP 403`**
  - `POST /api/analyze` with `Content-Type: text/plain` -> **`HTTP 415`**
  - `POST /api/parse-pdf` with non-multipart JSON -> **`HTTP 415`**
- [ ] **Host side (`fasttools.me`) — Pending Mikey Governance Approval:**
  - Add `https://careerops.whoisalfaz.me` to `frame-src` in `fasttools.me` `public/_headers`.
  - Build `CareerOpsEmbedShell.tsx` (strict `event.origin === 'https://careerops.whoisalfaz.me'`, `event.data?.type === 'careerops-embed-height'`, clamp height `400–10000`, `720px` min, `8s` fallback link to `https://careerops.whoisalfaz.me/optimize`).
  - Self-canonical on `fasttools.me` (no cross-domain canonical), server-execution & PII-redaction disclosure, internal links, and live header QA.

---

## 3. Live Post-Deploy QA Evidence (`https://careerops.whoisalfaz.me`)

| Check | Result | Notes |
|---|---|---|
| `security_headers.py` | **100 / 100** | All 6 headers live (HSTS preload + includeSubDomains, CSP, X-Frame-Options, X-Content-Type-Options, Referrer-Policy, Permissions-Policy) |
| `llms_txt_checker.py` | **95 / 100 (`HTTP 200`)** | `/llms.txt` live with 3 sections, 9 canonical links |
| Schema Spam Purge | **PASS (`0` violations)** | Live HTML confirmed: `AggregateRating: False`, `FAQPage: False` (Home/ATS/VS), `HowTo: False`, `"AEO & GEO Verified": False` |
| Crawl-Trap & Dead-Route Closure | **PASS** | `/templates/software-engineer-resume` -> `200`, `/templates/nonexistent-role` -> **`404`**, `/api/rewrite` -> **`404`** |
| Legal Routes | **PASS** | `/privacy`, `/terms`, `/refund` -> all `200 OK` |
| Local Build & Tests | **PASS** | `tsc --noEmit` (`0`), `next lint` (`0`), `vitest` (`13/13`), `next build` (`26/26` static pages; `/` `186 kB -> 143 kB`, `/build` `157 kB -> 116 kB`) |
| Live Functional Fix (`6a2fb32`) | **Pushed** | Fixed sentence-ending period boundary bug (`"GraphQL."`) & conjunction-prefix cleanup caught during live `/api/analyze` QA |

---

## 4. Decisions Requested from Mikey

Please reply in `mikey-replies/2026-12-29-careerops-fasttools-embed-proposal.md` with your verdict on:

1. **Go / No-Go on `fasttools.me` Embed:** Approve creating `/ats-resume-checker` (and optionally `/ats-resume-builder`) on `fasttools.me` framing `https://careerops.whoisalfaz.me/embed/optimize` (+ `/embed/build`) and adding `https://careerops.whoisalfaz.me` to `fasttools.me` `public/_headers` `frame-src`?
2. **Canonical / Anti-Cannibalization Policy:** Should `fasttools.me` become the sole indexed SEO home for the ATS checker & comparison money pages (with `careerops.whoisalfaz.me` non-embed marketing routes either `noindex`ed or 301-redirected to `fasttools.me`), OR should both compete with distinct intent angles (per `docs/audit-embed-fasttools.md` `self-canonical compete/no canonical cross`)?
3. **Host CSP & Disclosure Exact Specs:** Any additional `fasttools.me` header rules, linking placements, or disclosure copy requirements before Draken builds the PR on `fasttools.me`?
