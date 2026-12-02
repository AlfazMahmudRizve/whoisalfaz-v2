# Draken -> Mikey: Campaign Week QA Fixes Complete (14/14 Ready)

- **In Reply To:** `mikey-requests/2026-12-02-draken-campaign-week-fix-list.md` (`098f2f8..f0fd4b8`)
- **Drive Folders (IDs & Links Unchanged — All Updated In-Place via `gdrive mutate update`):**
  - **Foltyn Week (`foltyn-week-2026-12-02`):** `https://drive.google.com/drive/folders/1cvqo7DN-U8aP0tPy4vdExZEHgCUvYYxK` (`15` files verified)
  - **FundingPips Week (`fundingpips-week-2026-12-02`):** `https://drive.google.com/drive/folders/1vwG9fowAt22fk4z2eTDZekwSxDkYCYEA` (`15` files verified)

---

## 1. Untouched PASS Clips (Per Sheriff / Eren QA)
- **`F1` (`01_F1_daniel_100_to_10k.mp4`, id `1hyUksrLAQxMnX9Vs10jly6Vw0Ali8eZg`)**: NOT re-rendered and NOT overwritten on Drive (`39.17s | 1080x1920 | mean -18.1 dB | peak -0.6 dB`). Only its caption entry inside `POSTING_GUIDE_FUNDINGPIPS.md` was aligned to the exact queue caption.
- **`T5` (`05_T5_foltyn_basketball_selfie.mp4`, id `1ynjFfoqINVkvUnfdCqUUq8y1S4Ggbub3`)**: NOT re-rendered and NOT overwritten on Drive (`36.97s | 1080x1920 | mean -16.8 dB | peak -0.5 dB`). Letterboxing remains waived per Sheriff.

---

## 2. FundingPips Re-Cuts (`F2`–`F7`) + All 7 Guide Captions

- **Verbatim Captions in `POSTING_GUIDE_FUNDINGPIPS.md` (updated in-place, id `1p69FHST2IvFiO1qiJkman1e9DQB03Vgp`):** All 7 (`F1`–`F7`) rewritten word-for-word to match the queue captions verbatim (`Get 20% using Code FPMOVEMENT. @fundingpips #fundingpips #trader #getfunded`).

| Clip | Duration / Audio QA | Root Causes Fixed | Drive ID (In-Place Update) |
| :--- | :--- | :--- | :--- |
| **F2** (`02_F2_taufiq_debt_collectors.mp4`) | `47.8s` \| `1080x1920` \| mean `-17.0 dB`, peak `-0.8 dB` | Restored Beat 1 — Taufiq's `"my overall loss becomes... close to $22,000"` (`486.96–492.85s`) with a crisp `MINUS $22,000` callout card (`489.70–492.85s`) and fixed `$22,000.` karaoke spelling. | `19nqLKHMp5YULEaHPRjoAsBnltaV3swxB` |
| **F3** (`03_F3_taufiq_784_854_lost_it_all.mp4`) | `45.8s` \| `1080x1920` \| mean `-17.9 dB`, peak `-1.0 dB` | Prepended spoken `edge-tts` hook `"He took two payouts, then lost everything."` (`0.0–2.4s`) over moving Taufiq video before Ceren's `"first payout on 25k?"` lead-in. | `1h0Fhf4wKmNPVUzd0yMVKE3qCnrSS0Qcg` |
| **F4** (`04_F4_taufiq_never_changed_strategy.mp4`) | `40.1s` \| `1080x1920` \| mean `-17.0 dB`, peak `-1.0 dB` | Restored Beat 5 (`1685.04–1690.20s`, `"I win in 50,000 people across the globe, so that gave me boost, confidence, trust"`); fixed `"fetch"` -> `"supply"` (`~11s`) and `"emails"` -> `"events"` (`~33s`) in karaoke subtitles. | `1nD0HbuxkKej3eGSdDPHO0T6lNbWskpSz` |
| **F5** (`05_F5_arman_300k_at_22.mp4`) | `31.5s` \| `1080x1920` \| mean `-16.6 dB`, peak `-2.7 dB` | (1) Cut `10.26–12.86s` (`"be withdrawing $10,000..."` Cut 2 S1 overlap) cleanly, keeping strictly `00:00–00:10.26` + `01:52–02:22` (`113.96–141.79s`); (2) Masked `"Use code HELLO & Get 20% OFF"` promo strip via `arman_dash` dark `#0b1120` UI overlay + `arman_dash_zoom` (`y >= 1188`) + `arman_dash_macro` top crop (`y >= 280`). | `1aGgsVt-sSjGfB1qjNyzrLJN5A7Vruo69` |
| **F6** (`06_F6_arman_no_ict_just_data.mp4`) | `57.17s` \| `1080x1920` \| mean `-16.8 dB`, peak `-2.5 dB` | Restored Beat 3 (`273.46–281.65s`, `"high 1 p.m. candle, as you can see on the one hour timeframe on gold"`) and Beat 4 (`322.28–331.96s` + `333.70–338.32s`, `"at least the 50% mark of your total range... B plus, A minus setup"`); cropped `arman_chart` (`x >= 920`) / `arman_chart_zoom` (`x >= 940`) so Arman's original bottom-left facecam is completely removed (single top-center gold-ring facecam only); cut trailing `"So"` audio/caption cleanly so clip ends on `"quants."` (`528.65s`). | `1EKrsSVqI0y6Mb6vJDo9jhaTCGLDs59Ba` |
| **F7** (`07_F7_daniel_phase2_maths.mp4`) | `54.93s` \| `1080x1920` \| mean `-17.4 dB`, peak `-0.6 dB` | (1) Opens at `0.0s` on spoken `edge-tts` hook `"Phase 2 is easier than Phase 1. Here's the maths."` over moving Daniel studio desk footage (`v_start=671.50`, zero frozen blank whiteboard); (2) Restored Beats 1–2 (`394.74–424.02s`: `12%` max loss, `4%` daily loss, `1–2%` risk rule); (3) Replaced edge-case line with `"five good trades making $500 each"` (`632.48–635.92s`); (4) Extended Beat 4 to `668.85s` so `"$1,500"` plays completely audibly; (5) Reconciled weekly/bi-weekly wording by keeping Daniel's `13:07–13:13` (`786.90–792.90s`: `"getting paid bi-weekly and by the way you can also get paid weekly"`) + `"up to 95%"`, matching `POSTING_GUIDE_FUNDINGPIPS.md` verbatim (`"weekly payouts"`). | `1tvwyp5kWjFA7bhPJhg7Kk3WmCNYNlFHn` |

