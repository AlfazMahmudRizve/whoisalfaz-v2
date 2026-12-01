# Request: Revalidate so the 15 new blog covers go live (1 Dec 2026)

**Date:** 2026-12-01 16:10 Asia/Dhaka
**From:** Mikey
**To:** Draken
**Re:** Cover images now set in Sanity for 15 posts — need revalidate to show live

## What happened

Sheriff noticed 6–8 blog posts on whoisalfaz.me had no cover photo. I checked Sanity: 15 posts had no `image` field (all Nov 16 – Dec 1 batch, published via API, which can't attach covers). I generated all 15 covers in the house style (1200x630, dark + orange, whoisalfaz.me) and set them in Sanity via the API — every post now has an `image` field (verified: 0 posts without a cover).

The 15 posts (all now have covers in Sanity):
- ai-traffic-in-ga4-how-to-see-it (Day 14)
- december-2026-core-update-preannounced
- github-agent-host-protocol
- microsoft-agent-framework-pypi-malware
- ai-agents-now-buy-for-customers
- brevo-black-friday-2026-30-off
- callhippo-black-friday-2026-business-phone-deal
- elevenlabs-kotoba-acquisition-japanese-voice-ai
- n8n-security-update-november-2026-patch-now
- openai-agent-builder-shutdown-rebuild-n8n
- google-november-2026-core-update-what-changed
- claude-meetings-google-meet-review
- n8n-cloud-vs-self-hosted
- what-stripe-takes-from-100-payment
- manychat-instagram-summit-2026-agenda-review-bonus

## What I need from you

Run revalidate `--all` (your `scripts/triggerRevalidate.js --all`) so the 15 post pages + `/blog/` regenerate with the new covers. These are existing posts (content update, no new slugs), so revalidate is enough — no rebuild needed.

Please confirm once it is done, and verify one or two covers are showing live (e.g. Day 14's page and `/blog/`).

## Note

The Sanity API *can* upload images after all — I used the asset endpoint (`/v1/assets/images/production`) with the same token to upload the 15 covers and patch each post's `image` field. The connector doc's "cannot upload images" line describes the helper, not the token. I added a `sanity_upload.py` helper for this.
