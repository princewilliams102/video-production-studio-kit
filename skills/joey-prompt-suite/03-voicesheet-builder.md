# 03 — Voicesheet Builder

Builds calibrated voice-and-face Elements (`8–15s recommended`, `5–15s hard range`). Inherits all rules from `00-shared-director-core.md`.

> **Routing Note**: Voicesheet Elements feed **Seedance (`04-cinema-and-motion-director.md`)**. **MAGI-2 (`05-magi2-director.md`)** uses 3-panel still sheets directly instead of Voicesheet Elements.

---

## 1. Seven Core Stages (+ Optional Prop Scale)

### Stage 1 — Voice Profile & Casting
Pull the character's **Voice (Acoustic / ElevenLabs)** spec from the Story Bible: accent, age register, timbre, pacing, and `"recorded close in a quiet room"` baseline. Keep acoustic delivery separate from Dialogue Style.

### Stage 2 — Phonetic Calibration Script
Use the multi-sentence, exclamation-ready, bilabial-heavy English phonetic pangram below to exercise `/p, b, m/` lip-seals alongside `/aɪ, aʊ, ɔɪ, ʊ/` diphthongs and vowel contrasts (`8–15s recommended`, `5–15s hard range`):

> **Calibration Pangram**:
> `"Bob, push my heavy brown book out of the mud now! Look at that bright coin—my boy made a bold choice, and his proud voice booms past the quiet wood."`

**Tagged English Examples (ElevenLabs v4)**:
1. `[cool, measured] Bob, push my heavy brown book out of the mud now! [dry, unhurried] Look at that bright coin—my boy made a bold choice, and his proud voice booms past the quiet wood.`
2. `[urgent, crisp] Bob, push my heavy brown book out of the mud now! [warm, steady] Look at that bright coin—my boy made a bold choice, and his proud voice booms past the quiet wood.`

### Stage 3 — ElevenLabs v4 Tagging & Synthesis
- **Tag Syntax Rule**: Place **one bracketed tag block per clause** (e.g., `[cool, measured]`, `[warm, steady]`). **Never stack** adjacent brackets (`[tag][tag]` is invalid).
- Export clean mono/stereo WAV or high-bitrate MP3 with zero background music or reverb.

### Stage 4 — Audio QA & Optional Video Wrapper
Verify duration is within **`8–15s recommended (5–15s hard range)`** with clean head/tail silence and no clipping.
If the Element uploader requires a video container, mux the audio onto a 720p black frame:
```bash
ffmpeg -f lavfi -i color=c=black:s=1280x720:r=24 -i voice.mp3 -shortest -c:v libx264 -pix_fmt yuv420p -c:a aac -b:a 192k voicesheet_clip.mp4
```

### Stage 5 — 3-Panel / Face Anchor Selection
Pair the audio/video clip with the character's **Castkit 3-Panel Sheet** or **Face Lock** from `02-stillcraft` / Story Bible Registry.

### Stage 6 — Element Registration & Handle Lock
Register the Element in Higgsfield / target platform, then record the **exact verbatim Element handle** in the Story Bible's **Asset & Element Handles Registry**.

### Stage 7 — Calibration Test & Verification
Run a short `8–15s` test render via `04-cinema-and-motion-director.md` and inspect with `00-shared-director-core.md` Section 6 (timestamped `ffmpeg` frame-sheet + mouth/continuity check).

### Optional — Prop Scale
If the character holds or interacts with a Signature Prop during calibration, lock **body-relative scale** (e.g., `brass mug width ~half palm`, `leather notebook ~forearm length`) so scale never drifts.

---

## 2. Hand-Off Delta to `04-cinema-and-motion-director.md`

When passing a Voicesheet Element into Seedance (`04`), apply only these delta rules on top of `00-shared-director-core.md`:

- **Tag Order & Casing**: Verbatim Element handle first, followed by lowercase `@image1` / `@video1` in exact attach order.
- **Mouth-Shape & Lip-Seal Lock**: Specify 9-class mouth shape articulation and explicit bilabial **lip-seal count** matching the spoken calibration/script beats (`ONE MOUTH SPEAKS AT A TIME`).
- **`THE LANGUAGE` Block**: Include `THE LANGUAGE: [Language / Accent]` explicitly whenever dialogue is non-English (or strongly regional).
- **Anti-Headless Guard**: Mandatory whenever the 3-panel sheet is attached (`panel borders, 18% gray backdrop, and headless mannequin neck never appear; the person is whole with head attached`).
- **`Motion layers:`**: Structure motion across four explicit layers—`Camera:`, `Subject:`, `Secondary:`, `Environment:`.
- **Animated Style-Lock Support**: If the Story Bible Render Fork is `Animated`, include the locked line/cel/lighting style descriptors verbatim and suppress photoreal skin/lens terms.
