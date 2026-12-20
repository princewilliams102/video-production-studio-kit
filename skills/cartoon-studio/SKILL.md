---
name: cartoon-studio
description: Produces high-retention vertical 2.5D animated shorts (flat 2D characters inside lit 3D Blender sets) for historical, scientific, or conceptual stories.
---

# 2.5D Animated Short Studio (`cartoon-studio`)

Based on the 2.5D viral motion studio architecture by Dumble ([@Y0urDumble](https://x.com/Y0urDumble)).

## 🎯 Production Architecture
- **Canvas:** 1080x1920 native vertical (9:16), 30.0 fps, 55–70 seconds duration.
- **Style:** Flat 2D vector characters with thick dark outlines and SVG replacement rigs placed on planes inside rich, photoreal, 3D-lit Blender environments with contact shadows and depth-of-field.
- **Pacing:** One shot per idea in the script (~1.5s to 3.0s per cut; 25–35 cuts total).
- **Audio:** Authentic human or high-fidelity voiceover (`en-US-AriaNeural`), Whisper word-timed captions (1–2 words per card), foley synced down to exact collision frames, ambient music ducked at -22 dB.

---

## 📋 The 8-Stage Pipeline

### Stage 1: Story Ideation & Sources
- Pitch 5 true stories matching: `"The [Object] That [Surprising Feat]"` or `"Why [Thing] Always [Action]"`.
- Criteria: Must be fascinating to both a 12-year-old and a 50-year-old, with 2 verifiable sources.
- User selects 1 premise.

### Stage 2: Scriptwriting & Fact Sheet (`sources.md`)
- Budget: Exactly 150 to 170 words (65 seconds runtime).
- Structure:
  - Line 1: Strong hook making a clear promise.
  - Second ~40: Surprising narrative twist.
  - Final line: Pays off the hook.
- Create `sources.md` linking every factual claim.

### Stage 3: Shot List & Physics Beat Grid (`shotlist.md`)
- Break script into 25–35 shots (1 shot per idea).
- Limit production to 3–5 reusable 3D sets.
- For each shot define: `ID`, `text`, `duration`, `SET`, `CAMERA` (with movement purpose), `CHARACTER` (pose & expression), `PROP` (hero 3D object), `SOUND` (physical collision foley).
- Map key beats to global frames (30 fps), respecting physical acceleration/gravity ($v = gt$).

### Stage 4: 3D Sets in Blender via MCP (`mcp-for-blender`)
- **Pass 1 — BLOCK:** Greybox geometry for walls, floors, pillars. Place cameras. Check via `look` tool.
- **Pass 2 — LIGHT:** One motivated key light (window/arch), warm practicals (candles, torches), interior HDRI fill. No 3-point studio lighting.
- **Pass 3 — DRESS:** PBR materials with subtle wear/occlusion. Depth of field focused on character planes.
- **Hero Prop:** Always modeled in full 3D with beveled edges and physical wear.

### Stage 5: 2.5D Character Rigging & Acting
- Import flat SVG character illustrations as planes using **Emit/Shadeless** BSDF shader.
- Add soft black ellipse plane contact shadow hovering 0.5mm above floor geometry.
- Replacement face rigs (eyes: neutral, wide, narrow, closed, side-look; mouths: closed, small-open, wide-open, frown, grin).
- Direct acting with **thought ➔ anticipation (4 frames prior) ➔ action on stressed word ➔ hold (10 frames)**. Zero idle bounce loops.

### Stage 6: Voiceover, Captions & Sound Design
- Generate/record voiceover. Extract word timestamps via `whisper --word_timestamps True` or `stable-ts`.
- Caption cards: 1–2 words at a time, bold white with dark outline, centre-low in 9:16 safe zone, cut on word start time.
- Sound design: Mix audio bed at -22 dB. Align sound transient peaks to exact frame numbers of physical impacts.

### Stage 7: QA Review Loop & Sheets
- Generate contact sheet: `ffmpeg -i episode.mp4 -vf "fps=1,scale=240:-1,tile=8x9" review/contact.png`.
- Generate mobile sheet: `ffmpeg -i episode.mp4 -vf "fps=1/3,scale=360:-1,tile=6x4" review/phone.png`.
- Run critic audit across: contact shadows, character shading purity, cut pacing (<3s), caption readability at 360px, factual verification.
- Apply surgical edits using:
  ```markdown
  WHERE: Global frames X to Y
  PROBLEM: Exact visual/audio misalignment
  CHANGE: Specific parameter/keyframe update
  KEEP: Camera motion, cuts, surrounding shots
  ```
- Render single-frame and interval previews via Blender CLI (`blender -b episode.blend -o //review/fix_ -s START -e END -a`).

### Stage 8: Master Conformance & Export
- Check master video stream: `ffprobe -v error -select_streams v:0 -show_entries stream=width,height,avg_frame_rate,duration -of json episode.mp4`.
- Confirm 1080x1920, 30.0 fps, audio at -14 LUFS / True Peak <= -2.0 dBTP.
