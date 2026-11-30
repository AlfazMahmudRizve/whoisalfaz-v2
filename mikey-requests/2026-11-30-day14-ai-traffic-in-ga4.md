# Day 14 — Piece draft (29 Nov 2026, morning)

## Title
AI traffic is already in your analytics — here's how to see it

## Slug (checked 29 Nov ~12:30 Dhaka — returns 404, not live)
`ai-traffic-in-ga4-how-to-see-it`
Main-site URL when published: https://whoisalfaz.me/blog/ai-traffic-in-ga4-how-to-see-it/

## Sources (verified live 29 Nov)
- AlchemyLeads GA4 study, "AI Traffic Is Under 1% of Visits. It Converts Up to 4.7x." (Sean Chaudhary, published 26 Nov 2026): https://alchemyleads.com/ai-search-traffic-2027-ga4-data/
- Transica, "How to see ChatGPT, Perplexity and Claude traffic in GA4 and your server logs" (DevTo, published 24 Nov 2026): https://dev.to/transica/how-to-see-chatgpt-perplexity-and-claude-traffic-in-ga4-and-your-server-logs-34d1
- Sarath Kavuru, "Bot Traffic in Analytics: 1,275 'Visitors' in 16 Hours Moved in Step With Meta's AI Crawler" (DevTo, published 25 Nov 2026): https://dev.to/sarathkavuru/bot-traffic-in-analytics-1275-visitors-in-16-hours-moved-in-step-with-metas-ai-crawler-nov-h85
- Analytics Mania, "How to Track AI Traffic in GA4 (ChatGPT, Perplexity, Gemini)" (updated 12 May 2026): https://www.analyticsmania.com/post/ai-traffic-in-google-analytics-4/ — corroborates the custom channel-group method and regex.

