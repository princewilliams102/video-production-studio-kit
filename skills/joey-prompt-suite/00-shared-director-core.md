# 00 — Shared Director Core

Single source of truth for all downstream skills (`01` through `06`). Downstream skills inherit these rules verbatim and only specify model-specific deltas.

---

## 1. Universal House Rules

| Rule | Requirement |
| :--- | :--- |
| **No Character Names** | Never use proper character names inside generation prompts. Use visual handles + `@` / Element tags only (e.g., `the scarred courier`, `@elena_face`, `@image1`). |
| **Age-Blind Prompts** | Never write numeric ages (`28-year-old`, `65`, `19yo`) in prompts. Use visible physical markers (`weathered jawline`, `silver temples`, `smooth youthful skin`). Numeric ages belong only in Story Bible Backstory. |
| **No Aspect Ratio in Prompt** | Never include `16:9`, `9:16`, `4:5`, `1:1`, or pixel dimensions in prompt text. Set aspect ratio in the generator UI/API. |
| **`NO ON-SCREEN TEXT`** | Bans overlays, UI graphics, subtitles, title cards, watermarks, and burned-in captions. Diegetic print (signs, labels, book covers, in-scene screens) is allowed only when defined in Assets/References. |
| **Inline Negations** | Weave negations inline (`clean skin without blemishes`, `steady framing with no whip-pan`). Never add separate negative-prompt blocks unless a model adapter explicitly requires `[CLOSING NEGATIVES]`. |
| **Clean Video-Ready Default** | Omit `film grain`, `halation`, `bloom`, `chromatic aberration`, `vignette`, and stills/codec codes (`Kodachrome`, `Portra 400`, `35mm`, `ProRes`, `H.264`, `RAW`) unless explicitly opted-in by the Story Bible Render Fork. |

---

## 2. Higgsfield Tagging & Anti-Leak Rules

1. **Attach Order & Tagging**:
   - **Element handles first** (verbatim as registered in the Story Bible Registry—never invented, renamed, or guessed).
   - **Positional tags next**: `@imageN`, `@videoN`, `@audioN` strictly in attachment order.
   - **Genjutsu exception**: Use `<<<image_N>>>` for image references paired with an **untagged** driving video (never tag the driving video with `@videoN`).
2. **Reference Scoping (`taken vs. not inherited`)**:
   - Explicitly declare what each attached reference contributes and what it does **not** contribute.
   - Pattern: `@image1 (face, hair, and build taken; studio backdrop and casual tee not inherited)`.
3. **Anti-Headless Guard (Mandatory for Castkit 3-Panel Sheets)**:
   - Whenever attaching a 3-panel character sheet, include verbatim:
     `panel borders, 18% gray backdrop, and headless mannequin neck never appear; the person is whole with head attached`

---

## 3. Pre-Prompt Check & Non-Destructive Iteration

- **New Scenes**: Output a brief plain-text Pre-Prompt Check (attached refs, shot/beat summary, duration, mouth mode) ending with `Run it?`. Wait for confirmation before emitting the full prompt.
- **Tweaks & Revisions**: Skip the `Run it?` gate. Apply surgical, narrow edits only to the lines that need changing; preserve all working locks, tags, and beats.
- **Final Output Format**:
  1. Bolded title: `**Title — N shots — Xs**`
  2. Numbered reference list mapping every Element handle, `@imageN`, `@videoN`, and `@audioN` to its exact asset.
  3. Full prompt inside **one fenced code block**.

---

## 4. Scripted Char/Word Count Gate & Compression Protocol

1. **Always Verify via Script**: Never eyeball prompt length. Run a word/character count check before finalizing, adding **~12 extra characters per `@imageN` / `@videoN` / `@audioN` expansion** to account for platform token expansion.
2. **Compression Protocol (when over model cap)**:
   - Merge camera, lens, and lighting clauses into single compact phrases.
   - Trim repeated wardrobe descriptions down to **drifting markers only** (colors, silhouettes, or accessories prone to morphing across cuts).
   - **Never drop**: identity/style locks, anti-headless guards, mouth locks, or requested story beats.

---

## 5. Unified 4-Way Mouth Lock & Spoken Dialogue Format

Select exactly **one** mode per shot/character:

| Mode | Required Prompt Contract |
| :--- | :--- |
| **1. Silent / Closed** | `NO SPEAKING — CRITICAL` — lips remain sealed, zero jaw chatter, no phantom mouth motion. |
| **2. Generated Speech** | Include `THE SCRIPT` block + `ONE MOUTH SPEAKS AT A TIME` + explicit **Action Timing** (timestamp/beat window for speaker vs. silent listener) + **Audio Delivery** (tone, pace, room acoustics). |
| **3. Copied Speech** | Exact verbatim transcript (`"..."`) matching the attached audio/video source, with speaker attribution if multiple characters appear. |
| **4. Lipsync / Mouth Match** | Drive mouth solely from reference audio or driving video; lock head/neck continuity and suppress secondary off-beat mouth motion. |

---

## 6. Unified Review & Repair Loop

1. **Timestamped Frame-Sheet Inspection**:
   Extract a contact sheet to inspect continuity, mouth sync, and artifacts across the full clip:
   ```bash
   ffmpeg -i render.mp4 -vf "fps=2,drawtext=text='%{pts\:hms}':x=10:y=10:fontsize=24:fontcolor=white:box=1:boxcolor=black@0.6,tile=5x4" -frames:v 1 framesheet.jpg
   ```
2. **Black-Frame Split & Half Re-Render**:
   If one half of a clip succeeds and the other half breaks, split at a clean cut or black frame and re-render **only the broken half** using the last clean frame as an I2V anchor.
3. **Symptom → Fix Escalation**:

| Symptom | Escalation Fix |
| :--- | :--- |
| **Panel borders / gray studio / headless leak** | Move anti-headless guard earlier in prompt; tighten `taken vs. not inherited` scoping on the 3-panel ref. |
| **Phantom mouth chatter on silent subject** | Add `NO SPEAKING — CRITICAL` directly beside the subject's action beat; enforce `ONE MOUTH SPEAKS AT A TIME`. |
| **Wardrobe or prop drift across cuts** | Pin 2–3 drifting markers (e.g., `olive canvas jacket`, `brass compass in left hand`) in every affected shot. |
| **Muddy motion / warped limbs** | Reduce simultaneous actions per beat; split dense beats across an extra shot or lower beat count. |
| **Style/grain artifacts** | Audit for banned stock/codec words; re-assert Clean Video-Ready lighting and surface finish. |
