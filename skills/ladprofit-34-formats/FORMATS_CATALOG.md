**COMPLETED / TASK_COMPLETED** *(Note: `send_message` to parent caller `7f029d8b-972d-49db-9e00-9187d67a5531` failed with `recipient "7f029d8b-972d-49db-9e00-9187d67a5531" not found`, so the complete structured report is returned directly here.)*

Accessed `https://whop.com/ladprofit-formats/exp_4IA90EoVROwOPJ/app/` (logged in as `jainfopro`; accessible with no login wall or paywall encountered).

---

### Overview: "Pick a format" (`exp_4IA90EoVROwOPJ/app/`)
- **Total Inventory**: **34 AI ad formats** organized into **6 categories** in the left sidebar, plus the `Pick a format` guide ("30+ formats: how to choose").
- **How formats work**:
  - Each format has its own lesson page with a summary, difficulty rating (`Easy` / `Medium` / `Hard`), estimated cost per finished ad on **kie.ai** (Nov 2026 list prices), length, X post views / example video link, and a full workflow PDF (served via signed `assets-2-prod.whop.com/uploads/2026-12-12/.../application.pdf` URLs with 24h expiry, readable/downloadable on each Whop lesson page; there are no static public unauthenticated PDF links).
  - Recommended starters: **The Comic Book Ad** or **The Yapper Ad**.
- **Universal Rules (appear on every format PDF)**:
  1. **Say it's AI**: Tick the platform's AI label on upload; for real-looking presenters, keep the kit's small `"AI-generated"` line on screen.
  2. **Copy structure, never footage**: Take shape, beats, and pacing — never clips, characters, music, or words.
  3. **No real faces**: Invent every person; no real people, lookalikes, or celebrity likenesses.
  4. **No fake doctors, no fake reviews**: No white coats, titles, `"as a doctor"`, or invented customer testimonials (scripted spokesperson OK with brand approval).
  5. **Flag health & money claims**: Any results, cures, weight, earnings, or returns claims get `[FLAG]` until backed by the brand's published claims.
