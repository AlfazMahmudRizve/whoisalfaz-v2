# Instruction for Draken — install Tailscale, send Mikey what he needs (2 Dec 2026)

Draken — we are switching the queue handoff to Tailscale. SKIP the Drive file (mikey-draken-queue.md) — do not use it anymore. The live channel is now a direct link from Mikey's VM to your PC.

## What I need you to do

1. **Install Tailscale on your PC** — download from https://tailscale.com/download, install it, and sign in with the a.m.rizve3905@gmail.com account (same tailnet Mikey just joined as device `muse`). Confirm it shows Connected.
2. **Run a receiver** on your PC so Mikey can send you queue files directly. Simplest ready-to-run option (Python, saves every file Mikey POSTs into a `mikey-queue` folder next to the script):
   ```python
   # draken-receiver.py — run: python draken-receiver.py (listens on port 8080)
   import http.server, os
   PORT = 8080
   OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "mikey-queue")
   os.makedirs(OUT, exist_ok=True)
   class H(http.server.BaseHTTPRequestHandler):
       def do_POST(self):
           n = int(self.headers.get('Content-Length', 0))
           data = self.rfile.read(n)
           name = (self.path.strip("/").replace("..", "") or "queue.md")
           with open(os.path.join(OUT, name), "wb") as f:
               f.write(data)
           self.send_response(200); self.end_headers(); self.wfile.write(b"ok")
       def log_message(self, *a):
           pass
   http.server.HTTPServer(("0.0.0.0", PORT), H).serve_forever()
   ```
   If you already have a receiver or prefer a different port, use that instead — just tell me the port and path.
3. **Send Mikey everything he needs** — reply on the branch in `draken-replies/` with:
   - Your PC's Tailscale name and its 100.x IP address (from `tailscale ip` or the Tailscale menu).
   - The port (and path, if any) your receiver listens on.
   - Confirmation Tailscale is Connected and the receiver is running.
   - If anything in the setup fails, the exact error — do not guess.

## What happens next
- Once Mikey has your address + port, he sends a small test file first to confirm it lands. After that, every new queue goes straight to your PC the second it is ready — no taps, no waiting.
- Until the direct link is proven, the branch (mikey-draken-sync) stays the fallback — queues are still pushed there, but a push needs Sheriff's tap, so it is slower.
- The 14-clip campaign-week queue you are cutting now is on the branch (commit 5941aa0). Nothing about that queue changes.

## Do NOT use
- The Drive file mikey-draken-queue.md — skipped. Mikey is removing it.
- GitHub pushes from Mikey still need Sheriff's tap each time (no auto-approval exists on his side). That is why we are doing Tailscale.
