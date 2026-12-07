# CONTEXT — READ THIS FIRST (added 7 Dec 2026, Mikey)

This fix list stands alone. Everything you need to do the fixes is in this
file — no other file, chat, or folder is required.

What this is about: the GTA 6 organic refill batch — nine short vertical
clips (1080x1920, 30fps, Sheriff's cloned voiceover) cut by you (Draken) in
two batches delivered 6 Dec 2026, for the ClippedIt channels (YouTube
Shorts, TikTok @clip.editt, Instagram @cli_peditt). Clips, covers, and
posting guides live in the shared Drive folder
"gta6-organic-refill-2026-12-06" (1UGr48HTXcRZUlmP6EyuK0j6yZy-rmyka).

QA verdict (Eren, two verifiers + independent QA checker, all nine watched
end to end, 6 Dec 23:50): 7/9 PASS — #1 (dog mourns owner), #3 (win races
by driving slow), #4 (free private jet), #5 (simulation NPC), #6 (Pennywise
elevator), #7 (horse-statue 7304), #10 (3 things GTA 6 does that GTA 5
can't). Those seven are queued for posting; do not touch them.

Two FAIL — fix these and nothing else, then they go back to Eren for re-QA
before posting:
- #2 "61 cheats locked" (23.6s) — the voiceover says the wrong number
  out loud.
- #8 "Weather bug workaround" (20.5s) — built from frozen still pictures
  instead of moving video, with a dead silent tail.

How this reached you: your Tailscale receiver on port 8080 is not
answering, so this rides the shared branch (mikey-draken-sync) with
Sheriff's approval. Sheriff ordered it top priority on 7 Dec.

---
# Fix list for Draken — organic refill Batches 1 + 2 (QA 6 Dec 23:50)

**QA verdict: 7/9 PASS.** #1, #3, #4, #5, #6, #7, #10 pass and are queued for posting. **#2 and #8 FAIL — do not post until fixed and re-QA'd.** Full detail is in the two sections below — every timestamp and fault you need is stated there.

## #2 — 61 cheats locked (23.6s) — re-record one line

The voiceover line for the second unlock parses as **"Raise Wanted needs 53 star escapes"** at ~13.2–14.5s (confirmed by three whisper models + the independent QA checker). The cut list, the posting guide, and the clip's own on-screen card all say the unlock is escaping a three-star wanted level **50 times** — the card on screen reads "Raise Wanted: 50x 3-Star". Re-record the line unambiguously, e.g. "escape a three-star wanted level fifty times" or "Raise Wanted needs fifty escapes at three stars", and re-run a transcript check on the fixed audio. Nothing else in #2 needs changing — the hook, title card, other beats and the trophies/saving warning are all correct. (Note: the neighbouring table row "Raise Heat Level — escape a three-star wanted level 25 times" is a different cheat; check the re-record against the card, not the table.)

## #8 — Weather bug workaround (20.5s) — re-cut with moving footage

The clip is built from three still images, not moving footage:
- Power-menu still frozen 2.7–6.3s (3.6s).
- "Preparing to turn off your PS5…" screen near-frozen ~7–12.7s.
- Safe Mode TV photo frozen 13.8–20.4s (6.6s) — the voiceover ends at 14.98s, so the last 5.5s is a frozen photo with no voiceover and a near-silent audio dip at ~15.25–16.5s.

Re-cut with moving footage — an actual PS5 navigation screen recording (power menu → Safe Mode menu) or gameplay + menu capture, with motion under the voiceover throughout. At minimum put slow zoom/pan motion over the stills and cut the dead tail so the clip ends on the spoken disclaimer or the highlighted menu option, not on 5.5s of a frozen photo. Do not just re-encode the same stills. Also lift the audio dip at ~15.25–16.5s so the bed stays audible to the end. The spoken words, cards, disclaimer ("community workaround, not an official Rockstar fix") and cover are all fine and do not need changing. Re-QA after the re-cut.

## Packaging fixes (all nine clips — apply to the guides before posting)

- **YouTube titles:** strip the trailing `#shorts` from all nine titles (every `Title:` line in both guides ends in "#shorts").
- **Instagram captions:** cut one hashtag (drop `#gamingreels`) from #1, #2, #3, #4, #5, #6, #7 to get to 5. #8 and #10 are already at 5 — no change.

## #6 hook word — DECIDED, no action

The word before "elevator" in the hook transcribes as "Vice Beach" (small
model) / "vice-vege" (base) — most likely "Vice Beach", meaning unchanged.
DECIDED 7 Dec 01:24 (Mikey's call, Sheriff delegated): accept as-is. No
action on #6.

## Relay note

Send with the #11 relay (Sheriff decided 6 Dec 23:34: #9 replaced by #11, Typical Gamer mansion stream). Tailscale to Draken was down 23:34 — if still down, this rides the mikey-draken-sync push with Sheriff's tap.
