# The Fable 5.2 Motion Playbook: One Prompt, One Film
**Author / Originator:** Florence ([@flxrnc](https://x.com/flxrnc))  
**Model & Engine:** Anthropic Claude Fable 5.2 & Claude Mythos 5.2  
**Philosophy:** Browser-first, code-driven motion design. No After Effects. One HTML file, a browser, and a prompt.

---

## Executive Summary & Architecture

Claude Fable 5.2 introduces a paradigm shift in visual and motion engineering: **designing 3D, hardware, and motion entirely through pure code execution**.

Instead of heavy compositing software or fragile video generation models that hallucinate frames, Fable 5.2 builds animated films as deterministic WebGL/Three.js or GSAP applications executed inside headless Chromium on the GPU. Every frame is a pure, seeded, closed-form mathematical function of time $t$:
$$frame(t) = f(t)$$

```
                                      ┌────────────────────────────────────────┐
                                      │              timing.json               │
                                      │        "The Score is the Clock"        │
                                      └──────────────────┬─────────────────────┘
                                                         │
                                    ┌────────────────────┴────────────────────┐
                                    ▼                                         ▼
                     ┌─────────────────────────────┐           ┌─────────────────────────────┐
                     │         Picture (t)         │           │         Audio (t + Δ)       │
                     │  Closed-Form Function of t  │           │  Impact Sound: t + 1 frame  │
                     │  No accumulated state       │           │  (16.7 ms at 60 fps)        │
                     └──────────────┬──────────────┘           └──────────────┬──────────────┘
                                    │                                         │
                                    ▼                                         ▼
                     ┌─────────────────────────────┐           ┌─────────────────────────────┐
                     │      window.renderAt(t)     │           │       Loudness / EBU        │
                     │   Playwright GPU Pipe       │           │  -14 LUFS, True Peak <= -2dB│
                     │   Frames 0 to (N-1)         │           │  Post-AAC Verification      │
                     └──────────────┬──────────────┘           └──────────────┬──────────────┘
                                    │                                         │
                                    └────────────────────┬────────────────────┘
                                                         ▼
                                       ┌───────────────────────────────────┐
                                       │         Automated Motion QA       │
                                       │    - ffmpeg freezedetect          │
                                       │    - Frame delta motion graph     │
                                       │    - Seam check (f[N-1] -> f[0])  │
                                       │    - Seek determinism (f[300])    │
                                       │    - Hero width >= 170px          │
                                       └─────────────────┬─────────────────┘
                                                         ▼
                                       ┌───────────────────────────────────┐
                                       │        Final Master MP4 / X       │
                                       └───────────────────────────────────┘
```

---

## The 6-Step Production Workflow

### Step 1. Model & Effort Calibration
* **Engine:** Claude Fable 5.2 (Claude Code v2.1.321+).
* **Effort Setting:** Run **`High`**, never `Max`.
  * In Claude Code CLI: `/effort high` or set environment variable:
    ```bash
    export CLAUDE_CODE_EFFORT_LEVEL=high
    ```
* **Mid-Conversation Strategy:**
  1. `/effort medium` for storyboards, layout stills, and concept discussion.
  2. `/effort high` right before triggering the build.

### Step 2. The Universal Deterministic Render Contract
Every animated HTML document (`film.html`) must expose this exact JavaScript interface:

```javascript
// Universal Deterministic Render Contract
window.renderAt = (t) => {
    // Pure function of time t (in seconds)
    // ZERO clocks, ZERO Math.random(), ZERO accumulated state across frames
    updateEverythingFrom(t);
    renderer.render(scene, camera);
};

// Auto-detect live interactive preview vs. headless frame capture
const live = !new URLSearchParams(location.search).has("render");
if (live) {
    renderer.setAnimationLoop(ms => renderAt((ms / 1000) % DURATION));
}

// Ready gate: Signal readiness ONLY after models, textures, and fonts are 100% loaded
window.__ready = true;
```

### Step 3. The "10 Pebbles" Prompt Architecture
Never feed adjectives to the model. Construct prompts using the 10 structural pebbles:

| Pebble | Requirement | Concrete Standard / Example |
| :--- | :--- | :--- |
| **1. SUBJECT** | Single clear idea per shot | *"A small orange mascot hops up four crates of rising height and back down."* |
| **2. TIME** | Explicit duration, frame rate, BPM | `1920x1080`, `60 fps`, `8.0 s` = 480 frames. `120 BPM` (30 frames/beat). |
| **3. PALETTE** | Exact hexadecimal color codes | Background `#FBFAF6`, Ink `#0E0E10`, Mascot accent `#D97757`. |
| **4. TYPE** | Font family, weight, tracking | *Inter 800*, *Bahnschrift Bold*, *Consolas 24px*. |
| **5. MOTION** | Closed-form math, squash/stretch | Crouch `1.2 x 0.75`, takeoff `0.85 x 1.28`, landing `1.25 x 0.75` (volume kept). |
| **6. SPRINGS** | Exact damping ratio ($\zeta$) | $\zeta = 1.0$ (no overshoot), $\zeta = 0.8$ (1 bounce), $\zeta = 0.5$ (2 bounces). |
| **7. CAMERA** | Focal length, aperture, focal tracking | `50 mm f/2.8`, shallow DOF, focus tracks subject depth. Hero width $\ge 170\text{ px}$. |
| **8. BANS** | Explicitly forbidden AI defaults | Glow orbs, purple gradients, whip pans, zoom transitions, on-screen text. |
| **9. CONTRACT** | Deterministic API implementation | Implement `window.renderAt(t)` and `window.__ready = true`. |
| **10. LOOP & QA**| Frame seam & verification stamps | Frame $N-1$ flows into Frame 0. Stills at exact timestamps. Cold seek test. |

### Step 4. Headless GPU Frame-by-Frame Rendering
Never screen record a live browser. Record frame-by-frame via Playwright directly into FFmpeg `stdin`:

```python
# Headless GPU Renderer: libraries-and-tools/fable_render.py
import asyncio, subprocess, sys, platform
import imageio_ffmpeg
from playwright.async_api import async_playwright

URL = "http://127.0.0.1:8000/film.html?render=1"
SECS, FPS, W, H = 8, 60, 1920, 1080

# Select GPU backend based on operating system
if platform.system() == "Darwin":
    GPU = ["--enable-gpu", "--ignore-gpu-blocklist", "--use-angle=metal"]
else:
    GPU = ["--enable-gpu", "--ignore-gpu-blocklist", "--use-angle=d3d11"]

async def main():
    ff = subprocess.Popen([
        imageio_ffmpeg.get_ffmpeg_exe(), "-y",
        "-f", "image2pipe", "-r", str(FPS), "-i", "-",
        "-c:v", "libx264", "-preset", "slow", "-crf", "16",
        "-pix_fmt", "yuv420p", "-movflags", "+faststart", "film.mp4"
    ], stdin=subprocess.PIPE)

    async with async_playwright() as p:
        browser = await p.chromium.launch(args=GPU)
        page = await browser.new_page(viewport={"width": W, "height": H})
        await page.goto(URL)
        await page.wait_for_function("window.__ready === true")

        # Crucial: render frames 0 to N-1 (NEVER frame N!)
        for i in range(SECS * FPS):
            await page.evaluate(f"window.renderAt({i / FPS})")
            ff.stdin.write(await page.screenshot(type="png"))

        await browser.close()
    ff.stdin.close()
    ff.wait()

asyncio.run(main())
```

### Step 5. Automated Motion QA
Run programmatic motion verification before inspecting by eye:
```bash
# 1. Detect unintentional freeze frames
ffmpeg -i film.mp4 -vf freezedetect=n=-60dB:d=0.5 -map 0:v:0 -f null -
```
```python
# 2. Motion graph delta check (flags flatlines > 30 frames with mean change < 0.5)
import imageio.v3 as iio, numpy as np

prev, still = None, 0
for i, frame in enumerate(iio.imiter("film.mp4")):
    gray = frame.mean(axis=2)
    if prev is not None:
        change = np.abs(gray - prev).mean()
        still = still + 1 if change < 0.5 else 0
        if still == 30:
            print(f"CRITICAL: Frozen motion detected from {(i - 30) / 60:.2f} s")
    prev = gray
```

### Step 6. Export for Social Platforms (X / Twitter / Web)
```bash
# Video master export
ffmpeg -i film.mp4 -c:v libx264 -profile:v high -pix_fmt yuv420p -r 60 -crf 18 \
       -c:a aac -b:a 192k -movflags +faststart film_x.mp4

# Loudness and True Peak verification (MUST measure POST-AAC encode)
ffmpeg -i film_x.mp4 -af ebur128=peak=true -f null -
```
* **Loudness Standard:** Integrated **`-14 LUFS`**, True Peak **$\le -2.0\text{ dBTP}$**.
* **Sound Alignment Rule:** Every sound hit lands **exactly 1 frame (16.7 ms at 60 fps)** after the visual impact. The eye registers the hit first; the ear confirms it.

---

## The 9 Hard Lessons

### 1. Effort: High Beats Max
* **The Tortoise and the Hare Principle:** High moves steadily; Max overthinks.
* Benchmarks show Max often burns all 128,000 thinking tokens and times out without generating an image.
* **Cost Comparison:**
  * **Low ($3.10):** Renaming, trivial color swaps, asset path fixes.
  * **Medium ($3.80):** Storyboards, layout stills, shot review.
  * **High ($9.08):** Full from-scratch production, complex 3D scenes, long unattended builds.
  * **Xhigh ($14.83):** Reserved only when High measurably fell short on geometry/physics.
  * **Max ($26.54):** Almost never suitable for visual/motion workflows.

### 2. Numbers: Replace Every Adjective
Fable 5.2 cannot parse "premium" or "cinematic". It executes numbers:

| Vague Adjective | What the AI Defaults To | The Mathematical Specification |
| :--- | :--- | :--- |
| **"Premium"** | Generic shiny plastic | `roughness 0.38, clearcoat 0.35` |
| **"Cool"** | Deep blue tint wash | `key 3200 K, rim 7500 K` |
| **"Modern"** | Continuous slow zoom-in | `35 mm, f/2.8, cut on the beat` |
| **"Smooth"** | Slow default ease-in-out | `cubic-bezier(0.16, 1, 0.3, 1)` |
| **"Bouncy"** | Erratic uncontrolled overshoot | `spring, damping ratio 0.5, 2 bounces` |
| **"Fast cuts"** | Random cuts every second | `cut on the beat: frames per beat = fps * 60 / BPM` |

### 3. Springs: One Number Decides the Landing
The physics of any landing is governed by the damping ratio $\zeta$:
$$\zeta = \frac{c}{2\sqrt{k \cdot m}}$$

* **$\zeta = 1.0$ (Critically Damped):** Zero overshoot. Mandatory for UI, text, cards, typography, data visualization.
* **$\zeta = 0.8$ (Underdamped - Subtle):** Exactly one small bounce (7% rebound). Used for products, packaging, logos, device drops.
* **$\zeta = 0.5$ (Underdamped - Expressive):** Two bounces (24% rebound). Used for characters, mascots, comedic motion.

#### Animation Timing Presets:
* **Ease-in:** `cubic-bezier(0.16, 1, 0.3, 1)`
* **Ease-out:** `cubic-bezier(0.7, 0, 0.84, 0)` (40% to 50% shorter duration than entrance)
* **Pop:** `cubic-bezier(0.34, 1.56, 0.64, 1)`
* **UI Feedback:** 100 to 200 ms
* **Hero Reveal:** 600 to 900 ms
* **Stagger:** Letters: 1 frame (16.7 ms), Words: 60 to 120 ms, List items: 40 to 80 ms.
* **Overlap:** Next motion begins when preceding motion reaches 30% to 50% completion.
* **Squash & Stretch (Volume Constant):** Crouch `1.2 x 0.75`, Takeoff `0.85 x 1.28`, Landing `1.25 x 0.75`.
* **Follow-through:** Arms lag by 4 frames; tails/ties lag by 6 frames.
* **State Rule:** Never accumulate state ($v += a \cdot dt$). All springs must be evaluated in closed form at $t$.

### 4. Motion QA: Stills Lie, Measure Motion
Models checking static images will happily pass a completely frozen video.
* **Mandatory QA Block:** Include this in every motion prompt:
  ```markdown
  QA before you say done:
  - Stills at listed timestamps AND a contact sheet every 0.25 s (pose, spacing, contact).
  - Measure hero width in pixels per shot: < 170 px at 1080p is a critical bug.
  - Run freezedetect on a 30 fps draft. Any freeze not explicitly requested is a bug.
  - Plot frame-to-frame change delta; every planned beat must register as a peak.
  - Seam check: Frame N-1 and Frame 0 must differ by less than one normal frame step.
  - Seek check: Cold frame 300 must be pixel-identical to frame 300 rendered sequentially.
  - Report each check with its numerical value, never "looks good".
  ```
* **Design clipping out:** Place falling objects in planes physically behind characters so clipping is impossible by construction.

### 5. Finishing: Write the Timing First, Define "Done"
* **The Score is the Clock:** Author `timing.json` before touching animation. Every hop, key press, camera move, and cut is read from this file.
* **The Sound Offset:** Sound hits land **1 frame after** the visual impact.
* **Anti-Early-Stop Prompting:**
  ```markdown
  Finishing work: This film is done ONLY when the full-length MP4 renders, every QA 
  check passes with its numerical value, and NOTES.md lists what changed. 
  Until then, keep going: a failed render, timeout, missing font, or locked file is 
  an ordinary obstacle—fix it and continue. Do not stop to ask if you should continue. 
  Stop only for a real blocker you cannot fix (a missing external asset), and state 
  exactly what you need.
  ```

### 6. Prompt Style: Fewer, Better Rules
* Do not yell ("NEVER", "YOU MUST").
* Clearly grant autonomous ownership:
  ```markdown
  This film is yours: what it shows and how it is built are your call, and you will 
  keep building on it. Approved without asking: rendering drafts, writing QA scripts, 
  changing camera, light, and timing inside the brief. Ask first only before changing 
  story beats or total length.
  ```

### 7. Blender: Scripted Costume & Character Pipeline
Fable 5.2 drives Blender headlessly without GUI interaction:
```bash
blender -b --factory-startup -P costume.py
```
* Author modular clothing/props relative to the rest pose of the master character (`clawd.glb`).
* Export one GLB and an ES module helper (`loadCostume`, `wearCostume`, `setPose`).
* Render turnaround sheets (Front, 3/4, Side, Back) and review at **phone size** (360px viewport).

### 8. Agent Teams: Separation of Builder and Reviewer
* **The Reviewer must NOT be the Builder:** The agent evaluating motion must have clean context and an explicit mission to break the build.
* **Limit concurrent processes:** Specify numeric constraints (e.g., *"At most 2 render processes running concurrently; at most 3 revisions per shot before locking"*).

### 9. Limits & Quotas: Keep the Goose Alive
* Keep prompt caches warm (98% cache hit rate when working in a single persistent session).
* Fix framing, focal length, and character scale on static screenshots **before** running multi-minute video renders.
* Pin cheaper models (Sonnet / Flash) for routine file preparation; invoke Fable / Pro only for creative orchestration and math execution.

---

## The 6 Master Loop Prompts (Copy-Ready)

### 1. In the Hall of the Mountain King (The Concert Grand)
```text
MUSIC: one list of notes is the master clock: every hop, key press, bar and cut is computed from it. Grieg, In the Hall of the Mountain King (1875, public domain), arranged for one piano, 4/4. Tempo ramps linearly inside each section, 172 bpm at the start, 284 at the peak: the tempo IS the story. 

BEATS: a tiny pianist has to stomp a piece on a colossal grand, the notes fall faster than one Clawd can run, help flies out of the piano, and then the crowd shouts encore. Every note = one closed-form hop whose landing frame is the note's time; the key goes down under him; squash on landing, lean into travel, legs run. Something new every 2-4 s. 

FALLING NOTES: glowing rounded bars falling out of the dark at a constant 10 m/s. Bar length = duration x speed. They land in a plane at the BACK of the keys, so they can never touch a Clawd. A bar lands 5 frames before the foot. 

FORMAT: one self-contained HTML file, three.js, 1920x1080, 60 fps, 39.18 s = 2351 frames, a seamless loop: the last frame flows into frame 0 (pose, velocity, bar height, camera, light). Every frame is a pure seeded function of the frame number, so any frame can be drawn alone.
```

### 2. The Tortoise & The Hare (High vs. Max Race)
```text
Two Clawds race across a desk at golden hour: HIGH trots to the ribbon while MAX thinks so hard his thought bubble carries him away. 

10.0 s seamless loop, 1920x1080, 60 fps (600 frames), 120 BPM, beat = 0.5 s. Walnut desk, 2 paper lanes, 5 pencils on erasers as hurdles, red ribbon #B5162B between a cream #E9E2D3 and a teal #1D5961 mug. Sun #FFBD7E at 17 degrees. Clawd #D97757 measured on lit pixels per shot. Bibs in Bahnschrift Bold: "HIGH", "MAX". 

0.00-0.75 s (f0-45): both crouch at squash 0.90, bouncing on each beat. 
0.75 s (f45): starter pistol flash. HIGH trots at 1.8 m/s, 4 steps per second, hopping 0.55 m over a pencil on every beat from 2.5 s (f150) to 6.5 s (f390). 
MAX sits at 1.2 s (f72), squash 0.80. His bubble springs in at 1.62 s (damping 0.45), "thinking 32K..." in Segoe UI Semibold, swells at 4.0 s (64K) and 6.0 s (128K), ratio 0.35. 
6.05-6.6 s: it lifts him 0.45 m, wobbles at 31 rad/s. 
7.0 s (f420): POP, he falls at 22 m/s2 onto his bottom at 7.3 s (f438), squash 0.76, spiral eyes. 
8.0 s (f480): HIGH breaks the ribbon, star eyes, confetti from both mugs. 

35/50 mm lenses, 7 shots, focus follows the subject, 16 subframes, 0.45 shutter. Banned: logos, handles, zooms, whip pans, Clawd under 170 px wide.
```

### 3. The Crow & The Pitcher (Numbers Over Adjectives)
```text
Make a 10 s seamless loop where Clawd plays the crow from the fable, and every pebble he drops is a number. 

1920x1080, 60 fps, 600 frames, three.js, renderAt(t) pure in t. Oak kitchen table, 3200 K window light. A 22 cm glass pitcher (Fresnel alpha 0.035 to 0.55; water with real transmission, ior 1.333, tint #86CFD6) holds 5.2 cm of water. Clawd #D97757, 12 cm tall, on 4 books at the rim: tiptoe, peering in, sad until 1.4 s, eureka at 1.42 s. 

Beside him a wooden chute with 5 slate pebbles painted in Inter 800, #F4ECDC: 0.38, 3200 K, 35 mm, 0.5, 60 fps. 72 bpm. He taps one per beat with his nub; it flips, hangs 0.08 s facing the lens, plunks on beats 3 to 7 (2.50, 3.33, 4.17, 5.00, 5.83 s). Each plunk lifts the water one step on a spring (damping 0.42, 15 rad/s) with ripples and a rising marimba note F5 A5 C6 E6 G6. 

Rim at 5.83 s: star eyes, 2 cm hop. 6.9 to 7.9 s he leans in and sips (squash 0.975 to 1.025 at 3.2 Hz, blush), bliss at 8.0 s. 8.55 to 9.55 s the water drains, pebbles pop back. Lenses 50, 85, 40, 35, 70 mm, f/8 to f/14, cuts on action, 16 subframes, 0.45 shutter. Banned: zooms, whip pans, logos, any text except the five numbers.
```

### 4. Three Pedestals (Damping Ratios 1.0, 0.8, 0.5)
```text
Three identical drops, three damping ratios, three completely different landings. 

10.0 s seamless loop, 1920x1080, 60 fps. Three Clawds (#D97757) on cream plinths (#D9CDB8) painted "1.0", "0.8", "0.5" in navy #1F2B48 Arial Black, teal wall #3A6064, a slate chalkboard #1D2723 behind each. 

0.00 s: all three already falling from a 1.7 m apex, gravity 14 m/s2, touching down together on frame 14. Each contact drives a squash spring, omega 24 rad/s, damping ratio = the label, 0.033 squash per m/s of impact (1.0 bottoms at 0.77, 0.5 at 0.66). Rebounds keep 0 / 7 / 24 percent of height: 1.0 lands dead still (stern), 0.8 hops once 12 cm (pleased), 0.5 hops 41, 10, 2.4 cm with a +-0.11 rad roll (giggling). Orange chalk #F39C62 plots each height over 4.46 s. 

2.45 s they look at each other. 3.45 s 0.5 adds a 10 cm hop. 4.75 s 1.0 jumps 35 cm, lands dead. 5.55 s 0.8 gets one 2 cm tick. 6.45 s 0.5 jumps 80 cm, three bounces. 7.86 s a felt eraser wipes the boards. 9.25 s all crouch 15 percent and launch back to the apex. 

Lenses 35/50/85 mm, cuts at 2.35, 3.30, 4.45, 6.15, 7.70 s, 0.45 shutter. Every contact plays a marimba note: 1.0 C3, 0.8 E4-G4, 0.5 C5-E5-G5-C6. Banned: "bouncy", "natural", easing presets, zooms, extra text.
```

### 5. Inspector Clawd (The Boy Who Cried Done)
```text
Clawd stamps six photos DONE, presses PLAY, and the film is frozen. 

10.0 s seamless loop, 1920x1080, 60 fps, three.js, every pose a pure function of t. Dark screening room: teal walls #1B2C31, burgundy carpet, velvet curtains #7C1624, sconces #FFB46B. Clawd #D97757, 0.955 m tall. 

0.00-2.44 s, 40 mm f/2.8: Clawd side-eyes the lens and jabs a rubber stamp sideways into a corkboard of 6 polaroids (2 columns x 3 rows) without looking. Hits at 0.28, 0.50, 0.72 s, a hop, then 1.22, 1.44, 1.66 s. Each hit: squash 0.95, up to 8 mm camera shake, the polaroid swings on its pin (damping ratio 0.16). DONE in Inter 800, ink #DF1D30, rolled -7 to +3 degrees. 
1.13-1.80 s: 70 mm insert. 1.84 s: chin up, eyes closed. 
2.98 s: he stamps the red PLAY dome. The screen shows a tiny Clawd stuck mid-jump; below, a motion graph flat-lines red and FROZEN blinks at 2.6 Hz. 
4.86 s, 56 mm: tiny eyes, sweat at 5.02 s, gulp squash 0.90 at 5.42 s. 
6.30-6.68 s: he pulls a chrome lever, knob locked to his nub tip, ease-in power 1.6, clunk (damping 0.2). 
6.74 s: green bumps, the tiny Clawd jumps every 0.9 s. 
7.30 s relief, 9.02 s sheepish glance into the lens, blush 0.9. Hard cut to frame 0. 

Banned: zooms, whip pans, logos, any words besides DONE, PLAY, FROZEN.
```

### 6. The Ant & The Grasshopper (The Score is the Clock)
```text
Write the timing first, then animate: a 10.0 s seamless loop where the one who reads the score wins. 

A varnished stage, velvet curtain #5A1428, split by two spotlights. A giant walnut metronome (1.75 m, swing 0.42 rad) on the dividing line clicks every 0.5 s (120 BPM, 30 frames), its tip flashing #FFB347. Two Clawds, body #D97757, 0.95 m tall. 

Left, the Grasshopper improvises: six hops landing 5, 7, 9, 13, 17, 17 frames after the clicks, the last a stumble (tilt 0.3 rad, decay 3.4/s), then dizzy, then sad. At 5.0 s snow falls on his side only, his light cools to #C4D2FF, he hugs himself and shivers (19 Hz, 7 mm) under a growing snow cap. 

Right, the Ant pushes a paper roll at 0.58 s; it unrolls 3.2 m in 0.85 s. His five hops land exactly on the clicks at 3.5 to 5.5 s, each on a note that turns gold, playing C E G A C. He bows at 8.0 s in warm #FFD9A0 light, then leaps back with a full spin and lands on the downbeat at 10.0 = 0. 

Landing squash 0.15, stumble 0.26, damping ratio 0.45. Lenses 35, 50, 85 mm, cuts only, shallow DOF. Every sound one frame after its picture. Banned: on-screen words, whip pans, zooms, hard cuts inside a hop, grey orange, flakes on the right.
```

---

## When It Goes Wrong: Diagnostics & Troubleshooting Matrix

| Symptom / Failure | Root Cause | Exact Prompt / Fix Injection |
| :--- | :--- | :--- |
| **Model stopped and asked to continue** | Turn hit soft limit at low/medium effort | *"Finishing work: done means the MP4 renders and every QA check passes with its number. Keep going."* |
| **Model thought for minutes, drew nothing** | Effort set to `Max`, token exhaustion | Switch `/effort high`. Do not use Max for visuals. |
| **Hero character is a dot in the distance** | Framing defaults to wide room view | *"He is at least 170 px wide at 1080p in every main shot. Measure it per shot and report the numbers."* |
| **Character's face is soft / blurry** | Fixed camera focal depth | *"Focus follows his real depth on every frame. Use 85 mm for closeups."* |
| **Graphics frozen, QA checks falsely passed** | Agent checked static stills, not motion | *"Run freezedetect on a 30 fps draft and plot change per second. Fix every freeze I did not ask for."* |
| **Audio feels disconnected or out of sync** | Hand-timed audio or simultaneous triggers | *"Every sound hit is read from timing.json and lands exactly 1 frame (16.7 ms at 60 fps) after its picture event."* |
| **Loop stutters or hiccups at seam** | Frame $N$ rendered instead of $N-1$ | *"Render frames 0 to N-1. Frame N-1 must flow into frame 0 in pose, velocity, camera, and light."* |
| **Landings differ between preview and render** | Accumulated state ($v += a \cdot dt$) | *"Every spring and motion is a closed-form function of t. No state carried between frames."* |
| **Geometry clips through each other** | Collision handled via physics solver | Design clipping out: *"The notes fall in a plane behind the keys; they can never touch him."* |
| **Camera zooms frantically to fake energy** | Default AI cinematic style | *"No zooms. Cut on the beat; a beautiful angle holds for a whole beat."* |
| **Text cut off at screen borders** | Unconstrained layout | *"Every word is fully in frame or fully out. Never half cut."* |
| **Unwanted labels or subheaders appear** | AI hallucinating UI ornamentation | *"Only the text listed here appears on screen. Nothing else."* |
| **Purple gradients, glow orbs, lens flares** | Default AI creative bias | Name them in the `BANS` line: *"Banned: glow orbs, purple gradients, lens flares, vignette."* |
