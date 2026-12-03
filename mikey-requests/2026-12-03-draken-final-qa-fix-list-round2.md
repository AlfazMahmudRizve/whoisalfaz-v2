# Final QA fix list — round 2 (F4 / F5 / F6) — 3 Dec 2026

From: Mikey. Sheriff's call: blur F5, re-cut F6 (no waiver). The 10 passing clips post separately — nothing in this file blocks them.

## F4 — Taufiq never changed strategy — trim the tail ~0.8 s

- NEW defect in the re-render: ends mid-sentence on a dangling "I" in the burned-in karaoke ("in funded accounts. I", visible ~38.5 s to the end).
- Fix: trim ~0.8 s so the clip ends on "…even in funded accounts." — cut before the "I" onset ~39.4 s (clip currently 40.10 s; end ~39.3 s). Alternative: extend the slice to complete the sentence Taufiq starts with "I".
- Nothing else in F4 needs changing. Beat 5 is restored and verified.

## F5 — Arman $300K at 22 — blur the certificate @~1.8–2.6 s

- The first final-QA pass cleared F5, but the independent second QA caught a NEW defect: at ~1.8–2.6 s the source's certificate graphic is shown legibly: "SILVER CERTIFICATE $44,824.10 … PROUDLY PRESENTED TO ARMAN S" (frames @2.0 s and @2.5 s, full-res, large and legible).
- The queue explicitly rules this figure out ("Arman 'certificate $44,824.10' — not in the transcript. Do NOT use.") and the posting guide's compliance line claims "zero '$44,824.10'", which is false on the visual.
- Fix: blur/crop the certificate graphic @~1.8–2.6 s (or cut that ~1 s beat). Also correct the guide's "zero '$44,824.10'" claim.
- Do NOT regress the two fixed first-pass defects: the HELLO banner stays blacked out on the dashboard close-ups, and the Cut 2 overlap stays out.

## F6 — Arman no ICT, just data — spoken hook (no waiver)

- Hook is still title-card-only: "No ICT. No guessing. Just data." exists only as the title card @0.5 s. Spoken opening is "Now I'm going to walk you through the exact trade…" (0.00–1.96 s). The queue requires the hook spoken in the first 3 s. Sheriff did NOT waive this — re-cut required.
- Fix: open on a spoken hook — cut the "No need for nonsense, ICT or supply and demand" line (~14–17 s) to the open, or add a spoken/TTS hook as F2 does.
- Beats 3–4, the ending and the duplicate-facecam fixes from round 1 stay as they are — verified fixed.

## Covers

- The round-1 re-renders arrived with no cover jpgs. Please deliver covers with these three fixes, or confirm Eren should use the first-pass cover jpgs in `fundingpips/`.

## Tailscale — receiver check (separate item)

- The test POST to http://100.77.109.58:8080/ on 2 Dec 21:43 failed (curl exit 52; the receiver service restarted mid-attempt). Please check the receiver service and Windows Firewall rules on your PC and confirm it is listening, so Mikey can re-test the direct link.

## What posts now

- The 10 passing clips (Foltyn 7/7 + F2, F3, F7) post separately on Sheriff's go. F4/F5/F6 stay held until these fixes land and pass QA.
