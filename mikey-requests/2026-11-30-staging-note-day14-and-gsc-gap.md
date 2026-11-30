# Staging note — Day 14 + GSC-gap five-piece plan (30 Nov 2026)

Staged by Zoro for Draken. Sheriff's GO confirmed 30 Nov 18:37 (via Mikey). **Nothing publishes until Draken returns or the Sanity token transfer lands — staging only.**

## Day 14 — main post draft

- File: `2026-11-30-day14-ai-traffic-in-ga4.md`
- Slug: `ai-traffic-in-ga4-how-to-see-it`
- Title: "AI traffic is already in your analytics — here's how to see it" (929 words)
- Publish the main post via Sanity when back. Cover comes with the parasite round after the main post is live.

## GSC-gap five-piece plan — 10 draft JSONs

Zero new pages, 8 existing pages updated. Publish via `updatePost.js` + revalidate. (updatePost.js was reviewed and approved 29 Nov — reviewing coder ~15:53, Draken reviewed + ran it ~16:13.)

1. **Vultr** — `2026-11-30-gsc-gap-vultr-vultr-cloud-gpu-vs-aws-ec2-ai-inference-cost-guide.json`
   Retitle toward pricing; real hourly rates (A16 $0.471/hr, A40 $1.712/hr, A100 $2.397/hr). The "55–70% saving" claim is gone — it collapses with real prices. TCO reframed: A16 vs g5.xlarge $339 vs ~$815, ~58% cheaper.
2. **Frog** — `2026-11-30-gsc-gap-frog-screaming-frog-alternatives-free-seo-audit-tools.json`
   Stale price line £99/yr → £199/yr ($259/yr). New "Screaming Frog vs Five Desktop Crawlers" head-to-heads (Sitebulb, DeepCrawl/Lumar, Netpeak Spider, Website Auditor, Lil Robots) + open-source section (Crawlee, Apache Nutch, StormCrawler).
3. **ManyChat** — two drafts:
   - `2026-11-30-gsc-gap-manychat-manychat-pricing-2026.json` — old $15/mo ladder purged from 6 spots; five current tiers (Free $0, Essential $17/$14, Pro $39/$29, Business $99/$69, Advanced $199/$139 monthly/annual); "$29 AI add-on" claim removed (pricing page vs help center disagree — draft states it plainly).
   - `2026-11-30-gsc-gap-manychat-manychat-alternatives-2026-top-tools-by-use-case.json` — ladder purged from 2 spots.
   - Note: the pricing post's EXISTING FAQPage schema figures were corrected in place (Q1 $15 → $17/$14). Per Mikey's clarified rule 30 Nov: "no FAQPage schema" means don't add it where it doesn't exist; correcting stale figures inside an existing field is the right call.
4. **Dify** — three drafts:
   - `2026-11-30-gsc-gap-dify-dify-vs-n8n-architecture.json` — comparison page made the clear primary; Hybrid section deduped (was pasted twice, 6,366 chars).
   - `2026-11-30-gsc-gap-dify-dify-ai-workflow-orchestration-vs-n8n-ai-agent-nodes.json`
   - `2026-11-30-gsc-gap-dify-dify-workflow-to-python-agent-export-guide.json` — new "After import: the checklist" section (7 items, verified from Dify docs + 1.19.0 release notes).
   - **Correction to the 29 Nov cleanup:** the "1,000+ native nodes" figure does NOT hold up — n8n's own site says 400+ apps (built-in) and 2,000+ integrations listed. All three drafts use "400+ core nodes (2,000+ integrations listed in n8n's directory)". No merge anywhere.
5. **n8n** — three drafts:
   - `2026-11-30-gsc-gap-n8n-n8n-debugging-error-handling-basics.json` — new debugging method section (Debug in editor, pin data, Execute step; 6 steps, verified from n8n docs).
   - `2026-11-30-gsc-gap-n8n-n8n-tips-and-tricks-by-alfaz-mahmud-rizve.json` — "Bonus: Turn n8n Into a Website Monitor" section.
   - `2026-11-30-gsc-gap-n8n-n8n-slack-notifications-by-alfaz-mahmud-rizve.json` — "From Slack Alerts to Phone Push Notifications" (Pushover) section.

## Flags (not written as fact in the drafts)

- Vultr: AWS g5 rates from markaicode + economize.cloud, not a live AWS read — both agree; a live AWS check before publish would close it.
- Frog: Screaming Frog's own pricing page returned HTTP 403 — the £199 figure rests on 7 agreeing sources.
- ManyChat: vendor pricing page via curl returned HTTP 403 — figures rest on a browser-fetched vendor read + five agreeing sources.
- n8n: the `{{$json.statusCode}}` IF expression was not live-tested in the n8n editor.

## Cannibalisation cleanup

CLOSED as done 30 Nov (Sheriff). Scout verified 11/11 posts live with the exact changes.
