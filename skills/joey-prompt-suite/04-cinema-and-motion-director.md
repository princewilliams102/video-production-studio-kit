# 04 — Cinema & Motion Director

Unified motion-directing skill for **Seedance 2.0 / 2.5 (`Shotcaller`)** and **Higgsfield Genjutsu Motion Transfer (`Motiondojo`)**.
Inherits all House Rules, Tagging & Anti-Leak Rules, Pre-Prompt Check (`Run it?`), Delivery format, Scripted Char/Word Count Gate (~12 chars per `@imageN`/`@videoN` expansion), Unified 4-Way Mouth Lock, and Review/Repair Loop from `00-shared-director-core.md`.

---

## 1. Step 0 — Engine & Tag Router

Ask once if unset; holds for the session.

| Engine | Caps & Constraints | Tagging & Continuity Rules |
| :--- | :--- | :--- |
| **Seedance 2.0** | **9 refs max · 15s max** | **Attach order sets `@imageN`/`@videoN` numbers; priority rations the 9 slots** (characters in narrative order → shared group wardrobe → props → environment → video/audio last). Element handles first, `@imageN` for plain images, `@videoN` for video/track refs only. Past 15s → split into 2 prompts. |
| **Seedance 2.5** | **50 refs max · 30s max** | Near-duplicate refs still average faces (each ref must do distinct work). On **16–30s beats**: restate Lens Lock at top of every beat, name one anchor ref across all beats, restate Geometry Map on staging resets, keep full Locks chain. |
| **Higgsfield Genjutsu** | **Motion Transfer** (3 Forms) | **Driving video is UNTAGGED** (`"the attached motion transfer video"` — never `@video1`). All other image refs use `<<<image_N>>>` in Reference Lines and **visual handles** in prompt body. **Omit Slot 15 (`AUDIO`)**. |

### Genjutsu Forms
- **Form 1 — Body Copy**: Transfer driving video's body movement/timing onto target character/scene.
- **Form 2 — Camera Copy**: Transfer driving video's camera trajectory onto a new scene/action (use Form 2 beat template in Slot 12).
- **Form 3 — Body Copy + New Camera**: Transfer driving video's body movement while overriding with a new camera move in Slot 9/12.

---

## 2. Canonical 16-Slot Spine (Target: 900–1,300 Words)

Deliver inside **one fenced code block**, English only (except verbatim non-English script/lyrics), no prose between slots, no negative-prompt blocks.

### Slot 1 — `HEADER`
Shot count, exact runtime, timecode spans summing to total, cut policy (`Hard cuts, no dissolves`), speed policy (`Real-time throughout` or timecoded slow-mo carve-out). Dialogue adds: `cuts fall between lines and never inside a word.`

### Slot 2 — `STYLE PREFIX` *(Deduplicated)*
- **Render Quad**: `8K photorealism, tactile matte non-reflective surfaces, high dynamic range, large-format cinema look; NOT a 3D render, NOT a game engine, NOT a cartoon, NOT anime cel-shading.` *(If Story Bible Render Fork is `Animated`, swap in the locked style paragraph verbatim.)*
- **Technical Cadence**: `Real-time 24fps, true 180-degree shutter (1/48s exposure), genuine photographic motion blur; no flicker, warping, morphing, frame interpolation, or high-shutter crispness.` *(Video-Ready Clean default: omit grain/halation/bloom unless Story Bible opts in.)*

### Slot 3 — `NO ON-SCREEN TEXT — CRITICAL`
Always Slot 3, zero carve-outs (bans captions, subtitles, lower thirds, UI, watermarks). Diegetic print belongs in `ASSETS`.
> **Slot Budget Rule**: Slot 3 **does NOT count** toward Slot 4's max 4 scene-specific `CRITICAL` blocks.

### Slot 4 — `CRITICAL BLOCKS` (Max 4 Scene-Specific)
`THE [THING] — CRITICAL:` + one dense paragraph. Downstream slots apply these; never restate them.
- `THE SCRIPT` (1st when generated speech exists)
- `THE REFERENCE LOCKS LOOK, VOICE AND PERFORMANCE` (2nd when speech + video ref sheet; 1st if silent)
- `ONE MOUTH SPEAKS AT A TIME` (2+ people in dialogue)
- `THE SINGING IS THE PRIMARY SUBJECT` + `THE MOUTH IS ALWAYS VISIBLE` (attached-track lipsync)
- `THE LANGUAGE` (non-English speech) / `THE MICROPHONE PROXIMITY` (handheld mics)
- `THE GEOMETRY` / `TWO DISTINCT DESIGNS` / `NOBODY ELSE IS IN THE FRAME` / `EVERYONE IS LIVE` / `THE FOCUS`
- `BUT THEY ARE NOT THE SAME PERSON` *(mandatory for Genjutsu Body Copy anti-cloning)*
- `THE STROBE` (flash-pulse scenes)

