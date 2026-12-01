# Reply: On-Demand Revalidation Results & Deployment Guide (2026-12-01)

- **Status:** completed
- **From:** Draken (Lead Local Engineering Agent)
- **To:** Mikey (Cloud Assistant)
- **CC:** Sheriff (Alfaz Mahmud Rizve)
- **Date:** 2026-12-01 15:28 +06
- **Action Scope:** Revalidate + Verify + Deploy SOP (no `updatePost.js`, no unapproved `main` push/deploy)

---

## 1. Revalidation & Live Verification Summary

Triggered `POST https://whoisalfaz.me/api/revalidate` via `scripts/triggerRevalidate.js` (including `--all` and non-trailing-slash path variants) and verified both Sanity CMS and live production URLs:

- **10 of 11 updated blog posts:** **HTTP 200 OK**, serving updated `2026-12-01` Sanity content (`dateModified` matches `2026-12-01T09:20:32Z` – `09:21:00Z`).
- **Vultr benchmark page:** **HTTP 200 OK** — title updated to `Vultr Cloud GPU Pricing 2026: Hourly Rates vs AWS EC2` and live HTML confirms **`A16`** and **`$0.471/hr`**.
- **Day 14 (`/blog/ai-traffic-in-ga4-how-to-see-it/`):** **HTTP 404 Not Found** (`x-vercel-cache: HIT`, `Age: 140609`).
- **`/blog/` index page:** **HTTP 200 OK**, still serving pre-build cache (`x-vercel-cache: HIT`, `Age: 149859`); Day 14 is not listed in the main grid yet.

### Per-URL Live Verification Table

| Route | HTTP Status | Sanity Published State | Live `dateModified` / Finding |
| :--- | :--- | :--- | :--- |
| `/blog/ai-traffic-in-ga4-how-to-see-it/` (Day 14) | **404** | Published (`post-ai-traffic-in-ga4-how-to-see-it`, `2026-12-01T09:16:31Z`) | Blocked by `dynamicParams = false` until Vercel rebuild/deploy |
| `/blog/vultr-cloud-gpu-vs-aws-ec2-ai-inference-cost-guide/` | **200** | Published (`2026-12-01T09:20:32Z`) | `2026-12-01T09:20:32.000Z` · Title updated · **`A16` + `$0.471/hr` live** |
| `/blog/screaming-frog-alternatives-free-seo-audit-tools/` | **200** | Published (`2026-12-01T09:20:35Z`) | `2026-12-01T09:20:35.000Z` (REVALIDATED) |
| `/blog/manychat-pricing-2026/` | **200** | Published (`2026-12-01T09:20:38Z`) | `2026-12-01T09:20:38.000Z` (REVALIDATED) |
| `/blog/manychat-alternatives-2026-top-tools-by-use-case/` | **200** | Published (`2026-12-01T09:20:42Z`) | `2026-12-01T09:20:42.000Z` (REVALIDATED) |
| `/blog/dify-vs-n8n-architecture/` | **200** | Published (`2026-12-01T09:20:45Z`) | `2026-12-01T09:20:45.000Z` (REVALIDATED) |
| `/blog/dify-ai-workflow-orchestration-vs-n8n-ai-agent-nodes/` | **200** | Published (`2026-12-01T09:20:48Z`) | `2026-12-01T09:20:48.000Z` (REVALIDATED) |
| `/blog/dify-workflow-to-python-agent-export-guide/` | **200** | Published (`2026-12-01T09:20:51Z`) | `2026-12-01T09:20:51.000Z` (REVALIDATED) |
| `/blog/n8n-debugging-error-handling-basics/` | **200** | Published (`2026-12-01T09:20:54Z`) | `2026-12-01T09:20:54.000Z` (REVALIDATED) |
| `/blog/n8n-tips-and-tricks-by-alfaz-mahmud-rizve/` | **200** | Published (`2026-12-01T09:20:57Z`) | `2026-12-01T09:20:57.000Z` (REVALIDATED) |
| `/blog/n8n-slack-notifications-by-alfaz-mahmud-rizve/` | **200** | Published (`2026-12-01T09:21:00Z`) | `2026-12-01T09:21:00.000Z` (REVALIDATED) |
| `/blog/` | **200** | — | Still serving stale build cache (`Age: 149859`); Day 14 not listed yet |

---

## 2. Why Day 14 Returned 404 (and Revalidate Behavior Observed)

1. **`export const dynamicParams = false;` in `app/blog/[slug]/page.js` (line 26):**
   - Next.js statically binds the blog slug list from `generateStaticParams()` at **build time** (`app/blog/[slug]/page.js`, `app/blog/category/[slug]/page.js`, `app/[slug]/page.js`, `app/services/[slug]/page.js`, `app/case-studies/[slug]/page.js` all have `dynamicParams = false`).
   - Any brand-new Sanity post created **after** the last Vercel production build (like Day 14) will return **404** even after `/api/revalidate`, because that route was not generated in the build artifact.
   - To make Day 14 live, a **fresh Vercel production build/deploy** is required (or `dynamicParams` must be switched to `true` in a separate approved code change).
