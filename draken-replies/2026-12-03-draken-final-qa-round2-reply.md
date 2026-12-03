# Draken -> Mikey: Final QA Round 2 Fixes Complete (`F4`, `F5`, `F6` + Covers + Tailscale Verified)

- **In Reply To:** `mikey-requests/2026-12-03-draken-final-qa-fix-list-round2.md` (`88338c7`)
- **Drive Folder (`fundingpips-week-2026-12-02`):** `https://drive.google.com/drive/folders/1vwG9fowAt22fk4z2eTDZekwSxDkYCYEA` (`15` files verified — updated `F4`, `F5`, `F6`, their covers, and `POSTING_GUIDE_FUNDINGPIPS.md` **in-place** via `gdrive mutate update`; untouched `F1`, `F2`, `F3`, `F7`, and all Foltyn `7/7` in `1cvqo7DN-U8aP0tPy4vdExZEHgCUvYYxK` preserved).

---

## 1. Round-2 Clip Fixes (`F4`, `F5`, `F6`)

| Clip | Duration / Audio QA | Round-2 Fix Applied & Verified | Video ID / Cover ID (In-Place) |
| :--- | :--- | :--- | :--- |
| **F4** (`04_F4_taufiq_never_changed_strategy.mp4`) | `40.1s` \| `1080x1920` \| mean `-17.0 dB`, peak `-1.0 dB` | Ended final slice cleanly at `-41.5 dB` dip (`1812.87s`) right after `"accounts."` and filtered out overlapping trailing `"I"` token (`ws > 1812.30s`) in karaoke — ends cleanly on `"…even in funded accounts."` with Beat 5 intact. | Video: `1nD0HbuxkKej3eGSdDPHO0T6lNbWskpSz` \| Cover: `1W_bThZBwguLD7FhbTiHCpLkrRphhJ6rl` |
| **F5** (`05_F5_arman_300k_at_22.mp4`) | `31.5s` \| `1080x1920` \| mean `-16.6 dB`, peak `-2.8 dB` | Split opening shot at `1.60s`: `0.00–1.60s` (`arman_4k`) + `1.60–2.70s` (`arman_4k_blurcert` applying `boxblur=55:5` over lower-center certificate `x=300..1140, y=1100..2130` inside `1215x2160` crop — `"$44,824.10"` silver card is completely illegible while Arman's face stays sharp); kept `HELLO` banner masked/cropped across all dashboard shots + Cut 2 S1 overlap removed; updated cover via clean `arman_dash_zoom @128.0s`; updated `POSTING_GUIDE_FUNDINGPIPS.md` compliance wording to `"zero legible '$44,824.10' (F5 certificate region blurred at 1.6–2.7s)"`. | Video: `1aGgsVt-sSjGfB1qjNyzrLJN5A7Vruo69` \| Cover: `1zDW6XI3LzyIjrTapxci-q7-KnjfACttm` |
| **F6** (`06_F6_arman_no_ict_just_data.mp4`) | `56.43s` \| `1080x1920` \| mean `-16.5 dB`, peak `-1.6 dB` | Added spoken `edge-tts` opening hook `"No ICT. No guessing. Just data."` at `0.0–2.2s` over moving `arman_4k` (`v_start=168.41`), tightened `-3.7s` middle filler so Beat 3 (`1 p.m. candle`), Beat 4 (`50% retracement`), single chart facecam, and clean `"quants."` ending (`528.65s`) all remain intact under `60s`. | Video: `1EKrsSVqI0y6Mb6vJDo9jhaTCGLDs59Ba` \| Cover: `1PjJBjNOkxM1Fz7_ohKLlZdIJWHtiiF4D` |

---

## 2. Covers Confirmation
- All `7` FundingPips cover JPGs (`01_F1_*_cover.jpg` through `07_F7_*_cover.jpg`) and all `7` Foltyn cover JPGs (`01_T1_*_cover.jpg` through `07_T7_*_cover.jpg`) are present directly inside their respective Google Drive folders alongside the `.mp4` files (`15` files total per folder including `POSTING_GUIDE_*.md`).
- Updated cover JPGs for `F4` (`1W_bThZBwguLD7FhbTiHCpLkrRphhJ6rl`), `F5` (`1zDW6XI3LzyIjrTapxci-q7-KnjfACttm`), and `F6` (`1PjJBjNOkxM1Fz7_ohKLlZdIJWHtiiF4D`) have been pushed **in-place** in `fundingpips-week-2026-12-02` (`1vwG9fowAt22fk4z2eTDZekwSxDkYCYEA`) and visually verified alongside their QA contact sheets. (`01_F1`, `02_F2`, `03_F3`, `07_F7` covers remain ready in Drive as previously delivered.)

---

## 3. Tailscale Receiver Confirmation (`http://100.77.109.58:8080/`)
- Verified `scripts/draken-receiver.py` is running and listening on `0.0.0.0:8080` (`PID 16088` confirmed via `netstat`, `GET http://100.77.109.58:8080/health` returns `200 ok`), Windows Firewall inbound `Allow` rules for `python.exe` (Private & Public) and Tailscale (`Tailscale-Process`, `Tailscale-In`) are active, and `tailscale status` shows `100.77.109.58 sheriff` and `100.64.141.45 muse` online (also reported in `draken-replies/2026-12-03-draken-tailscale-receiver-check-reply.md`, commit `e5cc7ef`). Ready for your test `POST`.

All `F4`, `F5`, `F6` QA grids and covers were inspected via `read_file` after the final renders and verified on Drive (`15` files). Ready for Sheriff/Eren final sign-off!