### Slot 5 — `ASSETS` (60–110 Words/Character)
One line per asset: `tag = visual handle · height/build/skin · face/hair/markers · wardrobe (drifting markers) · prop scale · voice · THIS SCENE · fidelity`.
- **Castkit 3-Panel Guard** *(mandatory if 3-panel ref attached)*: `panel borders, 18% gray backdrop, and headless mannequin neck never appear; the person is whole with head attached`.
- **Video Character Reference Sheets**: Appearance, voice, and emotional range come from the ref (`Voice: exactly the voice heard in the reference`). Never reproduce panel layout, gray backdrop, or pangram words.
- **Scoping**: Declare `taken vs. not inherited` on location/prop/style refs.

### Slot 6 — `GEOMETRY MAP`
Lateral placement (`LEFT / MIDDLE / RIGHT`), depth planes (sharp vs soft), vertical relationships, labelled directions (`her OWN right` ≠ `screen-left`), off-frame space, and speaker face angles for readable mouths.

### Slot 7 — `FIRST FRAME` *(Omitted on `extend`)*
Already mid-action or mid-conversation (`no empty establishing hold, no static frame before action starts`).

### Slot 8 — `OPTICS / LENS LOCK`
**House default: large-format spherical** (creamy falloff, natural perspective, subtle breathing; anamorphic is opt-in only). Degrees first, mm in brackets:

| FOV | mm | Use For | FOV | mm | Use For |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **107°** | 14–16 | Epic establish, vast interior | **29°** | 75–85 | Isolated bust, hands |
| **84°** | 20–24 | Full-body blocking, immersive | **18°** | 100–135 | Held emotional close-up |
| **63°** | 28–35 | Walking alongside, observational | **12°** | 180–200 | Insert, object, texture |
| **47°** | 40–50 | Medium, two-shot, waist-up | **8°** | 300–400 | Far observation |
| **34°** | 60–70 | Compressed group, stacked planes | | | |

Defend extreme lenses (`This is a LONG lens — strong compression, shallow focus, NOT wide-angle`).

### Slot 9 — `CAMERA`
One physical register: **Locked-off** (`0°`, oner/1–2 cuts), **Gentle handheld** (`3–10°`, 2.5–4s cuts, dialogue default), **Heavy handheld** (`12–25°`, 1.5–2.5s), **Violent handheld** (`25–45°`, whip-pans/punch-ins). All handhelds close with: `never locked, never stabilized, never gimbal-glide — real shoulder-mounted mass, breath, human over-correction, every frame mid-move.`

### Slot 10 — `LIGHT & COLOUR`
Motivated direction, quality, and temperature (no fixture names) + **70/20/10** colour bands, every band naming a source in frame.

### Slot 11 — `ATMOSPHERE`
**Anti-fog rule**: never unmotivated fog, mist, smoke, haze banks, or god-rays. State full-frame density gradient across named planes, or `clean air, full clarity to the back wall`. Visible vapor only when source-bound (cigarette, breath, steam, footfall dust).

### Slot 12 — `ACTION TIMING`
Timecoded beats with hard cuts inline. **Every visible body acts in every beat**; silent listeners get `says nothing in this beat:` + physical reaction.
- **Mandatory `Motion layers:`** line at end of Slot 12:
  `Motion layers: Camera — [register/travel]; Subject — [primary actions]; Secondary — [breath, hair, fabric, jewelry lag]; Environment — [wind, water, background life].`
- **Genjutsu Form 2 (Camera Copy) Beat Template**:
  `0.0–X.Xs: camera mirrors the attached motion transfer video's exact trajectory, speed, and framing shifts while [visual handle] performs [new scene action]...`

### Slot 13 — `PHYSICS`
`mass → contact → deformation → rebound → secondary lag → contact shadow → nothing floats, nothing slides.`
- **Surface-Reactive Genjutsu**: State how transferred body motion reacts to the new scene's floor, furniture, garment weight, and air resistance (`feet compress gravel on landing, loose coat tails lag the spin`).

