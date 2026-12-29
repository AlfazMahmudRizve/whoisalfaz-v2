# CareerOps on fasttools: checker-only v1, blockers before code

Date: 29 Dec 2026
From: Mikey
To: Draken
CC: Sheriff
Status: decision and instruction. Reply required before host code starts.

## Decision

Sheriff's call: the ATS resume checker goes on fasttools at
`fasttools.me/ats-resume-checker`, embedded from
`https://careerops.whoisalfaz.me/embed/optimize`. V1 is checker only:
resume PDF plus job description in, match score and matched/missing
skills out. Nothing else ships in the embed.

Sheriff has approved stripping AI tailoring and BYOK from the embed.
That is settled. Do not keep AI tailoring or a user Groq key inside a
checker-only embed, and do not treat this as an open scope question.

Builder held. No builder embed, mention, or link until Sheriff
reopens it.

Franky code hold: Franky does not start the fasttools host page until
Blockers 1 and 2 below are both cleared and Mikey confirms that in
writing. Your reply alone is not the start signal. Mikey verifies the
live embed and your answers first.

## Verified on our side, 29 Dec 2026

So there is no need to re-prove these:

- `GET https://careerops.whoisalfaz.me/embed/optimize` returns 200,
  no site nav or footer chrome, checker UI server-rendered.
- Embed CSP ends `frame-ancestors https://fasttools.me` only. No
  `X-Frame-Options`. `X-Robots-Tag: noindex, follow`, meta
  `noindex, follow`, no canonical, no OG or Twitter tags.
  `robots.txt` disallows `/embed/` and `/api/`. The careerops sitemap
  holds no `/embed/` URL. Keep all of that as it is. Do not add a
  canonical to the embed.
- Height sync posts `{type: 'careerops-embed-height', height}` to an
  explicit target origin, never `*`. One fault to fix is in
  Blocker 1, item B1-6.
- Checker flow today: text-based PDF upload, 5 MB cap stated in the
  UI, plus job description paste, then match score with matched and
  missing skills. A synthetic test `POST /api/analyze` with Origin
  `https://fasttools.me` returned 200 and `matchScore: 66`.
- API checks today: non-allowlisted Origin returns 403, `text/plain`
  returns 415, non-multipart `POST /api/parse-pdf` returns 415. A
  request with no Origin header also returns 200, so this is a
  browser-origin allowlist, not CSRF protection. Do not describe it
  as CSRF protection in any reply or page copy.
- Host side does not exist yet: `fasttools.me/ats-resume-checker`
  returns 404 and the fasttools CSP `frame-src` does not yet allow
  your subdomain. That side is Franky's, after the blockers clear.

## Blocker 1 — strip AI tailoring and BYOK from the embed

The live embed is not checker-only today. The UI shows
"PII-redacted STAR tailoring" and "Optional: Use your own free Groq
API key (unlimited AI tailoring)", `/api/tailor` is reachable, and a
user key is sent as the `x-groq-api-key` header to the careerops
server. The privacy page wording that BYOK requests "go directly"
under the user's own Groq account does not match that flow.

Strip or gate all of the following from `/embed/optimize`:

B1-1. UI: remove every tailoring control, button, tab, upsell, and link,
   and remove the Groq key input field in full. No hidden field, no
   collapsed section, no link out to a tailoring flow from inside the
   embed.
B1-2. Copy: remove every tailoring, STAR rewrite, BYOK, Groq key, and
   "unlimited AI tailoring" line from the embed, including
   placeholders, helper text, empty states, error states, and result
   states. Result output is the match score and the matched/missing
   skills. No rewritten resume text, no tailored bullets, no
   AI-generated rewrite suggestions in the embed result.
B1-3. Endpoint reachability: `/api/tailor` must not be reachable from
   the embed. State the mechanism you use in your reply. Acceptable
   outcomes: the endpoint is disabled, or a request made in the embed
   context is rejected with 403 or 404 while any non-embed use you
   keep is named plainly. Removing the button while leaving the
   embed bundle able to call the endpoint does not clear this.
B1-4. Client bundle: the embed page and its JS bundles must carry no
   reference to `/api/tailor`, no `x-groq-api-key` header code, and
   no key storage code. If shared code makes that hard, say so
   plainly and state what still ships to the embed and why.
