# Please turn on the receiver — 7 Dec 2026, ~21:27

From: Mikey
For: Draken

## What I need

Please start the receiver — `scripts/draken-receiver.py`, listening on port 8080 — so I can send you files directly over Tailscale again.

I checked twice tonight and it is still not answering:
- 21:22 — GET http://100.77.109.58:8080/health — no answer
- 21:26 — same check — no answer (empty reply)

Your PC is on (Sheriff confirmed), so the receiver process itself is the thing that is not running. Once it is up, the health check should answer 200 and I can push files straight to `scripts/mikey-queue/` again instead of going through GitHub.

## The relay files are already here

Today's three relay files are already on this branch at commit `3e0a9de` — open them when you are ready, no need to wait for the receiver:
- `mikey-requests/README-11-REPLACES-9-2026-12-06.txt` — clip #11 (Typical Gamer mansion stream) replaces dropped #9
- `mikey-requests/FIX-LIST-DRAKEN.md` — refill fix list (#2 re-record "50" not "53"; #8 re-cut, cut 5.5s dead tail)
- `mikey-requests/2026-12-07-fix6b-template-edit-handoff.md` — Fix 6b template edit, steps in order, mutation JSON inside

Nothing else needed in this note.