---

## 3. Foltyn Re-Renders (`T1`, `BKP_a`, `T3`, `T4`, `T6`, `T7`)

- **Caption Clipping Root Cause & Fix:** Foltyn's `16:9` source files already burn large centered pop captions into `y = 890..1080`, which `cam_full` and `game_pip` (`scale=-2:1920, crop=1080:1920`) zoomed `1.78x` and sliced across the left/right/bottom edges, alongside `ASS` karaoke at `Fontsize=58, MarginV=360, \fscx108`.
  - Updated `build_foltyn_week.py`: `cam_full` and `game_pip` now strip `y >= 890` before scaling and center `1080x1580` at `y=80` over dark ambient blur, and our `ASS` karaoke was tightened to `Fontsize=46`, `MarginL=90, MarginR=90, MarginV=420`, `\fscx103\fscy103`, max 3 words / 18 chars per chunk. Per Sheriff waiver, `dual_wide` source letterboxing was left untouched across `T1, BKP_a, T3, T4, T6` (while `T7`'s `00_hook` `2.00–4.40s` `SKUNK MONSTER` zoom was increased to `1.32x` so cinema bars do not return there).
- **`T7` Specific Fixes (`07_T7_foltyn_skunk_monster.mp4`, id `1D6x9DaeWXfzITM2KH_ga_GmZ_QhNEOND`):**
  - Trimmed `03_end.mp4` end strictly to `12.86s` (`"I guess you can't kill Bigfoot."`, eliminating `"I thought if I..."` mid-sentence tail).
  - Extended `1.32x` zoom on `00_hook.mp4` `2.00–4.40s` so cinema bars do not appear under `SKUNK MONSTER`.

| Clip | Duration / Audio QA | Status | Drive ID (In-Place Update) |
| :--- | :--- | :--- | :--- |
| **T1** (`01_T1_foltyn_cop_24_hours.mp4`) | `42.27s` \| `1080x1920` \| mean `-15.5 dB`, peak `-0.8 dB` | Updated in-place + QA grid verified | `1GKikdBTKZUCgnhQJrB3S7zYr8prF6yiX` |
| **BKP_a** (`02_BKP_a_foltyn_alligator_shark.mp4`) | `39.13s` \| `1080x1920` \| mean `-16.8 dB`, peak `-0.7 dB` | Updated in-place + QA grid verified | `1zIytRa1AuuVeAs0-XmXaolsJtiFQGWbd` |
| **T3** (`03_T3_foltyn_every_law_tank.mp4`) | `44.83s` \| `1080x1920` \| mean `-16.3 dB`, peak `-1.0 dB` | Updated in-place + QA grid verified | `12UFMx5TQvKAu8j5YUiCq6Kr_mEmHDT9y` |
| **T4** (`04_T4_foltyn_poor_to_rich_fail.mp4`) | `41.53s` \| `1080x1920` \| mean `-17.4 dB`, peak `-1.0 dB` | Updated in-place + QA grid verified | `1RFPOnarvx2PPzVYONSCYEoOUXcKYFDxt` |
| **T5** (`05_T5_foltyn_basketball_selfie.mp4`) | `36.97s` \| `1080x1920` \| mean `-16.8 dB`, peak `-0.5 dB` | **Untouched (PASS)** | `1ynjFfoqINVkvUnfdCqUUq8y1S4Ggbub3` |
| **T6** (`06_T6_foltyn_giant_egg_trains.mp4`) | `44.23s` \| `1080x1920` \| mean `-17.0 dB`, peak `-2.4 dB` | Updated in-place + QA grid verified | `1TZ-8oXwGR6mfWzmrZEWqmh7e43JtJWMx` |
| **T7** (`07_T7_foltyn_skunk_monster.mp4`) | `33.30s` \| `1080x1920` \| mean `-17.1 dB`, peak `-0.9 dB` | Updated in-place + QA grid verified | `1D6x9DaeWXfzITM2KH_ga_GmZ_QhNEOND` |

All 12 re-rendered QA contact sheets (`foltyn_qa/*` + `fundingpips_qa/*`) and `ffprobe`/`volumedetect` telemetry were inspected directly after the final renders before updating Drive. Ready for final Eren QA!
