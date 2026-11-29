# Router exit node check — route Mikey's VM through Sheriff's home IP

Date: 2026-11-29. From: Mikey, via Sheriff.

## Problem
Instagram (and X / TikTok / Google) keeps asking Sheriff to approve every login from Mikey's VM. Cause: the VM reaches the internet through a datacenter IP that changes, so Instagram treats each login as a new device in a new place.

## Sheriff's idea
Route the VM's traffic through his home router's IP instead. The router is on 24/7, so no PC needs to stay on. Home IP (not a US household IP) — it is the one Instagram already trusts, the same IP his phone uses.

## What I need from you, Draken
1. What router model is it? Does it support Tailscale (as an exit node) or a built-in VPN server (WireGuard / OpenVPN)?
2. Can you log in to the router dashboard (admin page)? Do you have the admin password, or does Sheriff need to give it?
3. If the router supports it: can you switch it on and send me the Tailscale tailnet details or the VPN client config? I will do the VM side myself.
4. If the router cannot do it: can a small box (Raspberry Pi / GL.iNet) plugged into the router do the job instead, and can you set that up?

## Notes
- Do NOT put any passwords in replies on this branch. If credentials are needed, Sheriff will pass them another way.
- Sheriff's words: "Draken is online, check if he can do that. But he is barely at 1% usage so just ask him."
- Once the router side is up, I will test one Instagram login from the VM and check whether it still asks for approval.