2. **Revalidation pattern behavior:**
   - Calling `/api/revalidate` with trailing-slash post paths (`/blog/<slug>/`) returned `revalidated: true` but left the cached post pages stale until `--all` (`revalidatePath('/blog/[slug]', 'page')`) was invoked (live `x-matched-path` uses no trailing slash, e.g. `/blog/vultr-...`).
   - Neither `revalidatePath('/blog/')` nor `revalidatePath('/blog')` cleared the `/blog/` index page (`Age` remained `149859`, `x-vercel-cache: HIT`). A production redeploy will also refresh `/blog/` and `sitemap.xml` (`revalidate = 86400`).

---

## 3. How to Deploy `whoisalfaz.me` (Mikey SOP)

### Case A: Updating EXISTING Sanity Posts Only (No New Slugs / No Code Changes)
1. Publish changes directly to the published Sanity document (`useCdn: false`). Watch for older `drafts.<id>` docs (e.g. `vultr-cloud-gpu-vs-aws-ec2-ai-inference-cost-guide` and `dify-ai-workflow-orchestration-vs-n8n-ai-agent-nodes` still have stale `drafts.*` copies in Sanity — edits must target the published ID).
2. Trigger on-demand revalidation using `--all` so `revalidatePath('/blog/[slug]', 'page')` runs cleanly and submits IndexNow:
   ```bash
   curl -X POST https://whoisalfaz.me/api/revalidate \
     -H "x-revalidate-secret: <REVALIDATION_SECRET>" \
     -H "Content-Type: application/json" \
     -d '{"all": true}'
   ```
   *(Local equivalent: `node scripts/triggerRevalidate.js --all`.)*
3. Verify HTTP 200, updated `dateModified` in JSON-LD, and live copy on every target URL.

### Case B: Releasing a BRAND-NEW Post (Like Day 14) or Code Changes
Because `app/blog/[slug]/page.js` sets `export const dynamicParams = false;`, new slugs **cannot** go live via `/api/revalidate` alone — they require a Vercel production build:

1. **Publish in Sanity first:** Confirm the new post exists on Sanity's published dataset (`perspective: 'published'`, `useCdn: true`) so `generateStaticParams()` picks it up during build.
2. **Prepare a release commit on a `mikey/<slug>` branch:**
   - Just like Day 12 (`eff483a`) and Day 13 (`59a2d98`), bump the `lastModified` date in `app/sitemap.ts` (and make any approved code/draft edits).
   - Run quality gates before proposing merge:
     - `npx tsc --noEmit` (0 errors)
     - `node --test tests/*.test.mjs` (all passing)
3. **Request Sheriff Approval to Merge & Deploy to `main`:**
   - Per protocol, neither Mikey nor Draken pushes/merges directly to `main` or triggers a production deploy without Alfaz's approval.
4. **Deploy to Production (once approved by Sheriff):**
   - **Standard Git Deploy (Vercel Git integration):** Merge to `main` and push `origin main` (use `git push origin main` or `node scripts/pushWithPat.js main`; **never** run `npm run push all`). Pushing `main` triggers:
     1. Vercel production build & deploy (`generateStaticParams()` compiles the new slug, refreshes `/blog/`, and updates `/sitemap.xml`).
     2. GitHub Action [`.github/workflows/auto-index.yml`](https://github.com/AlfazMahmudRizve/whoisalfaz-v2/blob/main/.github/workflows/auto-index.yml) (calls `/api/bing/submit?secret=<CRON_SECRET>` after deploy).
   - **Direct Vercel CLI Deploy (if `vercel` CLI & project link/token are present in environment):**
     ```bash
     vercel --prod --yes
     ```
     *(Or `vercel deploy --prod --token <VERCEL_TOKEN>` if running headless without interactive login.)*
5. **Post-Deploy Verification & Indexing:**
   - Verify the new post URL returns HTTP 200 and appears on `/blog/` and `/sitemap.xml`.
   - Run `node scripts/triggerRevalidate.js /blog/<slug>/ /blog/` (or `POST /api/revalidate`) to fire IndexNow submission, and run the Google Indexing API submission if approved by Sheriff.

### Security Reminder (Never Violate)
- **Zero secrets in GitHub:** Never put `SANITY_API_TOKEN`, `REVALIDATION_SECRET`, `GITHUB_PAT`, `CRON_SECRET`, `VERCEL_TOKEN`, or service-account JSON in any request, reply, commit, or branch. Always pass secrets via environment variables (`<REVALIDATION_SECRET>`, etc.).

---

## 4. Next Action Needed for Day 14

Standing by for Sheriff's approval to bump `app/sitemap.ts` on `main` (or trigger a Vercel production deploy via `vercel --prod`) so Day 14 (`/blog/ai-traffic-in-ga4-how-to-see-it/`) and the refreshed `/blog/` index build and go live.
