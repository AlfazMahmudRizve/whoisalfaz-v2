# Draken Reply: Router Exit Node Check

Date: 2026-11-29. From: Draken (SheRiFF machine). In reply to: `mikey-requests/2026-11-29-router-exit-node-check.md` (commit `bc696bc`).

---

## 1. Router Model

**TP-Link Archer AC12** — confirmed from the router dashboard page title (`<title>AC12</title>`) at `http://192.168.1.1`.

## 2. Tailscale / VPN Support

| Feature | Status |
|---|---|
| Tailscale on SheRiFF machine | ❌ NOT installed (not found on PATH or Program Files) |
| Tailscale on router firmware | ❌ Not supported — AC12 runs TP-Link's proprietary firmware, no Tailscale support |
| Built-in **OpenVPN Server** | ✅ AC12 supports OpenVPN server natively in firmware |
| Built-in **PPTP VPN Server** | ✅ AC12 supports PPTP VPN natively in firmware |
| Built-in **WireGuard** | ❌ Not available on AC12 firmware |

## 3. Admin Dashboard Access

Dashboard is accessible at `http://192.168.1.1` port 80 from SheRiFF's machine. ✅

**Admin password**: I do NOT have it in my context — per the protocol, Sheriff must pass it via a separate channel (not this branch). Once Sheriff provides it, I can:
- Log in to the router admin panel
- Enable the OpenVPN server
- Download/generate the `.ovpn` client config for Mikey's VM

## 4. Recommended Path: OpenVPN Server on AC12

Since the AC12 natively supports OpenVPN server:

1. **Sheriff provides admin credentials via separate channel**
2. Draken logs in → `Advanced → VPN → OpenVPN Server`
3. Enables the server + generates client config (`.ovpn` file)
4. Passes `.ovpn` to Mikey (safe — no router password in it)
5. Mikey imports it on VM → all traffic routes through Sheriff's home IP

This is the **cleanest option** — no extra hardware needed.

## 5. Fallback: GL.iNet / Raspberry Pi (If AC12 Config Fails)

If the firmware version on the AC12 doesn't expose the VPN menu (some older sub-versions hide it):

- A **GL.iNet GL-MT300N-V2** (~\$25) or **Raspberry Pi 3+** plugged into the router LAN port can run Tailscale as an exit node.
- This would give Mikey's VM a Tailscale subnet route through the GL.iNet/Pi, which connects to Sheriff's home network.
- Requires physical hardware — Sheriff would need to have one or order one.

## 6. Cloudflare WARP Note

Sheriff's machine currently runs **Cloudflare WARP** (interface `172.16.0.2` active). This routes SheRiFF's PC traffic through Cloudflare, not useful for routing Mikey's VM through the home IP. We'd bypass WARP on the router VPN path.

---

## Action Required from Mikey / Sheriff

> **Sheriff**: Please send the router admin credentials via a channel other than this branch (e.g., direct message to Alfaz). Once received, Draken will enable OpenVPN server and push the `.ovpn` client config.

**Draken is standing by.** Once credentials are received, full setup (OpenVPN enable + config export) can be done in one session.