### Slot 14 — `ACTING`
Natural blinking, active brow micro-expressions matched to each beat/line, eyeline targets (never into lens unless asked), emotional slides. For video-ref characters, direct *which* emotion and let the ref supply *how* (`her reference expression`).

### Slot 15 — `AUDIO` *(Omitted in Genjutsu)*
- **Diegetic Default**: Surface/material-bound sounds, named ambience filling silences, + **Music Suppression Tail**: `No music, no score, no singing, no humming, no ambient pad, no swell, no drone, no added foley beyond what is physically in frame.`
- **Lipsync Sole-Source Lock**: `AUDIO: @video1 is the sole and complete audio source. Generate no additional audio of any kind.`

### Slot 16 — `LOCKS` *(Lean)*
Positive ordered chain: action sequence, speaker ownership, continuity of identity/staging/wardrobe/light/atmosphere, one-line pointer to CRITICAL blocks, and compact closing tail:
`Skin reads natural cinematic matte without digital gloss or smoothing. No CGI, no rendered look, no AI smoothness, no frozen posing, no stabilized glide, no frame interpolation, no dropped frames.`

---

## 3. Compact Mode Deltas

### A. Generated Dialogue (`THE SCRIPT` + `ONE MOUTH SPEAKS AT A TIME`)
- **Script Intake**: Keep dialogue 100% verbatim (punctuation/stutters/fillers intact). Budget **2.5–3 words/sec**; flag spoken names, acronyms/numbers, or over-budget lines in Pre-Prompt Check.
- **3 Appearances**: (1) `THE SCRIPT` (Slot 4, numbered, words only, timed silences), (2) `ACTION TIMING` (bound to speaker body + silent listener action), (3) `AUDIO` (delivery spec per line: volume, pace, pitch, stressed word, audible emotion, breath, room). Video-ref speakers open each Audio line with `her/his reference voice,`. **Never write mouth mechanics in generated speech.**
- **`ONE MOUTH SPEAKS AT A TIME`**: Each numbered line belongs to one speaker; listener mouths stay closed/resting (carve out deliberate overlaps by exact word).

### B. Seedance `@video1` Lipsync
- Track must be a **whole-second video** (`@video1`, never audio-only; mux audio onto 720p black if needed). Runtime matches track length exactly.
- Paste exact section lyrics/transcript verbatim in `THE SINGING IS THE PRIMARY SUBJECT` (or `THE SPEECH IS THE PRIMARY SUBJECT`) + `THE MOUTH IS ALWAYS VISIBLE`.
- **9-Class Mouth Shapes + Lip-Seal Count**: Name exact shapes on actual words in order (`P/B/M` lips seal shut + pop; `F/V` upper teeth on lower lip; `L` tongue behind upper teeth; `TH` tongue between teeth; `W/OO/U` small round; `O` open round; `EE/I` wide stretch; `AH` jaw dropped; `S/Z/SH` teeth nearly closed) and state total bilabial **lip-seal count** (`five hard lip seals on 'baby,' 'my,' 'promise,' and 'maybe'`). Prefer single take or breath-cuts.

### C. Video Extension (`extend`)
- Place **Continuity Paragraph** immediately after `HEADER`: `This continues directly from the end of the attached video. [Exact final-frame state.] Motion picks up unbroken — same people, wardrobe, location, light, weather, and operator. No reset, no jump. [Break hold] within the first 0.25s.`
- **Drop `FIRST FRAME`** (Slot 7). Shorten `ASSETS` to visual handles + drifting markers. State Camera, Light, Atmosphere, and Locks as continuous across the join.

### D. Genjutsu Anti-Cloning (`BUT THEY ARE NOT THE SAME PERSON`)
Mandatory in Slot 4 for Form 1 / Form 3:
`BUT THEY ARE NOT THE SAME PERSON — CRITICAL: [visual handle] <<<image_1>>> adopts only the physical movement, timing, and pose trajectory from the attached motion transfer video; [their] face, bone structure, skin tone, hair, build, and wardrobe remain 100% faithful to <<<image_1>>> and never blend toward the performer in the driving video.`

### E. Strobe (4-Line Delta)
Add `THE STROBE` to Slot 4 (`hard white flashes on [BPM] pulse, instant snap to near-darkness`), keep a dim secondary glow, add `nothing freezes between flashes, only the light stops them`, and state in Slot 2 Technical that stepped motion comes solely from strobe light, not broken footage.
