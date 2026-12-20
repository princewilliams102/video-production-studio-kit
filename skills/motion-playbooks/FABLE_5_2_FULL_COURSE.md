# Motion Design with Fable 5.2: From One Prompt to a Finished Film
**Author / Course Creator:** Seeco ([@seeconvm](https://x.com/seeconvm))  
**Engine & Foundation:** Anthropic Claude Fable 5.2 & Claude Mythos 5.2  
**Philosophy:** Pure code execution inside Chromium + FFmpeg. Zero After Effects. Zero manual keyframing.

---

## 01. Real Receipts, Tokens & Economics

Fable 5.2 benchmarks across launch week demonstrate the economic trade-offs of code-driven animation:

| Project | Author | Specs / Run Time | Tokens & Compute | Real Cost (API Prices) |
| :--- | :--- | :--- | :--- | :--- |
| **From-Scratch 3D Game** | Felix Rieseberg | Complete models, audio, textures | 8 hours, 2.7M output, 445M cached input | **~$550** |
| **Nature Game Film** | Polinaa | 32s, 1,920 frames, 1080p @ 60fps | 30 min render (~1 fps render speed) | **$37.00** ($1.16/sec) |
| **Cathedral of Ice 3D Scene** | Community | Full Three.js 3D environment | 1h 57 min | **$81.10** |
| **MS Paint Masterpiece** | Justine Moore | 11,066 brush strokes, 261 mixed colors | 94 min, procedural song + artist statement | *(Not stated)* |
| **Roman City Overnight** | Peter Gostev | Run at effort **MAX** | Overnight unattended run | **$2,618.00** 💀 |
| **YouTube Channel Intro** | Seeco | 10s animated intro from Director's Brief | 2 min 22s | **$2.81** |
| **Vertical Reels Promo** | Seeco | 12s seamless 1080x1920 loop | ~3 min | **$3.03** |
| **3D Kids Cartoon Scene** | Seeco | 30s 3D animation | 11 min | **$9.34** |

> [!CAUTION]
> **The Max Effort Trap:** Running at `Max` effort once burned through \$2,618 overnight and in benchmark tests consumed 128,000 thinking tokens on a single visual prompt without producing an image. **Always use `/effort high` for production builds, and `/effort medium` for storyboards and stills.**

---

## 02. How the Pipeline Works

```
[ User Brief ] 
       │
       ▼
[ Fable 5.2 writes HTML/Three.js/Canvas ]
       │
       ▼
[ Headless Chromium executes window.renderAt(t) ]
       │
       ▼
[ Screen capture pipe (PNG bytes) -> FFmpeg ]
       │
       ▼
[ Automated Motion QA (freezedetect + delta graph) ]
       │
       ▼
[ Master MP4 (H.264 High, -14 LUFS, faststart) ]
```

1. Fable writes a self-contained HTML file where visual state at time $t$ is determined by a closed-form pure function.
2. Headless Chromium advances time deterministically: `renderAt(0/60)`, `renderAt(1/60)`, `renderAt(2/60)` up to $N-1$.
3. FFmpeg pipes PNG frames into an H.264 High MP4 at 60 fps.

---

## 03. Setup & Environment

* **Path 1 (Claude Web / Desktop App):** Paste prompts requesting "one self-contained HTML file I can open in Chrome." Use browser preview for rapid iteration.
* **Path 2 (Claude Code CLI - Recommended for Production):**
  ```bash
  # macOS
  brew install --cask claude-code
  brew install ffmpeg

  # Windows (PowerShell)
  irm https://claude.ai/install.ps1 | iex
  winget install Gyan.FFmpeg

  # Launch project with High effort
  mkdir motion-project && cd motion-project
  export CLAUDE_CODE_EFFORT_LEVEL=high
  claude /model fable /effort high
  ```

---

## 04. One-Liner vs. The Director's Brief

### Why One-Liners Fail
Asking for *"Make a 10-second professional intro for my YouTube channel Deep Cuts"* causes Fable to guess. Because "cuts" means blades and "deep" means oceans, it generates an aggressive movie trailer with slicing swords.

### The Universal Director's Brief Formula
```text
Make a [length]-second animated video as one HTML file I can open in Chrome. 
Everything is drawn in code: no external images, no video files. 
Do it in one go without asking questions.

WHAT: [what it is and who it is for, one clear sentence]
SIZE: [1920x1080 for wide / 1080x1920 for vertical], 60 fps. [Plays once / seamless loop]
LOOK: background [hex], text [hex], one accent [hex]. Font: [Google Fonts family].
TIMELINE:
  [0.0-1.0 s]: [exact visual event]
  [1.0-3.0 s]: [exact visual event]
  [...one line per moment until the end]
MOTION: nothing moves in a straight line at constant speed. Entrances ease out, 
exits ease in. Every bounce settles within 0.4 s.
SOUND: none (or synthesized in code).
```

---

## 05. Numbers, Not Adjectives

### The 10 Prompt Slots
1. **SUBJECT:** One distinct idea per shot.
2. **TIME:** Length in seconds, 60 fps, frame count, canvas dimensions.
3. **PALETTE:** Exact hex codes (`#FBFAF6`, `#0E0E10`, `#D97757`).
4. **TYPE:** Font family, weight, pixel size, tracking (e.g. *Archivo 800, 96px, -0.04em*).
5. **SHOTS:** Frame-by-frame event boundaries.
6. **EASING:** Mathematical curve (`cubic-bezier(0.16, 1, 0.3, 1)`).
7. **HOLDS:** Reading duration standard: **$0.3\text{ s per word} + 0.5\text{ s}$**.
8. **BANS:** Forbidden defaults (glow orbs, purple gradients, fade-in on everything).
9. **QA:** Exact timestamps to verify (`0.5, 1.8, 3.0, 4.6 s`).
10. **LOOP:** Frame $N-1$ flows into Frame 0.

### The 8 Camera Numbers (3D Cinematography)
* **Lenses:** `35 mm` for the room / wide shots, `50 mm` for action, `85 mm` for face / closeups. Shallow DOF.
* **Focus:** Dynamically tracks the hero's actual 3D depth on every frame, never a fixed distance.
* **Hero Scale:** **Hero is at least 170 px wide at 1080p** in every main shot. Measure and report numbers.
* **Cuts:** Rhythmic energy comes from cuts on the beat, never from artificial zooms or whip pans.
* **Holds:** A beautiful angle holds for an entire beat before cutting.
* **Impact:** Shake camera only on the exact impact frame; keep comedy/catastrophe locked off.
* **Text:** Fully inside frame or fully out. Never clipped.
* **Ending:** The final frame is the image. No trailing end cards.

---

## 06. Springs & Closed-Form Physics

$$\zeta = \frac{c}{2\sqrt{k \cdot m}}$$

* **$\zeta = 1.0$ (Critically Damped):** Zero overshoot. Mandatory for UI, text, cards, data.
* **$\zeta = 0.8$ (Underdamped - Subtle):** 1 small bounce. Product packaging, logos.
* **$\zeta = 0.5$ (Underdamped - Expressive):** 2 bounces. Mascots, comedy.

> [!IMPORTANT]
> **State Carryover Bug:** Never write springs that accumulate velocity ($v += a \cdot dt$). Jumping to Frame 300 will produce an altered landing. **Every spring must be a closed-form pure function of $t$.**

---

## 07. The Clock: "The Score is the Clock"

1. **`timing.json` is Master:** Every hop, cut, camera position, and sound hit is derived from one timestamp list.
2. **Audio Delay Law:** Sound lands **exactly 1 frame (16.7 ms at 60 fps)** after the visual impact.
3. **Beat Grid:** $frames\_per\_beat = \frac{fps \times 60}{BPM}$. At 120 BPM @ 60 fps = 30 frames/beat.
4. **Design Clipping Out:** Position falling elements in a plane behind characters so physical clipping is impossible by design.

---

## 08. The 15 Follow-Up Prompt Fixes

When the first render is close but needs adjustment, paste these targeted numeric directives:

| Problem Encountered | Exact Line to Paste to Fable 5.2 |
| :--- | :--- |
| **It moves too fast** | *"Slow down everything between 3 and 6 s by 30%."* |
| **It feels stiff / robotic** | *"Add a small overshoot to every landing, settle within 0.4 s on a spring damping 0.8."* |
| **It feels like a slideshow** | *"Nothing appears with a plain fade. Every element enters with a physical move."* |
| **Text is hard to read** | *"Title 30% bigger, hold it 1.5 s before anything else moves."* |
| **Ending feels dead** | *"From 8 s, keep ambient motion alive: notes float 6 px up and down on a slow sine."* |
| **Elements overlap** | *"The tagline overlaps the card at 7 s. Move the tagline 40 px right."* |
| **A color looks off** | *"Use exactly #D9541E for the accent. No other orange anywhere."* |
| **It looks cheap / flat** | *"Soft contact shadows under every shape, subtle paper grain on background."* |
| **First second is empty** | *"Frame 1 must already be moving. No empty first second."* |
| **Loop stutters at seam** | *"Render frames 0 to N-1. Frame N-1 must flow into frame 0 in pose, velocity, camera, and light."* |
| **Text cut off at border** | *"Every word fully inside the frame, at least 80 px safety margins."* |
| **Hero character is a dot** | *"He is at least 170 px wide at 1080p in every main shot. Measure and report numbers."* |
| **Hero face is blurry** | *"Focus follows his real depth on every frame. Use 85 mm for closeups."* |
| **Model stopped early** | *"Finishing work: done means the MP4 renders and all QA checks pass. Keep going."* |
| **Try a new variation** | *"Keep this file. Make a copy called v2.html and try the accent in mustard #E3A82B."* |

---

## 09. Personal Material Pipelines (PDFs, Photos & Blueprints)

Fable 5.2 excels when anchored to real external source material:
1. **The Tuscany Ruin Method:** Attach a PDF with architectural notes and site photographs. Tell Fable: *"Make a 30s video about this place, audio included. Pure JS, no external video files."*
2. **2D Blueprint to 3D Walkthrough:** Provide a 2D architectural floor plan plus room photos. Fable translates the blueprint into a 3D Three.js environment where viewers tour rooms to scale.
3. **Style Lock:** Attach 2–3 style reference images and instruct: *"Capture the visual grammar (palette, typography, camera depth), never the content."*

---

## 10. The 4 Production Prompts to Steal

### 1. Vertical "Of the Week" Post for Reels & TikTok
```text
Make a 12-second vertical video for Reels and TikTok as one HTML file I can open in Chrome. 
Everything is drawn in code: no images, no video files. Do it in one go without asking me questions. 

WHAT: a "record of the week" post for my vinyl channel "Deep Cuts". 
SIZE: 1080x1920 (vertical), 60 fps, a seamless loop: the last frame flows into the first. 
LOOK: dark brown background #1E140E with a slow warm glow, cream text #F3E7D3, one accent burnt orange #E0592A. 
Fonts from Google Fonts: a heavy condensed sans for the big words, a retro serif for the small ones. 

TIMELINE (120 BPM, one beat = 0.5 s): 
0.0-0.5 s: a vinyl record is already spinning in the top half on frame 1, no empty start. 
0.5-4.0 s: "RECORD OF THE WEEK" lands one word per beat under the record, stacked, each with a small squash. 
4.0-7.0 s: a card slides up, one line per beat: "Side B, Track 3", "Pressed in 1974", "Only 500 copies". "500" is orange and 1.5x bigger. 
7.0-9.0 s: the record speeds up for one beat and a stamp "FOUND IT" slams onto the card with a 3-frame shake. 
9.0-11.0 s: everything holds and pulses gently on every beat. 
11.0-12.0 s: the text slides out and the record returns to its exact frame-1 position, so the loop has no seam. 

MOTION: nothing moves in a straight line at constant speed. Entrances ease out, exits ease in. 
SOUND: none.
```

### 2. Video from Your Own Material (Tuscany Ruin Method)
```text
Make a 30 second video, 1920x1080, 60 fps, with sound, about [YOUR STORY, PLACE OR PRODUCT]. 
I'm attaching [style images / a PDF with notes and photos]. Use them for the look and the facts. 
Don't copy any image directly. 

STORY: [ONE SENTENCE: what happens, and what the viewer should feel at the end]. 
LOOK: [3 colors in hex, one font, one sentence about light and texture]. 

SHOTS (seconds): 
0-3 hook: [the single most striking image] 
3-10 [what we learn] 
10-20 [the turn or the surprise] 
20-27 [the payoff] 
27-30 a held final frame 

MOTION: things ease in and out, nothing moves at a constant speed, one main movement per shot. 
SOUND: made in code, no samples. Each sound lands one frame after the thing that causes it. 
Music at about [100] BPM, cuts on the beat. 

BUILD: one HTML file where every frame is a function of time. Render with Playwright, stitch with ffmpeg. 
CHECK: first write the shot list and wait for my go. Then show me one frame from each shot. 
After the render, look at a contact sheet of the whole video and fix anything that looks off.
```

### 3. Directed 3D Scene in Three.js (Exact Camera Coordinates)
```text
Make a 24 s 3D scene in three.js as one HTML file, 1920x1080, 60 fps. Everything is code, zero assets. 

SUBJECT: a capybara in a snowy Japanese hot spring at dusk. 

SHOTS (camera position and target in meters, lens in mm): 
0-5 s wide: camera (0, 2.2, 9) -> target (0, 0.6, 0), 35 mm, slow 0.2 m dolly in 
5-10 s medium: camera (2.5, 1.1, 3.5) -> target (0, 0.7, 0), 50 mm 
10-15 s close: camera (0.8, 0.9, 1.4) -> target (0, 0.8, 0), 85 mm, focus on the eyes 
15-20 s top-down: camera (0, 7, 0.1) -> target (0, 0, 0), 35 mm 
20-24 s back to wide, the last frame holds 

ACTION: [one line per second-range: what moves and when]. 
LIGHT: low sun 3200 K from the left at 12 degrees, cool 7500 K sky fill, steam lit from behind. 
QA: one still per shot before the full build; the subject is at least 300 px wide in shots 2 and 3.
```

### 4. Small 3D Game with Skeletal Animation & Self-Playtesting
```text
Make a small 3D game that runs in the browser as one HTML file, using three.js. 
The idea: [ONE SENTENCE: who the player is, what they do, how they win and how they lose]. 

Build everything yourself in code: models, textures, sound effects and music. No outside assets. 
Characters use skeletal animation. 
Before you move on, render single frames of the walk and attack cycles and check them one by one until the motion looks right. 
When it's playable, play it yourself: screenshots at the start, the middle and the end, fix what looks wrong, then play again. 
Stop when someone can play it start to finish. Tell me what you'd improve next, but don't do it yet.
```