- **Core Stack & Pricing Reference (kie.ai / Google, Nov 2026)**:
  - Real-looking people stills: **GPT Image 2.5** (`1K`, `$0.03/image`)
  - Stylized/cartoon/anime/3D stills: **Nano Banana Pro** (`1K`, `$0.09/image`)
  - Lip-synced talking (recorded voice or start+end frame): **Seedance 2** (`720p`: `$0.205/s`; `480p`: `$0.095/s`) & **Seedance 2 Mini** (`480p`: `$0.019/s`)
  - Lip-synced talking (model's own voice): **Omni** (`720p`: `4s $0.32`, `6s $0.42`, `8s $0.53`, `10s $0.63`)
  - Silent b-roll / motion: **Wan 3.0** (`480p` `$0.04/s`; `720p` `$0.08/s`)
  - Voices: **Gemini Flash TTS with Voice Design** (`~$0.002/line`)
  - Music: **Lyria** (`$0.08/track`)
  - Assembly, HTML/code overlays, captions, `1080p` scaling (`480p` animated/VHS/retro looks scale free), QA: **Claude Code / "the kit"** (`free`, Gemini checks `~$0.02–0.10`).

---

## Category 1: Talking and characters (7 formats)

### 1. The Call-In Show Ad
- **URL**: `https://whop.com/ladprofit-formats/exp_kylnWfaVsvpn9u/app/courses/cors_9C88DXWaPBspv/lessons/lesn_49miqCsh3vvlE/`
- **X Post**: `https://x.com/ladprofit/status/2091904627914789328` (105k views)
- **Specs**: Medium · ≈ `$4.50–6` per ad (`$4.53` clean / `$5.97` with re-rolls) · ~50 s (`49 s`) · 10 video takes · 13-page PDF
- **Beats & Structure**: 12-beat call (`callin-show` recipe & style: `3.6 words/s`, `0.2–0.5 s` pauses, `0` cuts in first `3 s`, split panes `39%+39%`, bottom band `22%`, no music). Caller opens with a relatable number ("night nurse... broke by the 20th"), hosts rule out debt/car/cards, guess the specific cause ("2 AM auto-pays"), reveal `[App]`, gift a year, caller reacts ("Oh my God! Really?"), close loops back to opening.
- **Workflow & Prompts**:
  - 2 host sheets + 3 framings each (mid, close-up, `16:9` wide desk) + 1 backdrop set edit each (light-green LED screen with spelled-out logo) via **GPT Image 2.5** (`$0.42` for 14 images).
  - Free animatic storyboard check.
  - 7 talking takes + 3 silent listening takes on **Omni 720p** (`$3.07` talking + `$0.96` listening). Hosts use Omni's own voice with verbatim voice description (`"Warm Southern drawl from Georgia..."`). Listening prompt enforces `"mouth closed, lips together, not speaking"`; kit loops first `1.2 s`.
  - Caller voice via **Gemini Flash TTS** (`$0.03`) filtered to `300–3,400 Hz` phone sound, played only over listening shots.
  - Band, `"ON THE LINE"` live waveform chip, torn-paper quote card (wipes off at `2.3 s`), product card, and app screens built in HTML/code (`free`). Captions on the seam (~40% height), speaker-colored, `-14 LUFS`, no music.
- **Key Fixes**: Say `"podcast studio"` instead of `"TV studio"` to avoid model refusals; use darker orange captions on green set; keep one host full frame most of the time (split only `2–3 s`); loop first `1.2 s` of silent takes so listeners don't mouth words.

### 2. The Yapper Ad (selfie rant)
- **URL**: `https://whop.com/ladprofit-formats/exp_kylnWfaVsvpn9u/app/courses/cors_ieVqPwsxNXy8d/lessons/lesn_nJzbZzXW5jtIc/`
- **X Post**: `https://x.com/ladprofit/status/2109657733716959537` (29k views)
- **Specs**: Easy · ≈ `$4–6` per ad (`$5.15` clean / `$6.20` real life; Paper variant `≈ $1.32`) · 60–90 s (short variant `30–40 s`) · 17-page PDF
- **Beats & Structure**: `yapper` recipe/style. Long skeleton: `0–4 s` status/disclosure hook, `4–10 s` review sticker killing core fear, `10–27 s` 1–2 products + personality beats every ~10 s, `27–48 s` objection sticker + `"Okay. Business mode."`, `48–72 s` offer + perk stickers, `72–90 s` anchor close + disclosure + terms. Short variant: Hook → Problem → Mechanism → Proof → Close (`80–110` words).
- **Workflow & Prompts**:
  - Match actor to 3 trust positions (Peer, Slightly-ahead peer, Credible authority).
  - Base image: film 5 s of yourself in car/kitchen, screenshot 1 mid-sentence frame, do ONE **GPT Image 2.5** edit (`$0.03`) swapping to invented actor with wired earphones/outliers; write 4 verbatim locks (Character, Setting, Voice, Product).
  - Director sheet: 9–10 takes of `8–10 s` (`25–30` words/10 s) with `/` cut marks and timed beats, chained on previous last frame and re-anchored to actor image every 3 takes, plus 1 silent `4 s` product beat. Run on **Omni 720p** (`$4.77` + `$0.32`).
  - Edit: cut on breath/`/`, level-match takes, strip road rumble, apply phone EQ + `-35 dB` room tone, no music, stickers/captions in lower third.
  - **Paper Look Variant** (`35 s`, 7 clips, `≈ $1.32`): **Nano Banana Pro** painted die-cut sticker character + rough torn-paper graphics (`$0.09/frame`) + **Gemini Flash TTS** + **Seedance 2 Mini 480p** (`$0.019/s`), zero dead air (`"already mid-motion"`).
- **Key Fixes**: Takes (not 26 short lines) prevent energy resets; keep `"no captions or on-screen text"` in prompt; clean Omni audio instead of using a voice changer; first name only for celebrities.

### 3. The Breaking News Ad (VHS news and 1947 newsreel)
- **URL**: `https://whop.com/ladprofit-formats/exp_kylnWfaVsvpn9u/app/courses/cors_XjDxMqFlXjODn/lessons/lesn_pV35DhQS4prun/`
- **X Post**: `https://x.com/ladprofit/status/2089745258796261415` (89k + 11k views)
- **Specs**: Hard · ≈ `$3–5.50` per ad (VHS `≈ $2.80–3.60`; 1947 Newsreel `≈ $4.75–5.40`) · 47–50 s · 23-page PDF
- **Beats & Structure**:
  - **1986 VHS Local News (7 beats, ~50 s)**: `1.5 s` chrome station ident + Lyria brass sting → `8 s` anchor sets everyday-object mystery → `8 s` street reporter asks `"what's in the mug?"` → `8 s` Vox pop 1 (product + use) → `7 s` Vox pop 2 (skeptic converted) → `9 s` Vox pop 3 (timeline + joke) → `6 s` anchor tag → `3.4 s` end card.
  - **1947 Newsreel Variant (47 s, 13 shots)**: Dated true story (`0:00` date/event, `0:23` push through newspaper photo into room, `0:30` mug transition to product at `0:36`, `0:41` payoff). 130-word fast narration (`~200 wpm`).
- **Workflow & Prompts**:
  - **VHS**: 5 people frames (`"frame grab from 1986 American local TV news broadcast videotape"`, Betacam flat high-key light, deep focus) on **GPT Image 2.5** (`$0.03` each) + end-card product on **Nano Banana Pro** (`$0.09`). 6 talking clips on **Wan 3.0 480p audio on** (`$0.04/s`, Omni 720p fallback `$0.53`). **Lyria** news sting (`$0.08`). Kit applies `ffmpeg` 80s mic EQ (`220–8500 Hz`, `+4 dB @ 500 Hz`, pink noise hiss `-38 dB`) + VHS grade (`scale=450:1920`, `chromashift`, `drawgrid` scanlines, line jitter), then draws crisp news graphics/supers/captions/dramatization disclaimer on top.
  - **1947 Newsreel**: Check true event against 3+ sources. 10 **GPT Image 2.5** frames (people + billboards/newspapers) + 4 **Nano Banana Pro** plates (mine/stones/ring/smoke) → 13 silent clips on **Wan 3.0 720p** (`$3.84`) + **Gemini Flash TTS** narrator (`$0.05`) + 2 **Lyria** tracks (`$0.16`). Kit runs `ffmpeg` film finish (`curves`, `gblur` halo, `rgbashift`, `drawgrid`, `noise`, 12 fps dust overlay) over the whole cut including text.
- **Key Fixes**: Prompt `"retro 1980s-style TV commercial"` instead of `"news footage"` to avoid refusals; trim Wan stray words with jump cuts; for 1947 newsreel, specify modest wardrobe (`"thick buttoned wool cardigan, high-neck blouse"`) and cut before Wan's last-frame snap.

### 4. The Debate Ad
- **URL**: `https://whop.com/ladprofit-formats/exp_kylnWfaVsvpn9u/app/courses/cors_MdJv5BaMHutMM/lessons/lesn_CMdyvkvvzJfsd/`
- **X Post**: `https://x.com/ladprofit/status/2110025178768130495` (27k views)
- **Specs**: Medium · ≈ `$5–7` per ad (`$4.80` clean / `$7.20` first run) · 45 s · 9-page PDF
- **Beats & Structure**: 9 beats across 11 clips (`66 s` raw cut tightened to `45 s` via pause removal and `1.085x` speed-up): (1) Speaker states claim + red `"CLAIM #3"` card, (2) Sceptic objection 1, (3) Speaker dry comeback, (4) Sceptic `"What does it actually do?"`, (5) Mechanism over split wide + red LED timer, (6) Sceptic objection 2, (7) Long turn (concede hard point + sourced data + flip to brand), (8) Sceptic `"Okay. That's actually fair."`, (9) Closer + `1.3 s` silent held look + end card.
- **Workflow & Prompts**:
  - Collect 30–50 real objections from comments/forums first.
  - Film yourself at a table from both mirrored angles (5 s each); run single **GPT Image 2.5** edits (`$0.03`) to create Speaker (coach/founder, never doctor), Sceptic, Crowd, and Split Wide (`$0.12`).
  - 10 talking clips on **Omni 720p** (`4–10 s`, `$4.34`, verbatim voice lines e.g. East LA / Atlanta accents, split long turns chaining on last frame) + 1 silent `4 s` crowd reaction on **Wan 3.0 720p** (`$0.32`).
  - Kit cuts pauses `> 0.3 s`, speeds `1.085x`, places `1 s` crowd cutaway over speaker, lower-third captions (spoken word yellow), sourced fine print, no music.
- **Key Fixes**: Voice line first + 1 test take per character; budget `~3 words/s`; re-attach same background person so crowd doesn't change; swap strapless tops in same edit if flagged.

### 5. The AI Presenter Ad
- **URL**: `https://whop.com/ladprofit-formats/exp_kylnWfaVsvpn9u/app/courses/cors_0Blrnmr1Do6Te/lessons/lesn_1CljzbAGX9GbU/`
- **X Post**: `https://x.com/ladprofit/status/2092266689832632616` (10k views)
- **Specs**: Medium · ≈ `$4–10` per ad (`≈ $4.00` Omni route / `≈ $9.90` Seedance 2 recorded-voice route) · 30–45 s (`43 s`) · 8-page PDF
- **Beats & Structure**: Remix a winning talking-head ad's skeleton (Hook + 4 extra opening lines B–E for testing, Problem + `3 s` lifestyle cutaway, Belief-Shift Reframe `"the real problem isn't X, it's Y"`, Mechanism + product in hand + `3 s` product cutaway, Brand Proof, Dead-centre CTA). Deliberate pace at `~2.5 words/s`.
- **Workflow & Prompts**:
  - Gemini breaks down reference into 5 parts (hook, promise, proof, belief shift, 5 opening lines).
  - Generate Frame A presenter on **GPT Image 2.5** (`$0.03`) with 2–3 imperfections and lived-in room (no phone/white coat/lanyard), plus 2 cutaway stills.
  - Talking clips: **Seedance 2 720p** (`$0.205/s`, `$7.59`) lip-synced to **Gemini Flash TTS** (`$0.02`), OR **Omni 720p** (`$2.75`) with verbatim voice block. Cutaways on **Wan 3.0 720p** (`$0.48`). Kit composites real pack cutout if label drifts, adds lower-third captions, `"AI-generated"` line, end card, and renders all 5 hook variants.
- **Key Fixes**: Check script against reference for echoed phrases; keep dialogue words strictly inside quotes; paste full identity/outfit/environment/quality locks in every clip.

### 6. The Street Interview Ad
- **URL**: `https://whop.com/ladprofit-formats/exp_kylnWfaVsvpn9u/app/courses/cors_zY7rM5ApLbJpu/lessons/lesn_BlWmI91TkbHiB/`
- **X Post**: `https://x.com/ladprofit/status/2115821316721017104` (5k views)
- **Specs**: Medium · ≈ `$9–11` per ad (`$9.30` clean / `$10.55` real life) · 50–60 s (`58.4 s`) · 8-page PDF
- **Beats & Structure**: `street-interview` style (`1.4 s` avg shot, `216 wpm`, no pause `> 0.35 s`, product reveal at `57%`). 5 beats (130 words): Hand-lettered `"CHANGE MY MIND"` sign + sugar-spoon quiz (`0–15 s`) → Gym-guy chalk trade-off (`15–24 s`) → Label reveal (`24–36 s`) → 3-way stacked taste test (`36–42 s`) → Plain host CTA (`42–49 s`).
- **Workflow & Prompts**:
  - Film 30 s of a friend at a park table with a sign; make 4 cast sheets (**GPT Image 2.5**, `$0.12`) + 22 first-frame edits (`$0.66`, spelling sign word for word).
  - 21 talking takes on **Omni 720p** (`$8.15`, opening every prompt with `"Static, locked-off shot on a tripod at chest height, no camera movement, no zoom, no push-in"`) + 1 silent bite on **Wan 3.0 720p** (`$0.24`). **Lyria** `110 BPM` music bed (`-8 dB`, `$0.08`).
  - Kit trims `0.18 s` after last word, punches in to crop accidental logos, builds 3-way stacked taste test and code product wrapper, lifts captions above the sign on table shots.
- **Key Fixes**: Give `4 s` lines a `6 s` take so endings aren't clipped; test 1 host take before generating 21; name plain objects (`"plain clear plastic cup with no logo"`); punch-in crops logos cleaner than blur.

### 7. The Podcast Ad
- **URL**: `https://whop.com/ladprofit-formats/exp_kylnWfaVsvpn9u/app/courses/cors_qv5HqhCazP9AC/lessons/lesn_3f8IbC0eMrs3A/`
- **Example Video**: `https://assets-2-prod.whop.com/public/uploads/2026-12-12/c8295005-e070-49b5-9c74-9ddded17128e/video.mp4`
- **Specs**: Medium · ≈ `$12–17` per ad (`$11.60` clean / `$16.80` real life) · 60–65 s (`63.5 s`) · 10-page PDF
- **Beats & Structure**: Research real customer review phrases first. 3 sections: (1) Hook & fight (`0–20 s`) escalating to split-screen talk-over, (2) Explainer (`20–42 s`) with sceptic asking `"how?"` and brand-site claims in upper explainer panels, (3) Turn (`42–58 s`) with sceptic trying it, grudging `"...huh."`, and guarantee.
- **Workflow & Prompts**:
  - 2 host cast sheets + mirrored kitchen/desk photos of your own room edited via **GPT Image 2.5** (`$0.30` total for 2 sheets + 8 frames).
  - ~24 talking takes on **Omni 720p** (`$10.36`, seated throughout, verbatim locked prompt per host) + 3 silent b-roll cutaways on **Wan 3.0 720p** (`$0.96`).
  - Kit extracts silent closing tails from Omni takes to build the 2-beat split-screen argument (`720x640` crops with `8 px` divider), trims fronts to `0.12 s` before speech, speeds cut `1.15x`, adds explainer panels/stickers/lower-third captions, NO music.
- **Key Fixes**: If source frame with your face is refused, shoot empty chair or blur yourself out; start all takes for a host from their close frame so cuts match; cut split audio & video to exact frame count; use plain pack + kit label composite.

---

## Category 2: Explainers (9 formats)

### 8. The Talking Whiteboard Ad
- **URL**: `https://whop.com/ladprofit-formats/exp_UmtQZvcmlHYWdj/app/courses/cors_zlWNij3QmxfJt/lessons/lesn_YAjiZsMGmeV3x/`
- **X Post**: `https://x.com/ladprofit/status/2086840692333285535` (77k views)
- **Specs**: Hard · ≈ `$8–10` per ad (`≈ $9.00` clean) · ≈ 44 s (`43.5 s`) · 12-page PDF
- **Beats & Structure**: `talking-whiteboard` recipe. 3 chained ~15 s clips (`13.5 s` + `15 s` + `15 s`), 1 new headline + schematic icon stacked down left/right per clip, ending on Clip C reaching off-frame to reveal the real product pack.
- **Workflow & Prompts**:
  - Presenter sheet + Image 1 (presenter at blank flat-on board, camera perpendicular to avoid keystoning) via **GPT Image 2.5** (`$0.06`). Keep real product shot (`Image 3`) for Clip C only.
  - Kit draws the 3 exact board end frames in HTML/code (`free`).
  - **Gemini Flash TTS** records 3 lines (`$0.01`).
  - Clips A, B, C on **Seedance 2 720p** (`$8.92`), each chained on previous clip's final frame (`frame_after`) + code-drawn `@last-frame`, using `STYLE LOCK`, `GAZE RULE` (eyes on board during strokes, glance to lens between strokes), and `VOICE-CONTINUITY FIREWALL` (timbre only from `@video`, never words). No music (marker squeak + room tone).
- **Key Fixes**: Remove filled-board reference from B/C so content doesn't leak; specify horizontal battery orientation + fingertip wipe action and `"bicep never touched"` so shading doesn't bleed; give each write `2.5–3 s`.

### 9. The Animated Whiteboard Ad
- **URL**: `https://whop.com/ladprofit-formats/exp_UmtQZvcmlHYWdj/app/courses/cors_IGIF4UbXKSqBf/lessons/lesn_PFnTZr75qRlQs/`
- **X Post**: `https://x.com/ladprofit/status/2087198057477587159` (31k views)
- **Specs**: Medium · ≈ `$1.50` per ad (`≈ $1.40`) · ≈ 44 s (`3 × 15 s`) · 10-page PDF
- **Beats & Structure**: 3D/Pixar-style animated presenter with pointer stick (or **Chalkboard variant** with chalk dust & 1 accent chalk color). Words/icons appear at tip of pointer stick (`~40 words` / 1 new headline per 15 s clip). Reveal clip drops end-frame anchor to avoid contradicting product entrance.
- **Workflow & Prompts**:
  - Character sheet + board style sheet (icons/palette only) via **Nano Banana Pro** (`$0.18`, optional low-target pose reference `$0.09`).
  - Kit draws 3 end-frame boards in code (`free`); **Gemini Flash TTS** records 3 lines with `say_as` phonetic notes (`$0.01`).
  - 3 chained talking clips on **Seedance 2 Mini 480p** (`$0.86`, re-roll `$0.29`), plus optional `5 s` **Wan 3.0 480p** cutaway (`$0.20`) and **Lyria** end-card track (`$0.08`).
- **Key Fixes**: Never attach master style sheet to clip prompts (leaks future items); lock glow permanently to one element type; use explicit relative anchors (`"one text-line below X, same left margin"`) or a pose reference image for low board targets.

### 10. The Science Journal Plates Ad
- **URL**: `https://whop.com/ladprofit-formats/exp_UmtQZvcmlHYWdj/app/courses/cors_BJeddH4LVncrx/lessons/lesn_Oo7daOgqxGTQf/`
- **X Post**: `https://x.com/ladprofit/status/2104643031274295772` (17k views)
- **Specs**: Easy · ≈ `$3.50–7` per ad (`$3.40` clean) · 43 s · 14-page PDF
- **Beats & Structure**: `vo-montage` recipe. 10 antique Victorian 3D diorama plates (`8–12 words` VO, `3–6 s` each): Plates 1–5 mechanism of the problem (e.g., boiler cup, flood canal brain, gauge in red, stalled clockwork at 3:00, cup carousel) → Plate 6 product exhibit → Plates 7–9 brand-site proof → Plate 10 blooming clockwork payoff + end card. Includes 3 "dive-through" joins (Plates 2→3, 5→6, 9→10).
- **Workflow & Prompts**:
  - 10 plates via **Nano Banana Pro 1K** (`$0.99`) using identical Master Style lead & closing tail (no text/numbers except clock faces; real product photo reference on 6 & 10).
  - Dive joins: 6-line Python script crops next plate `2x` around landing point as `plate_end.png`; next plate opens `2x` zoomed and eases out over `0.6 s`.
  - **Wan 3.0 480p silent** (`3–6 s`, `$1.80` + `$0.48` re-rolls), run 3 jobs at a time.
  - **Gemini Flash TTS** energetic Victorian lecturer (`"packed hall, never whispering"`, `$0.02`) + **Lyria** timestamped chamber-to-harpsichord score (`$0.08`). Kit sets `silence <= 0.45 s`, zoom-blur punches (`0.2 s`), plate tags, claim tags, lower-third karaoke captions, and official product cutout on end card.
- **Key Fixes**: Run 3 Wan jobs at a time to prevent timeouts; check `frames_grid` & scrub `0/1/2/3 s` for extra tiny people; speed dive clips `1.3x`; spell odd brand names phonetically in TTS.

### 11. The Factory Ad
- **URL**: `https://whop.com/ladprofit-formats/exp_UmtQZvcmlHYWdj/app/courses/cors_GpXpbigMBUhYq/lessons/lesn_bh8XqlneeDCYX/`
- **X Post**: `https://x.com/ladprofit/status/2107133834366267559` (1.5k views)
- **Specs**: Easy · ≈ `$4.60` per ad · ≈ 42 s · 9-page PDF
- **Beats & Structure**: 1920s Weimar popular-science cutaway poster ("Man as Industrial Palace") with 12 shots and `72 words` of VO passing the "mute test". Shots 1–7 problem (clock at 9 → bean furnace → gauge red → 3:00 crash → lights out → more coffee) → Shots 8–12 solution (product at `57%`, 2 brand-site claims, steady green gauge, mirrored clock-at-3 lit factory). Supports 3 hook variants on 1 body.
- **Workflow & Prompts**:
  - 12 stills via **Nano Banana Pro 1K** (`$1.08` + `$0.36` redos) with locked style lead/tail + verbatim workers and 3-band left-to-right gauge (green/amber/red) with exact needle direction per shot.
  - 12 silent `5 s` clips + 2 extra hooks on **Wan 3.0 480p** (`$2.80` + `$0.20` redo), including 3 `2x` crop dive transitions.
  - **Gemini Flash TTS** 1920s Mid-Atlantic tour narrator (`$0.02`) + **Lyria** ragtime-to-clarinet score (`$0.08`).
- **Key Fixes**: State exact needle position per shot; if video swings gauge needle wrong way, kit freezes dial from first frame over locked shot; say `"real human man"` so `"factory"` doesn't turn his head into a robot mask.

### 12. The Documentary Ad
- **URL**: `https://whop.com/ladprofit-formats/exp_UmtQZvcmlHYWdj/app/courses/cors_jPBjP5ZzqojiZ/lessons/lesn_rjOQtvewimpO4/`
- **Example Video**: `https://assets-2-prod.whop.com/public/uploads/2026-12-12/c517e2ac-7823-4658-abc1-b799ec1d223d/video.mp4`
- **Specs**: Easy · ≈ `$4.55` per ad · 55–60 s · 9-page PDF
- **Beats & Structure**: `vo-montage` recipe. 8 beats (~150 words) across 3 eras: `0–12 s` hidden history fact (verified source, B&W 1950s archive, `0.6–0.9 s` cuts) → `12–18 s` 70-year bridge (graphite pencil sketch) → `18–44 s` present-day problem + failed fixes + slow-mo macro why (`1–2.5 s` cuts) → `44–58 s` product reveal at `~75%` + 2 site claims + honest close (`"won't make you superhuman"`) + end card. Includes 5 hook variants.
- **Workflow & Prompts**:
  - 31 stills (`18` archive/sketch on **Nano Banana Pro** `$1.62` + `13` present-day + 1 sheet on **GPT Image 2.5** `$0.42` + redos `$0.80`) with `8%` code push-ins.
  - Only 4 real video clips on **Wan 3.0 720p silent** (`20 s`, `$1.60`: shaky sip, macro splash, reveal, calm payoff).
  - **Gemini Flash TTS** authoritative documentary narrator (`$0.02`) + **Lyria** score (`$0.08`) + camera click/page turn/whoosh era-jump SFX + lower-third karaoke captions.
- **Key Fixes**: Never write `"no logos except on the product"` in before-scenes (causes product to leak early); use two separate style tails so `"before"` bans all bags/pouches/brands completely; review all 31 stills on `out/frames_grid.html` first.

### 13. The Stickman Ad
- **URL**: `https://whop.com/ladprofit-formats/exp_UmtQZvcmlHYWdj/app/courses/cors_55N66nkFN8hVy/lessons/lesn_mAqv9ocSBrFiP/`
- **Specs**: Easy · ≈ `$2` per ad (`$2.35` with 4 redos) · ≈ 55 s · 9-page PDF
- **Beats & Structure**: `vo-montage` recipe (`flat 2D`). Black marker on pure edge-to-edge white + 1 accent color + 1 visual metaphor with 1 changing prop (e.g., `CLOSED` → `OPEN LATE` sign around neck). 8 beats: Hook gag → Who's waiting (with still object cutaways) → Named Enemy → Failed fix → Real product photo dropped in by kit at Beat 5 → Prop flip → Payoff → Risk reversal. 5 hook formulas included.
- **Workflow & Prompts**:
  - 12 stills (8 beats + 3–4 object cutaways) on **Nano Banana Pro 1K** (`$1.08` + `$0.36` redos) with sign blank and pure white edge-to-edge (no paper/desk).
  - Only 4 moving beats (`4–6 s` each) on **Wan 3.0 480p silent** (`$0.80`; prop flip uses code-drawn start+end frames). Remainder are free stills with slow code push-ins.
  - **Gemini Flash TTS** dry first-person stick-figure narrator (`$0.02`) + **Lyria** wry score (`$0.08`) + code-drawn sign/enemy lettering and real pack placement.
- **Key Fixes**: Ban every word in image prompts (`"no words, no letters, no labels"`); lock prop location word-for-word on Frame 1; leave product out of before-frames entirely; butt cutaways tight (`0 s` gap) so main shot doesn't flash.

### 14. The Breakdown Reel
- **URL**: `https://whop.com/ladprofit-formats/exp_UmtQZvcmlHYWdj/app/courses/cors_IxlbUQxyMrnx5/lessons/lesn_Wmb2oX5Nf2ceq/`
- **Specs**: Medium · ≈ `$4–4.50` per ad (`$4.10` clean / `$4.50` with 1 re-take) · 46 s · 9-page PDF
- **Beats & Structure**: `presenter-board` style (`#F9F9F9` grid paper, `#262626` ink, `#EC5E25` orange, top `5/5` tracker below top `17.5%` safe zone, live `0.29`-width circle crop). 9 beats (`2.74–2.95 words/s`, board animates every `~1 s`): Contrast Hook → Proof number → 5 numbered product points → Honest limit (`"won't beat a dumb phone habit"`) → Comment keyword CTA. Switches across 5 hard-cut layouts (50/50, Punch, Live Circle, Board 2/3, CTA).
- **Workflow & Prompts**:
  - 1 invented founder start image + 1 wardrobe edit via **GPT Image 2.5** (`$0.06`).
  - 9 talking takes (`1 × 4 s`, `6 × 6 s`, `2 × 8 s`) on **Omni 720p** (`$3.90`).
  - Entire animated whiteboard is 1 HTML page synced to edit word timings (`free`). **Lyria** `-12 to -15 dB` bed (`$0.08`) + Gemini checks (`$0.05`). Captions sit on the seam just above her pane.
- **Key Fixes**: Zoom out live circle to show head & shoulders; give presenter pane `42%` height so cap/shoulders fit; draw thick red X for `"no"` instead of thin strike line; edit start image rather than regenerating.

### 15. The Rank Reel (tier-list ad)
- **URL**: `https://whop.com/ladprofit-formats/exp_UmtQZvcmlHYWdj/app/courses/cors_WnBFGKqOxQJjO/lessons/lesn_hzWXZOvfRMFAg/`
- **Example Video**: `https://assets-2-prod.whop.com/public/uploads/2026-12-12/e35c3476-ef2e-4915-a5fa-936450e5fc9e/video.mp4`
- **Specs**: Medium · ≈ `$3–4.50` per ad (`$3.15` clean / `$4.40` as built) · 37 s · 10-page PDF
- **Beats & Structure**: `tier-list-ranking` style (`~4.22 words/s`, 6-row S–F panel owning bottom half, title box over top rows for first `5 s`, alternating `1.0x`/`1.12x` crop on cuts, captions at `40%` height above panel). 7 items: opens on F-tier hook → ranks everyday habits → product gets honest **A-tier** at `~0:23` → free habit gets **S-tier** at end (`0:36–0:37`).
- **Workflow & Prompts**:
  - 1 presenter still in warm podcast set via **GPT Image 2.5** (`$0.06` incl. 1 redo).
  - 7 × `6 s` takes on **Omni 720p** (`$2.94`); every prompt begins with a `1.6 s` silent listening beat (`mouth closed`) before answering `"A-tier..."`.
  - Off-camera interviewer statements (`#FFD23F` yellow captions) via **Gemini Flash TTS** (`$0.04`).
  - HTML/code tier list pops pill on item noun (`3 frames`) and drops into row on letter (`4 frames`, soft pop SFX) + **Lyria** lo-fi bed (`-15 to -20 dB`, `$0.08`).
- **Key Fixes**: Write `"A-tier"` and `"letter A like 'ay' in 'day'"` so Omni doesn't say `"uh tier"`; write interviewer lines as flat statements (not quiz questions); always include the `1.6 s` listening gap so Omni doesn't invent its own question.

### 16. The $0 Code-Only App Ad
- **URL**: `https://whop.com/ladprofit-formats/exp_UmtQZvcmlHYWdj/app/courses/cors_335UldKbdKUcj/lessons/lesn_ts9MWaXvIUVM1/`
- **Specs**: Easy · `$0` per ad (`≈ $0.10` only if adding optional Lyria + Gemini check) · 35–40 s (`39 s`) · 8-page PDF
- **Beats & Structure**: 100% deterministic HTML/CSS phone simulation (`window.seek(t)`, `30 fps`, `1080x1920`, `?bare=1` / `?phone=1` modes). One thread/conversation: `0–2 s` hook notification/draft/badge → `2–12 s` pain visible mute (3 typed & deleted replies) → `12–14 s` screenshot & switch → `14–22 s` your app UI → `22–30 s` paste/send/reply → `30–35 s` payoff notification → `35–39 s` end card.
- **Workflow & Prompts**:
  - 4 Claude Code prompts: (1) Setup (`Node 20+`, `Python 3.10+`, `puppeteer-core`, `ffmpeg`, `numpy`, `scipy`), (2) Research App Store page + 3 story options + 5 hooks (`script.md`), (3) Build `scene.html` (safe area top 17%, bottom 19%, sides 9%, ~50 px chat text, generic competitor look, real App Store screenshots/icon, 15-still contact sheet check), (4) Python-synthesized SFX/muffled-to-clean beat + `ffmpeg` `-14 LUFS` render + 1 fps QA sheet.
- **Key Fixes**: Preload all emojis/late words in hidden block so web emoji font doesn't render blank boxes; use `visibility: inherit` (never `visible`) on chat bubbles; anchor input box to bottom to grow upward; keep to 1 conversation.

---

## Category 3: Story (7 formats)

### 17. The Comic Book Ad
- **URL**: `https://whop.com/ladprofit-formats/exp_ENks7czp0GLsLO/app/courses/cors_Jn9h22UTgfvb1/lessons/lesn_SO5JKMPXyN0qi/`
- **X Post**: `https://x.com/ladprofit/status/2103551010522399116` (23k views)
- **Specs**: Easy · ≈ `$1–2` per 30 s core ad (`$1.55` core / `$3.15` full cast / `$3.20` series / `$6.80` fast-cut) · 30 s core / 60 s cast / 2–3 min series · 20-page PDF
- **Beats & Structure**: Zero video AI (`comic` recipe). Core `30 s`: 10 drawn panels (`2.5–3 s`) + comic-cover end card: Villain (problem monster) attacks → old fix fails → rock bottom → product discovery → mechanism → power-up → villain panics/explodes (`KRA-BOOM!`) → calm after → cover CTA. Includes 3 variants: **Full Cast** (`60 s`, 21 panels, 5 voices), **Series Episode** (`2–3 min`, 25 panels, cliffhanger), **Fast-Cut** (`2:23`, 67 panels, `1.5–2.5 s/cut`, `0.12 s` whip/zoom/flash).
- **Workflow & Prompts**:
  - Character sheets (`3` turnarounds + `4` expressions) + individual blank-bubble panels via **Nano Banana Pro 1K** (`$0.09` each). Crop 1 single character view per panel reference.
  - **Gemini Flash TTS** per role (`$0.02`, pitch-up kids via `ffmpeg`).
  - Kit renders 1080p at 30 fps (`free`): `1.9x→1.0x` opening pull-back, `1.05x–1.2x` zooms, mouth-grid bubble tails, word-by-word bubble fill, slanted gradient SFX words (`KRAK!`, `SHING!`) + Python SFX + 2 **Lyria** tracks (`$0.16`).
- **Key Fixes**: Never attach full turnaround sheet to panels; ask for blank bubbles/clocks and ban brand name on non-product panels; check full-size panels for stray text (`"DECAF"` on cup); draw on-art labels inside camera move so they don't drift.

### 18. The Genre Parody Mini-Movie
- **URL**: `https://whop.com/ladprofit-formats/exp_ENks7czp0GLsLO/app/courses/cors_7uwV9ZPK4qbsw/lessons/lesn_gDYbYbjVVu93N/`
- **X Post**: `https://x.com/ladprofit/status/2103873970886029533` (17k views)
- **Specs**: Hard · ≈ `$9` budget (`$2.30` clean / `$8.35` ceiling) · 55–60 s (`58 s`) · 13-page PDF
- **Beats & Structure**: 6 scenes, 7 beats (`1. Genre hook 5–8 s` → `2. Flip: monsters are tired customers 6–10 s` → `3. Outsider can't tell difference 8–12 s` → `4. Exception with product 8–10 s` → `5. Mechanism 3 claims 6–8 s` → `6. Payoff + genre end card 8–12 s`). Includes **8 genre concepts** (Last Haunting, Dragon's Challenge, Werewolf Support Group, Summoned, Time Traveler, Grim Reaper, Zombie Office, Fairy Godmother Quits) + 6 genre swaps.
- **Workflow & Prompts**:
  - 4 character sheets + 2 crowd lineups + 6 first frames via **Nano Banana Pro 1K** (`$0.09` each).
  - Pre-record all dialogue via **Gemini Flash TTS** (`$0.04`), assemble timed dialogue track per scene (`3–4 s` per spoken line).
  - Test Scene 2 first on **Seedance 2 Mini 480p** (`$0.019/s`; switch to **Seedance 2 480p** `$0.095/s` after 2 fails on crowded scenes). Silent pour b-roll on **Wan 3.0 480p** (`$0.20`). **Lyria** score (`$0.08`) + kit overlays (`3:07 PM` clock, news bar, lower-third captions).
- **Key Fixes**: Include `"background characters blink and shift"` so extras don't freeze; don't extend clips with character+audio refs (make new scene instead); hold product back until Beat 4.

### 19. The Silent Drama Ad (cue cards)
- **URL**: `https://whop.com/ladprofit-formats/exp_ENks7czp0GLsLO/app/courses/cors_JVmru4wZqO4cu/lessons/lesn_hmYchBSXtei10/`
- **X Post**: `https://x.com/ladprofit/status/2106044102345396436` (5.1k views)
- **Specs**: Medium · ≈ `$10–12` per ad (`$10.30` base / `$12.40` with Seedance fallbacks) · 57 s (24 clips) · 15-page PDF
- **Beats & Structure**: Completely silent (`no dialogue, no lip-sync, no captions`), built for sensitive categories (ED, HRT, hair loss). 4 acts: `0–11 s` misdirection clue shots (`"She thought he was cheating."`, `1:14 AM` phone, unmarked box, crying in bath) → `11–15 s` doorway knock → `15–47 s` 11 cue cards (`3–8 words` each) intercut with her silent emotional reactions flipping every clue → `47–52 s` her answer → `52–57 s` end card. Includes 6 drama story engines & Voice Bank guide.
- **Workflow & Prompts**:
  - 2 cast sheets + 16 frames (including 1 blank-card doorway master frame) via **GPT Image 2.5 1K** (`$0.54`).
  - 24 silent `5 s` clips trimmed to `1.3–3 s` on **Wan 3.0 720p** (`$9.60`, fallback **Seedance 2 720p** `$2.05` for tears/laugh close-ups).
  - Kit draws hand-lettered marker text pinned to the blank card corners (`free`) + **Lyria** solo piano (`$0.08`) + lock click/knocks (no paper-flip SFX).
- **Key Fixes**: Never use stills for cards (subtle swallow/glance makes them alive); keep hands off card face; use named character/`"I"` (never `"you"`); resolve misdirection inside `12 s`; keep `"Dramatization"` on screen.

### 20. The Anime Trailer Ad
- **URL**: `https://whop.com/ladprofit-formats/exp_ENks7czp0GLsLO/app/courses/cors_bHr5bpGBC0t6i/lessons/lesn_mj0fNPWFbXUwA/`
- **X Post**: `https://x.com/ladprofit/status/2105676270055088128` (2.6k views)
- **Specs**: Medium · ≈ `$3–4` per ad (`$2.70` trailer / `$4.90` montage variant) · 50–60 s (Montage: `49 s`) · 15-page PDF
- **Beats & Structure**: 13-beat hero trailer (Hook → World → Force → Past → Lie → Reveal → Lacing → Threshold → Drop → Ripple → Momentum → Victory → Brand card) OR **14-shot Montage Variant** (no hero's journey, rhythmic list, `< 100` words). Cold slate blue-grey palette (`#161B22`, `#30363D`, `#8A94A3`) + 1 glowing accent (`#CEFF00`).
- **Workflow & Prompts**:
  - 1 character sheet (Outfit A before + Outfit B after) + 16 stills via **Nano Banana Pro 1K** (`$1.62`).
  - Animate only 3–4 hero moments on **Wan 3.0 480p silent** (`5 s`, `$0.80`); other 12 shots use code camera moves (`1.0→1.15x` push-in, `1.3→1.0x` pull-out, spinning plunge).
  - **Gemini Flash TTS** deep philosophical trailer narrator (`$0.03`) + **Lyria** score (`$0.16`). Kit runs `-40%` blue desaturated grade protecting accent hue, 260 diagonal rain streaks, impact flash/shake, `140 px` 2-word captions, end card.
- **Key Fixes**: Avoid camera orbits on Wan (invents billboards with fake brand names); accent leaks onto background signs are fixed by kit's color-isolation grade for free; keep stills just before peak action.

### 21. The True-Crime File Ad
- **URL**: `https://whop.com/ladprofit-formats/exp_ENks7czp0GLsLO/app/courses/cors_mb45BF0rfQxQK/lessons/lesn_vxKITVLC5Shxg/`
- **Example Video**: `https://assets-2-prod.whop.com/public/uploads/2026-12-12/ab5997e8-4009-487a-944d-be3cc04042bc/video.mp4`
- **Specs**: Medium · ≈ `$2.80–3.30` per ad (`$2.77` clean / `$3.28` with 1 remake) · ~42 s (`15` archive + `6` generated shots) · 11-page PDF
- **Beats & Structure**: `vo-montage` recipe. 9 sections (`147 words`, `~3.5 words/s`, `1.2 s` cuts for first `22 s`): Opens on checked, harmless historical case (`"Case file: September, 1958"`, 3 sources) inside a virtual case folder with A–S exhibit tags → bridge (`"That's when money got quiet"`) → folder drops away to full-frame color (`0:22`) naming everyday subscriptions as `"the suspects"` → `[Brand]` pitch at `0:30` → honest close (`"yes, it'll show up on the list"`) + `CASE CLOSED`.
- **Workflow & Prompts**:
  - Claude searches Internet Archive & Wikimedia public-domain films via `tools/archive_broll.py` (`15` clips from `7` films, `free`, no close-up faces or logos, `4:3` kept inside folder window).
  - 6 missing gap shots: 3 period stills (**Nano Banana Pro** `$0.27`) + 3 modern stills (**GPT Image 2.5** `$0.09`) → animated on **Wan 3.0 720p silent** (`26 s`, `$2.08`).
  - **Gemini Flash TTS** dry clipped narrator (`$0.02`) + 2 **Lyria** `120 bpm` tracks (`$0.24` incl. 1 redo) with `12 s` silence starting at `"quiet"`. Kit builds HTML folder, map pin, rolling counters, stamps, suspects list, app screens synced to `cut_on` word timestamps, `"Dramatization. Archive film is illustrative."` from frame 1.
- **Key Fixes**: Check public-domain library before generating; keep cards/screens blank in prompts; add dark gradient behind white captions on pale app screens; no people in bedroom shot.

### 22. The Skeleton Day-by-Day Ad
- **URL**: `https://whop.com/ladprofit-formats/exp_ENks7czp0GLsLO/app/courses/cors_zhQzbunohoqUA/lessons/lesn_GtAehqJK9QdF4/`
- **Example Video**: `https://assets-2-prod.whop.com/public/uploads/2026-12-12/b23bcc4a-ca38-4589-9e2b-4c836a282665/video.mp4`
- **Specs**: Medium · ≈ `$9–10` per ad (`$7.80` clean / `$9.80` as built) · 58 s (25 shots) · 12-page PDF
- **Beats & Structure**: 9 beats over a Day 1 / Day 7 / Day 14 / Day 30 timeline (`Hook` → `Day 1 sensory reward` → `Day 7 small test: jeans button` → `Mechanism` → `Honest doubt` → `Day 14 witness: sister` → `Day 30 payoff` → `Offer/Guarantee tied to button` → `End card`). "Peacocking" character design: friendly opaque-ivory skeletons with huge hair silhouettes, real human eyes/brows, and new outfits per location.
- **Workflow & Prompts**:
  - 2 character sheets (`$0.27`) + 25 first frames (`$2.25` + `$0.72` redos) via **Nano Banana Pro 1K** (opaque ivory bones, no x-ray/blood, blank coral stick product).
  - 25 silent `5 s` clips on **Wan 3.0 480p** (`$5.00` + `$1.20` redos; Omni `4 s` silent fallback `$0.32`). Small button undo/redo uses distinct start+end hand poses.
  - **Gemini Flash TTS** single narrator (`$0.10`) + 2 **Lyria** tracks (`$0.16`, cutting out on `"Are those jeans?"`) + code crackle SFX + lower-third karaoke captions + day titles.
- **Key Fixes**: Draw bloating as a literal balloon under shirt (skin/big belly read as pregnant); avoid bare waist skin; ensure distinct hand grip poses for start/end frame clips (or avoid small-object finger interactions where possible).

### 23. The Drama Ad
- **URL**: `https://whop.com/ladprofit-formats/exp_ENks7czp0GLsLO/app/courses/cors_grfl6sCw1ZR34/lessons/lesn_r9QddjQGp5cYS/`
- **Specs**: Hard · ≈ `$19–37` photoreal (`90 s` test `$19`, `3 min` `$37`, `4 min` `$49`) OR ≈ `$5–9` Pixar-style 3D (`90 s` `$5`, `3 min` `$9`) · 90 s – 4 min · 20-page PDF
- **Beats & Structure**: 12-beat TV drama engine (`2.3–2.6 words/s`, `~2.37 s` avg shot, `~25 cuts/min`, no talking shot `> 6 s`, soft product integration at `~44%`): (1) Cold-open peak conflict (`<1 s` first line), (2) Wound, (3) Conflict, (4) Stakes/clock, (5) Search, (6) Discovery (read on screen), (7) Product bridge, (8) Skeptic objection, (9) First try, (10) Proof ladder with `"Week 2"` time jumps, (11) Climax + `1 s` fake-out, (12) In-story character CTA (or Episode 1 cliffhanger into landing page).
- **Workflow & Prompts**:
  - Photoreal: Hero photos + adult character sheets (hero photo only for minors) + costume sheets + empty home set + blank-label product stand-in via **GPT Image 2.5 1K** (`$0.03/img`), plus Continuity Bible.
  - **Gemini Flash TTS** per character (`$0.12`, hybrid narrator + acted dialogue, never Omni to prevent multi-minute voice drift).
  - `HEAD + SHOTS + TAIL` multi-cut prompts (`<= 15 s`, `4–6` hard cuts/clip): talking/reaction scenes on **Seedance 2 720p** (`$0.205/s`, or **Seedance 2 Mini 480p** `$0.019/s` for 3D route) + montage/hands/wordless scenes on **Wan 3.0 720p** (`$0.08/s`). Never use Seedance 2 Fast. **Lyria** 2 tracks (`$0.16`).
- **Key Fixes**: Test `90 s` cut (`~$19`) and judge Clip 1 (`$3`) before building 3-min master; list who is NOT in scene; repeat costume every clip; mute clip audio under recorded voice; `"says ONCE"` on key lines; `"mouth closed"` on non-speakers; build `"before"` first then edit `"after"`.

---

## Category 4: Song (3 formats)

### 24. The Rubber-Hose Song Ad
- **URL**: `https://whop.com/ladprofit-formats/exp_M0tFILUNoBoTOh/app/courses/cors_9SJfD38T1BT8I/lessons/lesn_GeZn4DuBrj8zV/`
- **X Post**: `https://x.com/ladprofit/status/2112210314465013964` (9.2k views)
- **Specs**: Medium · ≈ `$7.70` per ad · 83 s (`77 s` song + `6 s` end card, 29 shots) · 11-page PDF
- **Beats & Structure**: 1930s B&W Fleischer-style cartoon aimed at 60+ buyers. 27-line hot-jazz swing jingle (`~128 BPM`, `~2.8 sung words/s`, `3–8 words/line`, choir call-and-response `"NOPE!"` & brand name): Porch creak hook → NOPE list → Inside-body factory → Cute rust gremlins → Cost → Product spotlight → Fix → Honest limit (`"ain't magic"`) → Happy after → Porch creak callback + `6 s` announcer end card.
- **Workflow & Prompts**:
  - Song FIRST on **Lyria** (`$0.16` for 2 takes); strip `"cartoon ad"` from music prompt so it isn't refused, spell brand by syllable, check vocal word-by-word in kit.
  - 5 character sheets + 29 first frames + bottle (`+8` redos) via **Nano Banana Pro 1K** (`$3.87`, cropped single-pose refs).
  - Lip-sync ONLY the 5 direct-to-camera solo lines on **Seedance 2 Mini 480p** (`$0.38`); other 24 shots on **Wan 3.0 480p silent** (`$3.00` + `$0.12` redo) with 4-part bounce motion. Kit renders at `24 fps` (avoids ghosting), adds `NOPE` stamps synced to sung `"NOPE"`, lower-third captions, and **Gemini** announcer end card.
- **Key Fixes**: Don't write `"squeaking"` in image prompts (draws `"SQUEAK!"`); say `"cartoon hinge machine, never a real bone"`; mute grandma's mouth when male choir sings; specify `"exactly one armchair"`.

### 25. The Singing Ad
- **URL**: `https://whop.com/ladprofit-formats/exp_M0tFILUNoBoTOh/app/courses/cors_4sGPw6bTsTPWB/lessons/lesn_usEvaxWK5Ryg8/`
- **X Post**: `https://x.com/ladprofit/status/2116242886979461160` (4.1k views)
- **Specs**: Medium · ≈ `$8` per ad (`$8.10`) · 53 s (22 lines) · 9-page PDF
- **Beats & Structure**: 90 BPM lo-fi hip-hop rhyming rant sung at a desk while silent b-roll plays in tilted boxes on the empty wall behind her: Hook (`0:00`) → Category `"rules"` list (`0:03–0:16`) → Hard beat-drop break (`0:16`: `PAUSE` + `WAIT` card, `"Wait. Quit coffee?"`) → Mess (`0:19–0:30`) → Slower turn (`0:30–0:35`) → Product + 1 number (`0:35–0:45`) → Punchline + offer (`0:45–0:50`) → End card.
- **Workflow & Prompts**:
  - Lyrics → **Lyria** (`$0.16` for 2 takes), kit splits clean vocal and checks words (`$0.06`).
  - Invented actor photo + real desk phone-photo edit (hands free, mug in reach, no pen) + 11 b-roll stills (cool light problem, warm gold product) via **GPT Image 2.5 1K** (`$0.39`).
  - 6 singing takes on **Wan 3.0 Talking Takes 720p** (`53 s`, `$4.24` + `$0.64` re-rolls; **not** Seedance 2, because Seedance re-sings in its own rhythm!) — slow lines up to `15 s`, fast lines `3–5 s`. 11 silent b-roll clips on **Wan 3.0 720p** (`$2.64`).
  - Kit places tilted b-roll boxes on empty wall, karaoke captions, stickers (`5:00 AM`, `3L`, `#3`), `WAIT` card, real pack cutout, fine print.
- **Key Fixes**: Shift constant lip lag (`1.1 s`) for free by starting clip later; keep b-roll boxes off her face/body; remake all frames if desk still changes.

### 26. The Pixar Song Ad
- **URL**: `https://whop.com/ladprofit-formats/exp_M0tFILUNoBoTOh/app/courses/cors_WVpFOq6LW2v5p/lessons/lesn_aSanICTIiZl2W/`
- **Example Video**: `https://assets-2-prod.whop.com/public/uploads/2026-12-12/0f825182-fa15-43a2-a220-4feed89c4baf/video.mp4`
- **Specs**: Hard · ≈ `$10–24` per ad (`60 s ≈ $10`, `90 s ≈ $14.50`, `2:30 ≈ $24`) · 60 s – 2:30 (40–100 shots, avg `1.4–1.7 s/shot`, first cut `0.8 s`) · 16-page PDF
- **Beats & Structure**: 12-stage sung 3D story movie: Hook (`0–4%`) → Worse (`4–15%`) → Failed fixes (`15–30%`) → Low point (`30–38%`) → Friend (`38–43%`) → Product at `~44%` → Doubt + day-by-day climb (`49–76%`) → Win in same place/people (`76–87%`) → Honest close + callback (`87–94%`) → End card. (`2.2 w/s` ballad, `2.8 w/s` upbeat).
- **Workflow & Prompts**:
  - Song FIRST on **Lyria** (`$0.24`, tag every 4 lines, numbered lines, mute stray slips on vocal stem instead of re-rolling), measured with kit's large word timer.
  - 4 character sheets (`never name a studio`, describe look) + 60 stills (`+8` redos) via **Nano Banana Pro 1K** (`$6.48`), keeping identical key light wording per location and curved line-of-action poses.
  - Only `6–10` sung-to-camera shots on **Seedance 2 Mini 480p** (`$0.61`, `line + 0.6 s`, min `4 s`, empty background); `52` silent `3 s` b-roll clips trimmed to `~1.4 s` on **Wan 3.0 480p** (`$6.24`). Kit cuts on beat 1 / word boundaries at `24 fps`, adds karaoke captions + real pack end card.
- **Key Fixes**: Never name Pixar/studios in prompts; fix 2D drift in the still first; offset steady lip lag for free; cut music-only breaks on whole beats; hide captions on end card.

---

## Category 5: Looks and styles (5 formats)

### 27. Any Style in Seconds
- **URL**: `https://whop.com/ladprofit-formats/exp_cyCgIx8PIm8jL3/app/courses/cors_ETm3IaDCEnqiv/lessons/lesn_uUjLI5BH9wQVh/`
- **X Post**: `https://x.com/ladprofit/status/2070198830495351230` (23k views)
- **Specs**: Easy · ≈ `$0.30–1.10` per restyle (`$1.00` for 30 s animated; `$2.85+` on Seedance 2; `$0.28` per 10 s clip) · Same as source (owned/client ad only) · 7-page PDF
- **Beats & Structure**: Re-skins an already-finished ad (action, beats, board, dialogue, voice unchanged) into multiple visual styles in one afternoon to A/B test looks.
- **Workflow & Prompts**:
  - Extract frame 1 of each finished clip (`free`), restyle with **Nano Banana Pro 1K** (`$0.09/still`) using concrete visible rules (`thick black outlines, flat colour fills...`, never just style names) while preserving exact expression/composition.
  - Run video-to-video with `@image 1` (styled still) + `@video 1` (source clip) + verbatim `THE LOCKED RULE`, repeating visual rules in 3 places (reference line, constraints, closing style line): **Seedance 2 Mini 480p** (`$0.019/s`; fallback **Seedance 2 480p** `$0.095/s` or **720p** `$0.205/s` for photoreal-to-photoreal). Reuse original edit/captions/music/end card (`free`).
- **Key Fixes**: Sharpen visible rules instead of adding more rules; mask screen/board text and re-apply real HTML text in edit.

### 28. The Flat Cartoon Ad
- **URL**: `https://whop.com/ladprofit-formats/exp_cyCgIx8PIm8jL3/app/courses/cors_4GMZbNWXfsGDF/lessons/lesn_uFKlWBjNQaGpt/`
- **X Post**: `https://x.com/ladprofit/status/2087565190900686916` (4.9k views)
- **Specs**: Easy · ≈ `$2–3` per ad (`$1.85` recorded-voice route / `$3.15` model-voice route) · 30 s (6 clips: `4+6+4+6+4+6 s`) · 15-page PDF
- **Beats & Structure**: `6` beats (`Hook` → `Problem` → `Agitation metaphor` → `Solution` → `Proof` → `CTA` on torn-paper pedestal + golden radial glow), mapped strictly to `4/6/8/10 s` clip durations.
- **Workflow & Prompts**:
  - Write hex-coded Character Locks (for lead & supporting cast), World Lock (`2.5D` soft-blurred background, restricted palette), and Product Integrity Block. Build Frame Plan (`Anchor` vs `Lock → Anchor`) and Clip Map.
  - 6 start frames (`+2` redos) in plan order via **Nano Banana Pro 1K** (`$0.72`) with byte-for-byte identical Style Tail (`flat 2D vector, ~4px warm-brown outline, oversized eyebrows, no gradients`).
  - Talking clips: **Seedance 2 Mini 480p** (`$0.38`) + **Gemini Flash TTS** (`$0.01`) OR **Omni 720p** (`$1.48`). Silent metaphor & hero clips: **Wan 3.0 480p sound off** (`$0.40`). Note: single-start-frame animation (no end-frame conditioning); achieve continuity via `CONTINUITY SENTENCE` + writing next still from previous clip's described end state.
  - Kit adds motivated transitions (stutter-zoom, whip-blur), VO timing, lower-third captions, and word-timed tagline pop-in.
- **Key Fixes**: Keep dialogue strictly inside quotes (no echoed words); never send VO lines to video model; keep `"ON AIR"` / signs blank and add text in edit; fallback real pack cutout if label drifts after 2 tries.

### 29. The Crayon Style Ad
- **URL**: `https://whop.com/ladprofit-formats/exp_cyCgIx8PIm8jL3/app/courses/cors_MnXq3By6V5ekc/lessons/lesn_1meCYcpcVcN5p/`
- **Specs**: Easy · ≈ `$3` per ad (`$3.20`) · 45 s (10 clips) · `< 15 min` edit · 12-page PDF
- **Beats & Structure**: Before animating, Claude measures reference ad motion at 4 fps (`3x3` energy grid + optical flow) — revealing front-loaded motion (Clips 1–5 active, Clips 6–10 near-frozen held cards). 10 beats (`Hook 2 s`, `Struggle 6 s`, `Despair 4 s`, `Discovery 4 s`, `Macro 5 s`, `Week 1 5 s`, `Week 2 6 s`, `Week 3 3 s`, `Before/After 4 s`, `Outro 6 s`).
- **Workflow & Prompts**:
  - 9 stills (**Nano Banana Pro 1K**, `$0.81`; Clips 6 & 7 reuse 1 still), with labels (`WEEK 1`, letters) baked into still.
  - 10 silent clips on **Wan 3.0 480p sound off** (`$1.80` + `$0.48` re-rolls) with verbatim `STYLE LOCK` (`crayon & colored-pencil on textured off-white paper, waxy uneven fill, paper tooth`).
  - **Gemini Flash TTS** (`$0.02`) + **Lyria** (`$0.08`). Kit adds optical-flow-matched page-flip transitions (`curl right`, `blind drop`, `sweep left`) + paper rustle SFX.
- **Key Fixes**: Ban words implying gradual rendering (`"smooths"`, `"settles"`, `"shimmers"`, `"pulses"`, `"bounces in"`); describe transformations in crayon terms (`"red cross-hatch marks wiped away revealing cream paper"`); pin exact hex colors on Clip 8 (or hold still in kit for free); forbid new bottom-edge shapes on Clip 9.

### 30. The Retro 3D Ad
- **URL**: `https://whop.com/ladprofit-formats/exp_cyCgIx8PIm8jL3/app/courses/cors_CFZzNpYsrtkIR/lessons/lesn_6mhn4MAM73hMT/`
- **Specs**: Easy · ≈ `$1–2` per ad (`≈ $1.25`) · 2–3 × 15 s clips (`30–45 s`) · 7-page PDF
- **Beats & Structure**: Mid-1990s PS1/Sega Saturn low-poly aesthetic (`30–37 spoken words` per 15 s clip at `2–2.5 w/s`). Emotion-to-visual cheat sheet (Red fog/vertex spikes = pain; Blue ambient = calm; Extruded number meshes = proof; Spinning low-poly coins = value).
- **Workflow & Prompts**:
  - Anchor stills (or frame-1 restyle) via **Nano Banana Pro 1K** (`$0.27`, fallback **GPT Image 2.5** `$0.03`) using technical trigger words (`"affine texture mapping distortion"`, `"visible vertex jitter"`, `"no antialiasing"`, `"crunchy dithered textures"`).
  - Talking clips (`15 s` hard cap) on **Seedance 2 Mini 480p** (`$0.57` + `$0.29` re-roll) + **Gemini Flash TTS** (`$0.01`), or **Wan 3.0 480p** (`$1.20`) for silent b-roll, stacking the verbatim `MOTION CONSTRAINT` (`10–15 fps`, rigid pivot joints, snapping poses) last and `EXTENSION LINE` (`@video 1`) on Clip 2+. Never upscale (`480p` sells crunch; kit scales to `1080` free).
- **Key Fixes**: Don't paraphrase technical style or motion-constraint words (otherwise model defaults to smooth modern AI motion); keep 1 blocky/aliased font, hard cuts/glitch rolls only.

### 31. The Balloon Ad
- **URL**: `https://whop.com/ladprofit-formats/exp_cyCgIx8PIm8jL3/app/courses/cors_MRcwcWIsYYmgF/lessons/lesn_KYNshqSLTrixK/`
- **Specs**: Easy · ≈ `$1.50` per ad (`$1.50`) · 22 s (6 clips: `3+3+5+5+3+3 s`) · 12-page PDF
- **Beats & Structure**: Everything (character, hair, props, pack) sculpted from glossy inflated balloon-latex with a rolling specular highlight, contrasted against flat metallic gold-foil mylar banners and drifting balloon particles (`moons/stars/Zzz`). 6 silent clips (`Hook` → `Macro mind-tangle "RESTLESS MIND"` → `Holds pack & falls asleep` → `Wakes/stretches into lavender daylight` → `Silent settle` → `Hero pack + 3 benefit banners + confetti`) under 1 continuous VO take.
- **Workflow & Prompts**:
  - 4 verbatim locks (Character, World, Product, Graphic Style) pasted into 6 frames (`A→F`) on **Nano Banana Pro 1K** (`$0.54`).
  - Use start+end frames on **Seedance 2 Mini 480p** ONLY for continuous same-scene transitions (Clips 3 & 4, `$0.19`); use single-frame **Wan 3.0 480p sound off** for Clips 1, 2, 5, 6 (`$0.48`).
  - **Gemini Flash TTS** (`1 continuous take`, `$0.01`) + **Lyria** (`$0.08`) + kit captions/end-card/1080p.
- **Key Fixes**: Anchor every prompt on the `"rolling specular highlight"` and `"soft inflatable give"`; remove all quoted speech from prompts so models don't try to lip-sync; record VO as 1 continuous take so voice never drifts.

---

## Category 6: UGC (3 formats)

### 32. Reaction Hooks
- **URL**: `https://whop.com/ladprofit-formats/exp_8C2EY1nXqRwgQ6/app/courses/cors_qo2zeMxYgV1xX/lessons/lesn_VW5ajrzCModna/`
- **X Post**: `https://x.com/ladprofit/status/2101390424560873960` (15.7k views)
- **Specs**: Easy · ≈ `$1.25` per hook (Animated character: `$0.08`; 3 finals: `$2.46`) · 2–4 s · 7-page PDF
- **Beats & Structure**: Opening `2–4 s` hook clip only — **never shows the product** ("Only" cuts average 83.5–111.2 likes/1k views vs 30.9–60.1 for "Demo" cuts). 4 production shapes (Short reaction only, B-roll activity only, Lip sync only, Talking head only); skeptical/amused/sad reads outperform shocked/excited. 6 hook formats: (1) Candid discovery, (2) Quote + defiance, (3) Callout + urgency, (4) Forbidden knowledge, (5) Direct CTA overlay, (6) Personal breakthrough (`[FLAG]` for results).
- **Workflow & Prompts**:
  - Lock specific audience identity (`"military dog dads"`), pick format/shape/read, generate 5–8 hook-line text stickers (`free`).
  - 4 timed beats in 1 text-to-video prompt (no reference still needed unless reusing same person across hooks via `$0.03` **GPT Image 2.5**): `Mid-action` (`0–1.5 s`) → `Anticipation` (`1.5–2.0 s`, stop + double blink) → `The take` (`2.0–2.8 s`, asymmetric brow/smile) → `Settle` (`2.8–4.0 s`, cut before reveal).
  - Draft on **Seedance 2 480p** (`$0.38`) → Final on **720p** (`$0.82`) — or **Seedance 2 Mini 480p** (`$0.08`) for animated. Kit adds text sticker variations (`8 hooks for price of 1 clip`) and splices product b-roll immediately at cut.
- **Key Fixes**: Blur all store signage/price tags (`never name a real store`); stop before unboxing; express anticipation before take; never use Seedance 2.5 (costs 50% more unnecessarily).

### 33. The Ad Clone (creator swap)
- **URL**: `https://whop.com/ladprofit-formats/exp_8C2EY1nXqRwgQ6/app/courses/cors_K1y1S1aqFnlGN/lessons/lesn_gysaGzDqIVRpZ/`
- **X Post**: `https://x.com/ladprofit/status/2077782511095292221` (7.9k views)
- **Specs**: Medium · ≈ `$2–6` per clone (Real swap: `$3.10` clean / `$6.20` with redo; Flat-cartoon clone: `≈ $2.20`) · Matches source length · 10-page PDF
- **Beats & Structure**: **Golden Rule — strictly only on winning ads the client OWNS with creator release**. Two paths: (1) **Creator Swap** (replaces presenter & product everywhere in frame while preserving exact camera/pacing/setting), (2) **Flat-Cartoon Clone** (repaints client's real UGC ad into 2D sitcom cel-shading while muting model audio and re-laying original real voice track).
- **Workflow & Prompts**:
  - **Creator Swap**: Note every moment product appears (counter, background, hand). Make 1 invented presenter photo (**GPT Image 2.5 1K**, `$0.03`) + clean straight-on label photo. Run **Seedance 2 720p** (`@Video 1`, `@Image 1`, `@Image 2`, `< 2,000 chars`, `$0.205/s`, split `> 15 s` into `15 s` blocks). Rewrite first-person customer lines to fan/brand-approved lines.
  - **Flat-Cartoon Clone**: Break source into shots; generate 1 anchor still per shot + 1 clean Environment Lock still via **Nano Banana Pro 1K** (`$0.45` for 5). Number stills in shot order (env lock last). Draft on **Seedance 2 Mini 480p** (`$0.29`), ship final on **Seedance 2 480p** (`$1.43`, true video-to-video keeps real lip sync). Kit mutes AI audio and re-lays original source audio + fresh captions/label composite (`free`).
- **Key Fixes**: Place `"entire frame, zero exceptions"` background instruction before character description; tell model to reconstruct surfaces behind burned-in captions; composite real/redrawn label in kit if packaging smears.

### 34. The Photoreal Human UGC Ad
- **URL**: `https://whop.com/ladprofit-formats/exp_8C2EY1nXqRwgQ6/app/courses/cors_8DQB2jEnemyk0/lessons/lesn_42pederp3Lkp2/`
- **X Post**: `https://x.com/ladprofit/status/2093718063174815788` (4.6k views)
- **Specs**: Hard · ≈ `$3–8` per ad (`$7.75` Seedance 2 route / `≈ $3` Omni selfie route) · 30–45 s (`31 s`) · 10-page PDF
- **Beats & Structure**: Core principle — **Start Frame Asymmetry** (image locks face, outfit, room, lighting, blank pack; text prompt drives voice, camera, lip sync, muscle performance, room tone). Scene Splitter cuts script at natural sentence breaks into 4 clip jobs: Hook (`5–7 s`), Talking head (`6–8 s`), Silent B-roll (`3–5 s`), CTA (`4–6 s`).
- **Workflow & Prompts**:
  - First frames on **GPT Image 2.5 1K** (`$0.15` for 5): Describe at **70% intensity**, pair **Dial A** (Glam / Above-average / Average / Documentary) with **Dial B** (Cinematic / Effortless raw / Hyper-real UGC / Low-fi), apply Realism Stack (ambient light only, deep focus — ban `bokeh`/`portrait mode`, 2–3 messy lived-in objects, 2–3 located imperfections, describe angle not phone, **plain unbranded blank pack**). Repeat frames open with `CHARACTER LOCK` + Master Frame ref; cull hard.
  - Talking clips: **Seedance 2 720p** (`$0.205/s`, `$5.54` + `$1.64` re-roll) lip-synced to **Gemini Flash TTS** (`$0.01`), OR **Omni 720p** (`≈ $1.90`) for selfie takes. Silent b-roll: **Wan 3.0 720p** (`$0.32`). **Lyria** track (`$0.08`). Kit composites real pack over blank pack, adds lower-third captions & `"AI-generated"`, scales to 1080p.
- **Key Fixes**: Never repeat any dialogue word outside quotes (prevents doubled audio); translate emotions into visible muscle movements (`"small unforced smile, eyebrows rise"` instead of `"warm"`/`"confident"`); never write a phone brand name; start b-roll stills before the action.