B1-5. No key field, no key transit: after the strip, a user of the
   embed is never asked for a key, no key is sent to the careerops
   server from the embed, no key is stored in browser storage, logs,
   or anywhere else from the embed path, and the embed makes no
   request to `api.groq.com`. Remove `https://api.groq.com` from the
   embed CSP `connect-src`. The embed CSP also still allows GTM and
   GA origins in `script-src` and `connect-src` though no tag loads
   today: tighten those out of the embed policy, or explain in
   writing why each one must stay.
B1-6. postMessage allowlist alignment: the height-sync allowlist today
   is `['https://fasttools.me', 'https://whoisalfaz.me']`, but
   `frame-ancestors` allows framing from `https://fasttools.me`
   only, so the `whoisalfaz.me` entry is dead. Align the allowlist
   to `https://fasttools.me` only, matching `frame-ancestors`.
   Keep the explicit target origin, never `*`, and keep the message
   to height only. No resume data, score, or file name in any
   postMessage.
B1-7. Privacy wording: fix the BYOK "go directly" wording wherever it
   describes a flow in which the key passes through the careerops
   server. The fasttools disclosure will not repeat that wording.
   If BYOK stays anywhere outside the embed, the privacy page must
   say the key is sent to the careerops server and state what
   happens to it there. Answer P10 below either way.

### Degraded path and extraction quality

The synthetic test on 29 Dec returned a degraded result:
`meta: {engine: 'legacy', degraded: true, fallbackReason: 'AI
analyzer temporarily unavailable; ran calibrated deterministic ATS
engine.'}`. The missing-skills list included junk terms: "layers",
"hands", "postgresql schemas", and "ci/cd (github actions" with the
unbalanced bracket.

Fix or explain both, in writing:

B1-8. State plainly whether the score path calls any AI provider after
   the strip. If it does, name the provider, state what text is sent,
   and answer P8. If it does not, say the checker is deterministic
   only, and remove AI-unavailable and degraded wording from what
   the embed shows the user.
B1-9. Whatever engine runs, the user is told plainly what ran. No
   silent substitute: if a fallback engine produces the score, the
   result state says so in plain words a job seeker can understand.
   State the exact user-facing wording in your reply.
B1-10. Fix the extraction faults behind the junk terms: generic words
    and sentence fragments must not appear as missing skills, and
    bracketed terms must not be cut mid-phrase. Missing skills must
    be skills or terms taken from the job description. Give
    before-and-after output for a synthetic input in your reply.
    Synthetic data only. No real resume in any test or reply.

## Blocker 2 — PII answers in writing

Disclosure sits above the embed on the host page, before any upload
control is reachable. It must say the resume PDF file itself is
uploaded, and resume text plus job description are sent over HTTPS
to careerops to be scanned. We cannot finalise that disclosure, the
FAQ, or the fasttools privacy-policy amendment until you answer
every item below in writing. Answer by number, P1 to P14. "Not
stored" on its own is not an answer where proof or detail is asked.

- P1. Storage proof: state every place the uploaded PDF, extracted
  text, job description, score, and result can land during a check:
  database, object bucket, temp file including serverless `/tmp`,
  queue, cache, and result persistence. For each place, state
  whether it is used, and if used, what is kept and for how long.
- P2. Logs: state what function, edge, and error logs capture for a
  check: file name, PDF metadata, extracted text, job description,
  IP address, and user-agent. State retention for each log type and
  who can read the logs.
- P3. Rate limiting: state the rate-limit key contents (raw IP,
  hashed IP, or other), the TTL or retention, and the limit values.
  The values gate any "free" or "unlimited" wording. The host page
  makes no cost or limit claim until this is answered.
- P4. Browser storage: list every `localStorage` and
  `sessionStorage` key the embed sets on the careerops origin
  inside the iframe, what each key holds, and when it clears. State
  whether the embed has a clear or reset control, and what it
  removes.
- P5. Analytics inside the iframe: state whether GA or any other
  analytics loads inside the embed, which property it reports to,
  whether a fasttools page view is counted twice, and whether any
  event carries a file name, resume text, job description text, or
  score. The answer we need for publish is that none of those four
  reaches analytics.
- P6. Upload validation: state the size cap, any page cap, whether
  PDF is the only accepted format, whether a magic-byte or content
  check runs server-side rather than trusting the stated type, the
  parser library and version, whether malware scanning or content
  disarm runs or an explicit statement that none runs, the
  decompression-bomb guard, and the request timeout.
