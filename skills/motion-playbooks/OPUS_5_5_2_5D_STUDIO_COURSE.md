# How to Build a 2.5D Motion Studio with Claude Opus 5.5 (Full Course)

> **Author:** Dumble ([@Y0urDumble](https://x.com/Y0urDumble))  
> **Topic:** Building high-retention 2.5D animated viral shorts (flat 2D characters inside lit 3D Blender sets) using Claude Opus 5.5, Blender MCP, and open-source skills.  
> **Source Case Study:** Zhang Heng's seismoscope short by *Ricks Clips* (65 seconds, 1080x1920, 27M views in 8 days).

---

## 🧭 Executive Summary & Core Concept

A 65-second vertical cartoon telling a true historical or scientific story in one voice:
- **Format:** 1080x1920 vertical video, 30.0 fps, 55–70 seconds total runtime.
- **Visual Contrast (2.5D):** Flat 2D vector characters (round heads, dot eyes, stick limbs, SVG replacement rigs) placed inside cinematic, photoreal, 3D-lit environments (Blender sets with warm practicals, contact shadows, and depth of field).
- **Pacing:** One shot per idea (roughly every 1.5 to 3.0 seconds; 25–35 cuts total).
- **Anti-Slop Formula:** Deliberately simple characters + rich sets + purposeful camera + human voice + true facts = viral credibility.

---

## Part 1 — Why This Format Works

### 01. Anatomy of a 27M-View Short
Breaking a 65-second reference into 1 frame per second reveals the production architecture:

| Property | Value / Standard | Description |
|---|---|---|
| **Canvas** | `1080x1920` @ `30 fps` | Render native 9:16 vertical. Never upscale or crop from horizontal. |
| **Duration** | `55–70 seconds` | The retention sweet-spot for YouTube Shorts, Reels, and TikTok. |
| **Characters** | Flat 2D Vectors | Deliberately simple round heads, dot eyes, dark outlines, flat shading. |
| **Sets** | Full 3D (Blender) | Warm motivated lighting, PBR wear, real atmospheric depth-of-field. |
| **The 2.5D Mix** | 2D on 3D Planes | Characters imported as planes with an *Emit/Shadeless* shader + soft contact shadow on floor. |
| **Cuts** | ~2.0s per shot | Cuts land strictly on new conceptual beats in the script. |
| **Camera** | Purposeful Moves | Subtle push-ins and slow dolly pans with clear motivation. No random drift or continuous orbit. |
| **Captions** | 1–2 words at a time | Bold white with black outline, centre-low inside safe zones, timed via Whisper word timestamps. |
| **Hook** | Title Question | *Why / How / The [Object] That [Did Something Surprising]*. |

#### Reference Breakdown Protocol (Claude Code)
Extract reference frames at 2 fps:
```bash
ffmpeg -i reference.mp4 -vf "fps=2,scale=540:-2" frames/ref-%04d.jpg
```

Then prompt Claude Code to deconstruct the format:
```markdown
Analyze reference.mp4 as a format, not as content to copy. First report its size, frame rate and duration with ffprobe. Open the frames in frames/ and look at them. Save REFERENCE.md with:
- every cut, with timestamp and frame number
- what is 2D and what is 3D in each shot
- camera move per shot (static / push-in / dolly / pan) and its direction
- caption style: words per card, position, when a card changes
- the hook line and where the twist lands
Label every value as MEASURED (read from a frame), ESTIMATED (by eye) or DECISION (my creative choice for our version). For anything uncertain, name the exact frames I should check.

Never copy characters, designs, script or story structure 1:1. End with 5 decisions for our own original episode.
```

---

### 02. Why It Doesn't Read as "AI Slop"
Most AI animation suffers from immediate viewer drop-off within 2 seconds. This format bypasses the typical "tells" via 5 pillars:
1. **Characters Are Deliberately Simple:** Nobody expects human skin realism from a minimalist cartoon character, eliminating the Uncanny Valley.
2. **Sets Are Deliberately Rich:** Warm motivated practical lighting, tactile materials, and optical depth-of-field create instant cinematic production value.
3. **Every Shot Has a Reason:** Cuts land on semantic changes in the story, not on an arbitrary metronome.
4. **Single Authentic Voice:** Recorded with genuine human breathing and pacing; immediately establishes credibility.
5. **A True Verifiable Story:** Every historical/scientific claim can be fact-checked. The viewer gains a curiosity-piquing insight they can retell.

---

## Part 2 — Studio Setup & Environment Rules

### 03. Minimal Toolchain Installation
Install only what is needed for the production:

```bash
# 1. MCP for Blender (Runs a Python socket server inside Blender 4.2+)
uvx mcp-for-blender setup
# Manual fallback:
# claude mcp add blender uvx mcp-for-blender
# uvx mcp-for-blender install-addon

# 2. Taste & Timing Engine (Disney's 12 Principles for agents)
npx skills add LottieFiles/motion-design-skill

# 3. Video Assembly Engine (Remotion AI skills)
npx skills add remotion-dev/skills

# 4. Word-Level Timestamp Extractor
pip install -U openai-whisper stable-ts
```

*Effort Setting:* Use `xhigh` effort in Claude Code for greenfield episodes, and `medium` for surgical re-renders and single-shot fixes.

---

### 04. Studio Directives (`CLAUDE.md`)
Place these non-negotiable rules in `CLAUDE.md` so every agent session adheres to the format:

```markdown
# 2.5D Shorts Studio Directives

## Format
- Canvas: 1080x1920 (9:16 vertical), 30.0 fps, 55–70 seconds duration.
- Always render at native resolution. Never upscale, scale down, or crop horizontal master.
- Flat 2D characters inside lit 3D sets. Characters NEVER receive realistic 3D surface shading.
- Cut pacing: A new shot on every new idea in the script (~1.5s to 3.0s).
- Camera: Slow push-ins or dollies with physical purpose. Zero random drifting or continuous orbit.

## Story & Fact Checking
- True stories only. Every factual claim in the script MUST have an openable link in sources.md.
- The first sentence is the hook making a promise. The final sentence pays off the hook.

## Visual Aesthetic
- Sets: One motivated key light (window/arch), warm practicals (torches, candles), HDRI fill, real depth-of-field.
- Materials have micro-scratches, dust, and physical wear. Nothing perfectly sterile.
- Characters: Flat vector color, thick dark outline, soft floor contact shadow anchoring them into the set.

## Explicitly Banned
- Centered title cards on radial gradients.
- Generic timecodes, corner watermarks, and letterbox bars.
- Dissolving/fading every element in.
- Repetitive whoosh sounds on every cut.
- Any unverified statistic or unsourced claim.

## Mandatory QA Review Loop
1. Generate contact sheet: 1 frame per second on an 8x9 grid (`ffmpeg`).
2. Generate mobile test sheet: 360px wide (`ffmpeg`).
3. Critic evaluation: Identify all issues by timestamp, isolate the 3 worst, execute scoped fix, and repeat.
```

---

## Part 3 — Scripting & Shot Listing

### 05. The 160-Word Story Budget
At natural conversational speed, 65 seconds accommodates **150 to 170 words**.

#### The Script Generation Prompt
```markdown
Find 5 true stories from history or science that fit this title pattern:
"The [object] That [did something surprising]" or "Why [thing] Always [does X]".

For each:
1. One line on the story premise.
2. Why both a 12-year-old and a 50-year-old would repeat it at dinner.
3. 2 verifiable source links.

Then write the complete script for the selected story:
- 150-170 words total, single narrator, spoken English, punchy short sentences.
- Sentence 1 is the hook and makes an intriguing promise.
- A twist lands around second 40.
- The final sentence pays off the original hook.
- Output sources.md linking every factual claim.
```

---

### 06. Converting Script to Shot List & Physics Beat Grid
Split the 160-word script into 25–35 shots. Limit the entire short to **3–5 reusable 3D sets**:

```markdown
Split script.md into a shot list. One shot per idea, 1.5-3 seconds each.
For every shot document:
- ID & exact words covered.
- Duration in seconds and frames (at 30 fps).
- SET: Which 3D set and specific camera mark.
- CAMERA: Framing + move (push-in / dolly / static) with motivation.
- CHARACTER: Who is visible, pose, and expression key from the expression sheet.
- PROP: Any hero object (must be modeled in 3D, never drawn flat).
- SOUND: Audio cue only if a physical contact or impact occurs.
```

#### Frame-Accurate Beat Timing Example (30 fps)
*Physics Rule:* A 30cm free-falling bronze ball takes $\approx 0.25\text{s}$ ($\approx 7\text{–}8$ frames at 30 fps). Avoid floaty artificial easing:

| Global Frame | Timestamp | Visual & Audio Event |
|---|---|---|
| `1215` | `40.5s` | **SHOT 18 begins:** Wide establishing shot on the seismoscope jar; nighttime, imperial court asleep. |
| `1230` | `41.0s` | Camera push-in initiates (`scale: 1.00 -> 1.06` across 60 frames). |
| `1248` | `41.6s` | The west dragon's mechanical jaw drops open. |
| `1254` | `41.8s` | The bronze ball drops into free fall. |
| `1262` | `42.1s` | **IMPACT:** Ball strikes the bronze frog's mouth. *Peak audio transient fires on this exact frame.* |
| `1266` | `42.2s` | **CUT to SHOT 19:** Close-up on the inventor; eyes snap open. |
| `1272` | `42.4s` | Subtitle card `"DROPPED"` hits 100% opacity. |
| `1290` | `43.0s` | Shot 19 hold concludes; transition to Shot 20. |

---

## Part 4 — Building 3D Environments in Blender via MCP

### 07. The 3-Pass Set Construction Protocol
`mcp-for-blender` exposes the `look` tool (viewport camera screenshots) and asset search (CC0 Poly Haven textures/HDRIs). Execute sets in 3 strict passes:

```markdown
You are building SET 2 (the imperial court) for a vertical 2.5D short in Blender through MCP.

Pass 1 — BLOCK:
Create greybox geometry for walls, throne, pillars, and floor.
Position every camera mark from shotlist.md.
Call `look` on each camera and output a multi-angle verification sheet.

Pass 2 — LIGHT:
Set one motivated key light (large arched window), warm practicals (candles, torches, fire pit), and an interior HDRI for ambient fill. No flat 3-point studio lighting.
Send rendered stills from 3 distinct cameras.

Pass 3 — DRESS:
Apply PBR materials with subtle roughness wear, tapestries/banners, carpets, and background props.
Enable Depth of Field on each camera, focused precisely where the character plane will stand.
Canvas size: 1080x1920 native. Never render square or widescreen with intent to crop.
```

---

### 08. Hero Props Are Always True 3D
Any central object the narrative revolves around (e.g., the seismoscope jar, an ancient mechanism, a telescope) must be a fully modeled 3D asset, never a flat cut-out:

```markdown
Build the hero prop: [Object Name and Historical Reference].
- Real-world physical scale.
- Bevel all sharp edges (no razor-thin digital edges).
- Weathered metal/wood shader with dirt accumulation in crevices and occlusion zones.
- Render a 6-angle turntable sheet on a neutral ground plane.
- Place at the exact designated coordinate mark in SET 2.
```

---

## Part 5 — 2.5D Character Rigging & Acting

### 09. The Cut-Out Plane Rig
Characters are flat 2D images placed inside 3D space:
1. **Import Images as Planes:** Use Blender's native add-on with an **Emit** or **Shadeless** BSDF shader. This prevents 3D scene lights from washing out the flat vector illustration.
2. **Contact Shadow:** Create a soft, semi-transparent black ellipse plane parented to the character's feet, hovering $0.5\text{mm}$ above the 3D floor geometry. This physically anchors the 2D illustration into the 3D set.
3. **SVG Replacement Parts:** Design characters modularly in SVG:
   - Body parts: `head`, `torso`, `left_arm`, `right_arm`, `legs`, `costume/hat`.
   - **Eye Variants:** `neutral`, `wide`, `narrow`, `closed`, `side-look`.
   - **Mouth Variants:** `closed`, `small-open`, `wide-open`, `frown`, `grin`.
   - **Accent Expressions:** `sweat-drop`, `blush-lines`, `question-mark`.

---

### 10. Directing Character Acting (No Idle Bouncing)
Generated 2D animation often looks cheap when characters continuously bob up and down. Authentic character animation requires **thought, anticipation, action, and hold**:

```markdown
SHOT 07 (2.1s) — Script: "the whole court laughed"
- Thought: The inventor knows he is vindicated.
- Anticipation: Eyes narrow 4 frames before physical body movement begins.
- Action: Head turns toward camera exactly on the stressed word "laughed".
- Hold: Hold the facial expression for 10 frames so the emotional beat registers.

Core Acting Directives:
- NO idle up-and-down bounce loops.
- Every head or body shift must be preceded by an eye glance or facial anticipation.
- Swap mouth shapes only on stressed phonetic syllables, not every vowel.
```

---

## Part 6 — Voiceover, Captions & Sound Design

### 11. Word-Level Captions via Whisper / stable-ts
Record an authentic human voiceover track or generate high-fidelity TTS (`en-US-AriaNeural`). Run Whisper with word-level timestamps:

```bash
whisper voice.wav --model small --word_timestamps True --output_format json --output_dir captions/
```

Feed the JSON word manifest into Remotion / CSS:
- Display **1 to 2 words per card** maximum.
- Cut cards strictly on the word's start timestamp.
- Typography: Heavy bold white sans-serif with a crisp black outline (`-webkit-text-stroke: 2px #000`), positioned centre-low inside the 9:16 safe margin.
- Do NOT animate pop-ins on every word; trigger subtle scale pops exclusively on stressed narrative keywords.

---

### 12. Audio Synchronicity & Transient Alignment
Sound must align with visual collisions down to the exact frame:
- **Audio Hierarchy:** Voiceover always sits on top (normalized to $-16$ to $-14$ LUFS). Background music ducked to $-22\text{dB}$ to $-24\text{dB}$ beneath speech.
- **Physical Foley Only:** Trigger sound effects only when a physical interaction occurs (a metal ball releases, a door thuds, a coin strikes wood).
- **Transient Alignment:** Audio files often feature a soft pre-transient breath or ramp. Inspect the audio waveform, locate the true transient peak, and offset the audio track so the peak aligns with the visual collision frame.

---

## Part 7 — The Review Loop & QA Sheet Protocol

### 13. Visual Verification Sheets (Never Re-watch Full Clips 10 Times)
Generate automated contact sheets using FFmpeg:

```bash
# 1. Contact sheet: 1 frame per second across the entire episode (8x9 grid)
ffmpeg -y -i out/episode.mp4 -vf "fps=1,scale=240:-1,tile=8x9" -frames:v 1 review/contact.png

# 2. Phone test: simulate how the video reads on mobile at 360px viewport
ffmpeg -y -i out/episode.mp4 -vf "fps=1/3,scale=360:-1,tile=6x4" -frames:v 1 review/phone.png
```

#### The Critic Review Prompt
```markdown
Open review/contact.png and review/phone.png. You did not create this. You are an uncompromising animation director.

Audit the following criteria:
1. Does every 2D character have a visible floor contact shadow?
2. Has any 2D character accidentally received realistic 3D specular highlights?
3. Does any shot exceed 3.0 seconds without introducing a new visual idea?
4. Are subtitle cards fully legible at 360px mobile scale?
5. Is every statistic or claim on screen accounted for in sources.md?

List every flaw by timestamp. Identify the 3 worst issues. Output scoped fixes.
```

#### Scoped Fix Protocol (`WHERE / PROBLEM / CHANGE / KEEP`)
Prevent agent wandering by restricting edits to 4 explicit boundaries:

```markdown
Revise SHOT 18 using shotlist.md:
- WHERE: Global frames 1248 to 1266 (seconds 41.6 to 42.2).
- PROBLEM: Bronze ball impacts frog at frame 1268 (6 frames after sound hit at 1262).
- CHANGE: Shift ball drop start to frame 1254, impact at frame 1262 (gravity ease-in, zero bounce).
- KEEP: Camera push-in velocity, cut transition at frame 1266, subtitle timing, and all other shots.

Render stills at frames 1254, 1258, 1262, and 1266. Check for continuity jumps.
```

#### Targeted Command-Line Renders in Blender
Never re-render the entire scene to check a small adjustment:
```bash
# Render single still frame at impact:
blender -b episode.blend -o //review/still_ -f 1262

# Render only the 2.5-second fix interval:
blender -b episode.blend -o //review/fix_ -s 1215 -e 1290 -a
```

---

## Part 8 — Production Packaging: The `cartoon-studio` Skill

Package this entire methodology into a reusable agent skill at `~/.claude/skills/cartoon-studio/SKILL.md` or in the workspace:

```yaml
---
name: cartoon-studio
description: Produces high-retention vertical 2.5D animated shorts (flat 2D characters inside lit 3D Blender sets) for historical, scientific, or conceptual stories.
---

# 2.5D Animated Short Pipeline

## Step-by-Step Workflow
1. PITCH: Propose 5 true stories with verifiable sources matching "The [Object] That [Action]". Wait for selection.
2. SCRIPT: Author script.md (150–170 words) and compile sources.md. Await user confirmation.
3. SHOTS: Build shotlist.md (one shot per idea, 1.5–3.0s each, 3–5 reusable sets).
4. 3D SETS: Build in Blender via MCP (BLOCK -> LIGHT -> DRESS). Output `look` sheets.
5. PROPS & CHARACTERS: 3D model hero prop. SVG character parts -> planes with Emit shader + contact shadow.
6. ACTING: Specify thought, anticipation, action, hold for each beat. Animate.
7. AUDIO & CAPTIONS: Record voiceover -> extract Whisper word timestamps -> Remotion captions -> sound design.
8. REVIEW: Generate contact.png (1 fps) + phone.png (360px) -> Critic pass -> Fix 3 worst issues -> Final render.

## Non-Negotiable Rules
- Native 1080x1920 (9:16). Never crop horizontal footage.
- True stories only. Every factual statement backed by sources.md.
- Never replicate another creator's character designs or script.
```

---

## Part 9 — Master Repository Directory

All verified open-source repositories from the Dumble 2.5D toolstack:

| Domain | Repository | Purpose |
|---|---|---|
| **Blender Control** | [`ahujasid/mcp-for-blender`](https://github.com/ahujasid/mcp-for-blender) | MCP socket interface for Claude to control Blender viewports, cameras, and assets. |
| **Claymation Reference** | [`angrypenguinpng/blender-claymation-skill`](https://github.com/angrypenguinpng/blender-claymation-skill) | Stop-motion and claymation skill for studying Blender procedural modeling. |
| **Animation Principles** | [`LottieFiles/motion-design-skill`](https://github.com/LottieFiles/motion-design-skill) | Disney's 12 basic principles codified for agent timing and easing. |
| **GSAP Web Skills** | [`greensock/gsap-skills`](https://github.com/greensock/gsap-skills) | Professional timeline and tween orchestration. |
| **Video Assembly** | [`remotion-dev/skills`](https://github.com/remotion-dev/skills) | React-based video rendering, composition, and subtitle generation. |
| **HTML Video Framework** | [`heygen-com/hyperframes`](https://github.com/heygen-com/hyperframes) | Deterministic HTML/CSS/JS rendering engine for video automation. |
| **Hand-Painted 2D** | [`JohnHeibel/ClaudeAnimationBase`](https://github.com/JohnHeibel/ClaudeAnimationBase) | p5.js and p5.brush engine supporting 31 expressive emotional character states. |
| **Opus Video Skills** | [`tuzhechen2005/opus-video-skills`](https://github.com/tuzhechen2005/opus-video-skills) | Collection of painted and kinetic video generation workflows. |
| **Audio for Agents** | [`Leonxlnx/earshot`](https://github.com/Leonxlnx/earshot) | Open-source audio listening, inspection, and procedural sound generation MCP. |
| **Word Timestamps** | [`openai/whisper`](https://github.com/openai/whisper) & [`jianfch/stable-ts`](https://github.com/jianfch/stable-ts) | Word-level speech alignment for dynamic video captioning. |
| **Film Styles in Code** | [`lemomo-ai/lemo-opuscar`](https://github.com/lemomo-ai/lemo-opuscar) | 59 programmable cinematography and film aesthetics. |
| **Video Skill Catalog** | [`zhuyansen/awesome-claude-video-skills`](https://github.com/zhuyansen/awesome-claude-video-skills) | 180 curated, graded video generation and motion skills. |