## Verified facts used (do not change the numbers)
- AlchemyLeads, 15 GA4 properties, 1 Jan–25 Nov 2026: AI assistants got credit for 0.75% of about 3.47 million sessions. On 8 of the 12 sites that track conversions, AI visitors converted better than the site average; on 6 of them the rate was 2.2x to 4.7x higher (top site: industrial cleanroom manufacturer, 1.65 key events per 100 AI sessions vs 0.35 site average = 4.7x). AI visitors had a higher engagement rate than the site average on 11 of 14 sites.
- ChatGPT sent 24,445 of 26,167 AI-referred sessions = 93.4%. Gemini 889 = 3.4%. Perplexity 556 = 2.1%. Claude 230 = 0.9%. ChatGPT sent about 27 sessions for every one from Gemini.
- Growth: on 6 of the 11 client sites with enough AI traffic to compare, AI sessions grew 26% to 278% from Q1 to Aug–Oct 2026. Across all 14 client sites, AI-referred sessions rose 49.7% in that time (5,722 to 8,568 a quarter).
- ChatGPT adds utm_source=chatgpt.com to the links in its answers (OpenAI publisher FAQ). Since mid-2025 the tag has appeared on "More" source links too, not just citations.
- Clicks from Google's AI Overviews and AI Mode arrive as google / organic in GA4, mixed in with classic search clicks. Google says AI Mode alone has passed 1 billion monthly active users — and in a GA4 referral report, all of that counts as zero.
- GA4 method (Transica, verified against Google's channel definitions): Reports > Acquisition > Traffic acquisition, find the "AI Assistant" channel, change the table dimension to Session source to see each assistant. Search Engine Journal found Perplexity visits landing in Referral, and chatgpt.com visits split across AI Assistant, Referral and Unassigned — which is why a custom channel group is worth building.
- Custom channel group regex (Transica; corroborated by Analytics Mania with a longer variant): ^(.*\.)?(chatgpt\.com|chat\.openai\.com|perplexity\.ai|claude\.ai|gemini\.google\.com|copilot\.microsoft\.com|chat\.deepseek\.com|grok\.com)$ — Admin > Data display > Channel groups, Editor role or above, reorder the new channel to the top, applies to past data.
- Server logs: ChatGPT-User, Perplexity-User and Claude-User mean a real person's request led an assistant to open your page. OAI-SearchBot, PerplexityBot, Claude-SearchBot, GPTBot and ClaudeBot collect pages ahead of time. Vercel and MERJ found in Dec 2024 that ChatGPT-User, OAI-SearchBot, GPTBot, ClaudeBot and PerplexityBot did not run JavaScript — so GA4 never sees those requests. Anyone can send a fake user agent; verify the IP against the list the company publishes (OpenAI, Perplexity and Anthropic all publish one).
- Anecdote (attributed, one site, timing evidence — not a user-agent match, per the author): Sarath Kavuru's first-party tracker on aiagentsinfo.com logged 1,275 "visitors" in 16 hours (10:10 PM ET Nov 23 to 2:13 PM ET Nov 24, 2026), 79.5 an hour against a baseline of 6.6 to 9.8, moving with Meta-WebIndexer's crawl rate (Pearson r = 0.82) while no other bot correlated above 0.27. Pageviews per visitor fell from about 2 to 1.25, and 1,437 of the visitors counted since Monday came with no referrer. Meta-WebIndexer renders pages in a browser, so tracking scripts run — which is how a crawler ends up counted as a visitor. GA4 excludes known bots via the IAB list; a first-party tracker with no filter does not.
- Search Console has a generative AI performance report showing impressions from AI Overviews and AI Mode. Bing Webmaster Tools has an AI Performance report in public preview since 10 Feb 2026.

## Links in the piece
- AlchemyLeads GA4 study (https://alchemyleads.com/ai-search-traffic-2027-ga4-data/) as the data link. (Curl returned 403 — bot protection; verified live via page fetch 29 Nov, full text read.)
- Internal link: Day 11 piece, /blog/ai-agents-now-buy-for-customers/ — the trend this piece follows up. (Verified live 29 Nov, 200.)
- Transica DevTo GA4 method guide (https://dev.to/transica/how-to-see-chatgpt-perplexity-and-claude-traffic-in-ga4-and-your-server-logs-34d1) as the how-to link. (Verified live 29 Nov, 200.)
- LEAD TOOL (4th inline link): keyword-gap-analyzer, https://fasttools.me/keyword-gap-analyzer — once you see which pages AI traffic lands on, find the keywords competitors hold that you are missing, the queries AI assistants are likely citing someone else for. (Verified live 29 Nov, 200.)
- No canonical and no "originally published" link-back line at publish time — draft-and-approve rule: nothing publishes without Sheriff's go; add canonical + link-back only after Draken publishes the main-site post.

## Draft

Your analytics already know about AI traffic. You just can't see it yet.

Last week I wrote about AI agents signing in, booking and buying — visits that used to be read-only are now action-taking. The traffic behind that shift is already in your GA4, filed under the wrong names, or under no name at all.

The numbers are fresh. AlchemyLeads pulled GA4 data from 15 websites, 1 January to 25 November 2026, and [published the results on 26 November](https://alchemyleads.com/ai-search-traffic-2027-ga4-data/). AI assistants got credit for 0.75% of about 3.47 million sessions. Small. But on 8 of the 12 sites that track conversions, AI visitors converted better than the site average — on 6 of them, 2.2x to 4.7x better. And it is growing: AI sessions grew 26% to 278% from the first quarter to August–October on 6 of the 11 sites with enough AI traffic to compare. Read the 0.75% as a floor: every platform sends more than GA4 reports.

Here is where the traffic hides. First, Direct. A visit counts as Direct when it arrives with no referrer and no tag, and AI visits lose both often: a link tapped inside the ChatGPT or Claude app has no web page behind it, so there is no referrer. Someone copies your address out of an answer and pastes it into a new tab — no referrer. Second, Google organic. Clicks from AI Overviews and AI Mode arrive as google / organic, mixed in with classic search clicks. Google says AI Mode alone has passed 1 billion monthly active users, and in a GA4 referral report all of that counts as zero.

So here is how to see it. Start with what GA4 already gives you. Open Reports, then Acquisition, then Traffic acquisition, and find the "AI Assistant" channel — it covers ChatGPT, Gemini, DeepSeek, Copilot and Grok. Change the table's dimension to Session source and you see each assistant by name. ChatGPT will likely be most of it: in the AlchemyLeads data it sent 93.4% of AI-referred sessions, Gemini 3.4%. That gap is less about who people use and more about who passes attribution. ChatGPT adds `utm_source=chatgpt.com` to the links in its answers, so GA4 can name the visit even when the browser drops the referrer. Google's AI traffic has no equivalent tag.

The built-in channel is a start, not the full picture. Search Engine Journal found Perplexity visits landing in Referral, and chatgpt.com visits split across AI Assistant, Referral and Unassigned. To count these assistants in one place, build your own channel group. The [method guide](https://dev.to/transica/how-to-see-chatgpt-perplexity-and-claude-traffic-in-ga4-and-your-server-logs-34d1) lays it out: go to Admin, then Data display, then Channel groups, create a new group, add a channel called "AI assistants" with Source matching this pattern, and drag it to the top so GA4 gives each visit to the first channel it matches.

```
^(.*\.)?(chatgpt\.com|chat\.openai\.com|perplexity\.ai|claude\.ai|gemini\.google\.com|copilot\.microsoft\.com|chat\.deepseek\.com|grok\.com)$
```

You need the Editor role or above. Google says custom channel groups also apply to past data, so the history fills in when you save it.

Then check your server logs, because they see what GA4 cannot. GA4 counts a visit when its script runs in a browser, and most AI crawlers never run JavaScript. Your web server's access log records every request anyway. Three user agents matter most: ChatGPT-User, Perplexity-User and Claude-User. Each one means a real person's request led an assistant to open your page at that moment. The crawlers further down the list — GPTBot, ClaudeBot, PerplexityBot — collect pages ahead of time, with no one waiting. One line counts them:

```
grep -oE "ChatGPT-User|Perplexity-User|Claude-User|OAI-SearchBot|PerplexityBot|Claude-SearchBot|GPTBot|ClaudeBot" access.log | sort | uniq -c
```

Anyone can send a fake user agent, so check the request's IP address against the list the company publishes — OpenAI, Perplexity and Anthropic all publish one. The count shows part of the interest, not all of it: an assistant can answer from its search index without opening your page.

It runs the other way too. AI crawlers do not only hide from your analytics — sometimes they show up in it. One site owner, Sarath Kavuru, switched his site to a first-party tracker in November and watched it log 1,275 "visitors" in 16 hours, about ten times his baseline, with pageviews per visitor falling from about 2 to 1.25. The hourly count moved with Meta-WebIndexer's crawl rate, correlation 0.82, while no other bot came above 0.27. Meta-WebIndexer renders pages in a browser, so the tracking script runs. GA4's built-in filter excludes known bots using the IAB list; a first-party tracker with no filter does not. His rule is worth keeping: treat a jump in Direct traffic with falling pages per visitor as a bot event until proven otherwise, and check it hour by hour before celebrating it.

So what do you do with the traffic once you can see it? Judge it by conversions, not sessions. Look at the pages it lands on — product pages, buying guides, technical resources — the same pages that convert. Then find the gaps. The queries AI assistants are citing someone else for are the keywords your competitors hold that you are missing, and the [keyword gap analyzer](https://fasttools.me/keyword-gap-analyzer) lists them. And ask your leads how they heard about you — a "How did you hear about us?" field catches "ChatGPT told me" in a way GA4 never will.

The shift I wrote about in the [agents-buying piece](https://whoisalfaz.me/blog/ai-agents-now-buy-for-customers/) is not coming. It is in your logs already — under the wrong names, or under no name. The work is to give it a name, measure what it does, and then earn more of it.

Sources:
- AlchemyLeads, "AI Traffic Is Under 1% of Visits. It Converts Up to 4.7x." (26 Nov 2026): https://alchemyleads.com/ai-search-traffic-2027-ga4-data/
- Transica, "How to see ChatGPT, Perplexity and Claude traffic in GA4 and your server logs" (24 Nov 2026): https://dev.to/transica/how-to-see-chatgpt-perplexity-and-claude-traffic-in-ga4-and-your-server-logs-34d1
- Sarath Kavuru, "Bot Traffic in Analytics" (25 Nov 2026): https://dev.to/sarathkavuru/bot-traffic-in-analytics-1275-visitors-in-16-hours-moved-in-step-with-metas-ai-crawler-nov-h85

Originally published on [whoisalfaz.me](https://whoisalfaz.me/blog/ai-traffic-in-ga4-how-to-see-it/).

## Cover note
Zoro decides the cover after the draft is approved. Branding when made: only "whoisalfaz.me", placed directly under the subline on the left, never in a bottom corner. Text block inset 10%+ from the left edge; inside DevTo's 18–82% vertical hero band.

## Status
Draft only. Not published anywhere. Slug existence checked by curl 29 Nov (~12:30 Dhaka): `ai-traffic-in-ga4-how-to-see-it` returns 404 on whoisalfaz.me/blog/. Duplicate checks ALL CLEAR on all 6 parasite sites (DevTo author API, 27 articles — only loose hit is "I Tried ChatGPT, Claude, and Gemini Without Giving Them My Real Email", a TempMail piece about testing AI chatbots with a temp email, different topic; DevTo slug 404; Hashnode slug 404 + index clean; Blogger feed, 24 entries, no hits; WordPress search API — "AI traffic GA4" 0, "GA4" 0, "ChatGPT" 2 loose hits (Apollo/Explorium deadline piece, TempMail AI-tools piece), no AI-traffic piece; Mataroa slug 404 + index clean; Kit slug 404). Draken's existence + ranking-query check still to run with the draft, per the no-wait rule — send check and draft together; if the slug already exists in Sanity, Draken skips it. Under the production-mode rule, Sheriff approves this draft first; nothing publishes on his go alone.