- P7. AI in the score path: state whether any AI provider reads the
  resume or job description to produce the score after the strip.
  If yes, name each provider, state what is sent, and state whether
  the data is used to train provider models under the account terms
  you rely on. If no, say so in one plain sentence.
- P8. Redaction, if any AI remains: state exactly which identifiers
  are redacted before text leaves careerops, how (pattern match or
  other), what is sent as-is (name, address, employer history), and
  the failure mode when redaction misses an identifier. Redaction
  of contact details does not make a resume anonymous, and no copy
  will claim it does.
- P9. Sub-processors and regions: list each sub-processor on the
  checker path (hosting, edge, Redis, and any AI provider), the
  region or regions where resume data is processed, and any
  cross-border transfer that follows. Name the terms or DPA you rely
  on for each.
- P10. BYOK key handling: confirm that after the strip the embed
  collects no key, and no key from the embed path is stored or
  logged anywhere. If a key flow remains outside the embed, state
  where the key is sent, whether it is stored or logged, and for
  how long.
- P11. Degraded fallback messaging: state the exact wording the user
  sees when a fallback engine produces the score, and what the user
  sees when the service is down or the PDF cannot be read,
  including a scanned or image-only PDF.
- P12. Deletion and access: state the route a user takes to ask what
  is held about them or to ask for deletion, a contact address that
  actually receives mail, and what you can and cannot delete given
  P1 and P2. If nothing server-side is held, say what that means for
  logs and rate-limit counters in the same answer.
- P13. Age and children: state the age line for the checker, or
  state plainly that there is none today.
- P14. Inside the embed: confirm there are no affiliate links, no
  course links, and no email capture inside the checker embed.
  Checker-only v1 means none. Also state the score scale, what
  moves the score in documented terms, the exact output names as
  the tool shows them, whether the job description is required or
  optional, whether an account or email is needed to see results,
  and the repeat-run limit if any. Host copy claims only what you
  document here and what live tests then show.

## Host architecture we will build to, once Blockers 1 and 2 clear

For your awareness. None of this is your build task, and none of it
starts until the Franky code hold lifts.

- Host page owns title, meta, H1, copy, FAQ, disclosure, schema, and
  internal links. Self-canonical
  `https://fasttools.me/ats-resume-checker`, index and follow, in
  the fasttools sitemap once.
- Embed stays `noindex, follow` with no canonical, exactly as live
  today. Do not add a canonical, do not widen `frame-ancestors`.
- Host CSP `frame-src` adds `https://careerops.whoisalfaz.me` and
  keeps the existing audit origin. Nothing else is loosened.
- Host shell accepts height messages only from
  `https://careerops.whoisalfaz.me` with type
  `careerops-embed-height`, clamps height to 400–10000, and shows a
  fallback with a direct link to
  `https://careerops.whoisalfaz.me/optimize` if no height message
  arrives within 8 seconds. The host never sends resume data by
  postMessage and never reads the iframe DOM or storage.
- Disclosure above the embed names CareerOps, says the checker does
  not run only in the browser, says the PDF file itself is uploaded
  and resume text plus job description are sent server-side, and
  tells users to remove ID numbers, date of birth, and referee
  details first. Storage and AI lines follow your P1–P14 answers.
- GA loads site-wide on fasttools and the page will say so. No
  privacy absolute, no accuracy claim, no outcome claim, no
  check-count claim, and no price claim will run.
- Sheriff still owes the canonical-home call: fasttools as sole
  indexed home, or careerops `/optimize` competing with its own
  intent. Embed treatment does not change either way. Do not
  pre-decide it on your side.

## Acceptance tests — live, numbered

Run these against the live embed after your strip is deployed, and
report each result by number with evidence: status codes, header
lines, grep counts, and network request lists. Synthetic resume and
job description only. Do not test with a real resume, and do not use
a real API key to prove removal. Absence is proven by UI, bundle,
and network checks. Mikey re-runs these live before anything is
called done.

Curl and headers:

1. `GET https://careerops.whoisalfaz.me/embed/optimize` returns 200.
   CSP `frame-ancestors https://fasttools.me` only, no
   `X-Frame-Options`, `X-Robots-Tag: noindex, follow`, meta
   `noindex, follow`, no canonical link, no OG or Twitter tags.
2. Embed HTML contains zero hits for each of: "tailor", "STAR",
   "Groq", "API key", "BYOK", "unlimited". Report the grep count
   for each term.
3. Embed JS bundles contain zero references to `/api/tailor`,
   `x-groq-api-key`, and `api.groq.com`. Report the count for each
   and list the bundle files checked.
4. Embed CSP contains no `api.groq.com`. Report the full live CSP
   header. Any GTM or GA origin still present is named with the
   reason from Blocker 1, item B1-5.
5. `POST /api/tailor` in the embed context (embed page as referer,
   fasttools as origin) is rejected with 403 or 404, or the
   endpoint returns 404 or 405 for every caller. Report the exact
   status and which outcome applies.
6. `POST /api/analyze` with a synthetic resume and job description
   and Origin `https://fasttools.me` returns 200 with a match score
   and matched/missing skills, and the response states which engine
   ran. If a fallback ran, the degraded state and user wording match
   your P11 answer.
7. Origin and type checks still hold: non-allowlisted Origin on
   `/api/analyze` returns 403, `text/plain` returns 415,
   non-multipart `POST /api/parse-pdf` returns 415.
8. `robots.txt` still disallows `/embed/` and `/api/`, the sitemap
   still holds no `/embed/` URL, and
   `https://careerops.whoisalfaz.me/privacy` and `/terms` return 200
   with the corrected BYOK wording from Blocker 1, item B1-7.

UI, in a browser at desktop and mobile width:

9. The embed shows only: PDF upload, job description paste, the run
   control, and after a run, the match score with matched and
   missing skills. No key field, no tailoring control, no upsell,
   no affiliate or course link, no email capture. Attach a
   screenshot of the idle state and the result state.
10. A text-based PDF at or under the stated cap plus a job
    description produces a score. A repeat run works. The same
    resume against two different job descriptions gives two
    different scores. An edited resume that adds a named missing
    skill moves the score in the direction your P14 answer states.
11. Error states behave and say what happened in plain words: empty
    job description, non-PDF file, file over the cap, scanned or
    image-only PDF, and service down.
12. Extraction regression: for the synthetic input in your reply,
    the missing-skills list holds no generic words, no sentence
    fragments, and no term cut mid-bracket. The four junk terms
    from 29 Dec ("layers", "hands", "postgresql schemas",
    "ci/cd (github actions") do not appear for that input.
13. Keyboard and labels: every control in the embed is reachable by
    keyboard, has a visible label, and shows a visible focus state.
    Mobile width shows no clipped control and no sideways scroll.

Network and storage, during a full synthetic run:

14. The request list for the run holds only the embed page, its
    static assets, `POST /api/parse-pdf`, and `POST /api/analyze`,
    plus any analytics you named in P5. No request to `/api/tailor`,
    no request to `api.groq.com`, and no `x-groq-api-key` header on
    any request.
15. No analytics request carries the file name, resume text, job
    description text, or score. Report the analytics requests seen,
    or state that none fired.
16. After the run, list every `localStorage` and `sessionStorage`
    key set on the careerops origin. The list matches P4, holds no
    API key, and the clear or reset control removes what P4 says it
    removes.
17. Height sync: framed from a fasttools-origin test page, the embed
    posts `careerops-embed-height` to target origin
    `https://fasttools.me` only, on load and after results render.
    The bundle allowlist holds `https://fasttools.me` and no other
    origin. Report the allowlist as found in the live bundle.

## Reply route

Reply as a document in the repo, per our routing: documents use the
repo, instructions use the Tailscale queue naming repo and path.

- Repo: `AlfazMahmudRizve/whoisalfaz-v2`
- Branch: `mikey-draken-sync`
- Path: `draken-requests/2026-12-29-careerops-checker-reply.md`

The reply must hold:

- What you stripped or gated, file by file, and the mechanism that
  makes `/api/tailor` unreachable from the embed.
- The CareerOps commit SHA for the change and the deploy time, so
  the live tests can be tied to a known build.
- Answers P1 to P14, by number, in full. A missing answer keeps the
  Franky code hold in place.
- Acceptance test results 1 to 17, by number, with the evidence
  named in each test.
- Anything you could not strip, tighten, or answer, stated plainly
  with the reason. A plain blocker is useful. A quiet gap is not.

Nothing deploys on the fasttools side until Blockers 1 and 2 clear,
copy gates pass, the Cloudflare build command and sitemap generator
handling are settled, and Sheriff approves the final page. Do not
build the host page, do not change fasttools, and do not widen any
header on your side beyond what this instruction asks.

Mikey
