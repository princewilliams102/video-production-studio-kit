# Claude Opus 5.5 Motion Design: The Complete Playbook
**Author / Originator:** Clayo ([@0xclayo](https://x.com/0xclayo))  
**Model & Engine:** Anthropic Claude Opus 5.5 (Claude 5.5 family)  
**Core Thesis:** Opus 5.5 does not output videos or MP4 files directly. It writes programs that draw every frame. A browser executes that code frame-by-frame, and FFmpeg encodes the frames into video. Quality depends entirely on:
1. **The decisions you hand it** (unspecified lines default to generic "AI slop").
2. **The critique loop you let it run** (giving the model eyes to inspect contact sheets and strips before final render).

---

## The 12 Golden Rules

| # | Rule | Why It Matters |
| :--- | :--- | :--- |
| **1** | **Ask for a program that draws frames, not "a video"** | Opus outputs code, not pixels. Code makes every frame reproducible and editable. |
| **2** | **Every frame must be a pure function of time: `seek(t)`** | Same frame on every render. Fix frame 84 without touching or re-rolling the rest. |
| **3** | **Replace adjectives with numbers** | *"Premium"* is a blank check. Opus fills blank checks with its defaults. |
| **4** | **Ban the defaults by name** | *"Avoid generic AI look"* just swaps one default for another. Name the exact patterns to ban. |
| **5** | **Give it a reference** | One frame, a video, or an image library. It steals the grammar (pacing, type, transitions), never content. |
| **6** | **Name engine and canvas in the first line** | Left alone, Opus writes one HTML file. Changing canvas or engine later requires a full rewrite. |
| **7** | **Count in frames and cut on beats** | 120 BPM at 30 fps is exactly 15 frames per beat. Whole integers = zero sync drift. |
| **8** | **Use springs, not linear moves** | Damping ratio 0.7–0.85 feels premium. Linear motion instantly looks like a computer render. |
| **9** | **One hero move per shot** | Everything else waits, dims, or holds still. Never animate multiple heroes simultaneously. |
| **10**| **Render stills and inspect before the full render** | A contact sheet and phone-size test turn the first draft into a polished third draft. |
| **11**| **Write follow-ups in frames, not feelings** | *"Frame 84 peaks 2 frames late"* is mathematically fixable. *"Make it pop"* is a guess. |
| **12**| **For loops, render frames 0 to N-1, never N** | Frame $N$ is Frame 0. Showing both creates a visible stutter/hiccup at the loop seam. |

---

## Part 1. The 4 Execution Routes

```
                          ┌─────────────────────────────────────┐
                          │         User Creative Brief         │
                          └──────────────────┬──────────────────┘
                                             │
             ┌───────────────────┬───────────┴───────────┬───────────────────┐
             ▼                   ▼                       ▼                   ▼
      Route A: Code       Route B: Framework      Route C: Hybrid      Route D: Footage
      HTML/Canvas/SVG      Remotion/HyperFrames     Diffusion + Code     Edits & B-Roll
    (Loops < 15s, 3D)     (Series, > 30s apps)    (Complex Characters)  (Demos, Talks)
```

| Route | Architecture | Best For | Caveat |
| :--- | :--- | :--- | :--- |
| **A · Code-Drawn** | Canvas 2D, SVG, WebGL, Three.js in 1 self-contained HTML file | Loops $< 15\text{ s}$, kinetic type, UI morphs, 3D | Becomes unwieldy $> 1\text{ min}$. You own render script. |
| **B · Framework** | Remotion (React) or HyperFrames (HTML + GSAP) via CLI | Product series, data-driven video, long films $> 30\text{ s}$ | Requires install. Name explicitly in line 1. |
| **C · Mixed Pipeline** | Video/image API diffusion base + code overlay/trace | Organic characters, real physics, fluid simulation | Needs API budget. Visual consistency lives in code. |
| **D · Footage Edit** | Code-driven cuts, kinetic captions, B-roll over raw footage | Product demos, founder walkthroughs, talking heads | Opus can't hear; supply timestamped transcript. |

---

## Part 2. The Prompt Ladder (L1 to L4)

* **L1 · The One-Liner (~150 chars, 15–50 min):**
  * *Purpose:* Test setup and verify pipeline.
  * *Prompt:*
    ```text
    Make a 15-second motion graphics showreel, 1080x1080, 60 fps, one HTML file. 
    Warm off-white #F4F1EA, near-black #141413, one accent #D97757. A new technique 
    every 2 seconds, cuts on a 120 BPM grid. Banned: gradients, glow, particles, 
    text in the corners, everything fading in. Show me one still per shot before 
    the full render. Go all out.
    ```

* **L2 · The Brand Reel (~350 chars, 30–45 min):**
  * *Purpose:* Quick, authoritative product launch video using real assets.
  * *Prompt:*
    ```text
    GOAL: a 20-second launch film for [PRODUCT] ([URL]) that makes [AUDIENCE] want to try it. 
    ASSETS: open the site with Playwright, screenshot the real UI, grab the real logo, 
    colors and fonts. Save everything to ./assets and list it before you animate. 
    Never redraw the product UI from memory. Crop and animate the real screenshots. 
    STORY (one beat each, 2-4 s): 
    1. Hook: the problem in 5 words or fewer, huge kinetic type. 
    2. The product appears and assembles itself piece by piece. 
    3. Three features, each one a real cursor action in the UI. 
    4. One number that proves it works: [METRIC]. 
    5. Logo lockup + [CTA]. 
    LOOK: brand colors only, one accent, [FONT]. 
    Banned: gradients, glow, particles, everything fading in, text in the corners. 
    SOUND: original 120 BPM track synthesized in code. Clicks and whooshes on the beats. 
    FORMAT: 1080x1920 first, then 1080x1080 and 1920x1080 from the same timeline. 
    QA: show me a contact sheet (one frame per beat) before the full render.
    ```

* **L3 · The State Spec (1.5k–3k chars, 1–2 hours):**
  * *Purpose:* Continuous UI morphs and technical product loops with zero cuts.
  * *Template:*
    ```html
    <goal>
    A 16-second product loop for [PRODUCT] that makes [AUDIENCE] understand [ONE IDEA].
    </goal>
    <inputs>
    Before writing code, ask me for: the 8-12 UI states that tell the story, 
    the real data shown in each one, brand colors (hex) and fonts, one accent, 
    and a track near 120 BPM if I have one.
    </inputs>
    <direction>
    One container that never cuts. Each state is the same element changing size, 
    radius and fill while its content swaps behind a 4-frame blur. A cursor causes 
    every change with a real click, drag or keystroke. Warm neutral canvas. 
    Springs at damping ratio 0.8 for UI, 1.0 for text.
    </direction>
    <states>
    120 BPM at 30 fps = 15 frames per beat. 8 bars = 32 beats = 480 frames.
    Bar 1: logo -> pill button
    Bar 2: button -> email field (typed)
    Bar 3: field -> loader
    Bar 4: loader -> success check
    Bar 5: check -> dashboard card
    Bar 6: card -> chart draws itself
    Bar 7: chart -> command palette
    Bar 8: palette -> toast -> logo (frame 479 flows into frame 0)
    </states>
    <build>
    1. One HTML file, one <canvas>, window.seek(t). No CSS transitions, no timers, 
       no state carried between frames.
    2. Closed-form springs only. A value with several targets = sum of one spring per change.
    3. Text inside a morphing container enters 4 frames after morph starts and leaves 4 frames before next.
    4. State changes land on beats. Bigger changes land on downbeats (every 4th beat).
    </build>
    <bans>
    Gradients on UI, glow, particles, bouncy easing on text, anything static for more than one beat.
    </bans>
    <qa>
    Show me the state list on the beat grid before any code. Then render one still 
    per bar as a contact sheet, score it, fix the 3 worst problems, and only then do the full render.
    </qa>
    ```

* **L4 · The Director's Brief (9.5k–19k chars, 6–12 hours autonomous):**
  * *Purpose:* Complete multi-scene films, character animation, and narrative music videos. Full template in Section 11.

---

## Part 3. Inside Opus's Head: The Default AI Look & Adjective Translator

If a parameter is omitted, Opus defaults to the generic AI aesthetic. Ban these defaults explicitly:

```text
BANNED: centered title on a gradient; purple or blue gradients; glow, bloom, 
lens flares; decorative floating particles; everything fading in at once; 
fade-and-slide-up on every element; text or frame borders in the corners; 
turntable spins; linear moves; white flash transitions.
```

### The Adjective-to-Math Translator

| Adjective | AI Default Failure | Precise Mathematical Instruction |
| :--- | :--- | :--- |
| **"Premium"** | Shiny gradient & bloom | Entrances on `ease-out-quint` ($600–800\text{ ms}$). Springs at damping ratio $0.8$, zero overshoot on text. Margins $\ge 8\%$. |
| **"Snappy"** | Fast linear jump | UI moves $150–250\text{ ms}$. Springs at stiffness 320, damping 30 ($\zeta = 0.84$). Stagger $30\text{ ms}$. |
| **"Playful"** | Uncontrolled cartoon bounce | Springs at damping ratio $0.45–0.55$ ($15–20\%$ overshoot) on position/scale only. Squash/stretch $1.15 \times 0.87$. |
| **"Cinematic"** | Slow zoom-in | $24\text{ fps}$, $30–35^\circ$ lens, camera never parks ($2\%$ slow push during holds), $4$ subframes motion blur. |
| **"Clean"** | Empty void | 2 colors + 1 accent. One move at a time. 12-column grid. No shadows except contact shadows. |
| **"Energetic"** | Chaotic camera cuts | $128\text{ BPM}$, cut on beat, scale hits $1.0 \to 1.08 \to 1.0$ over 6 frames, layout change every bar. |
| **"Calm"** | Slow drifting text | $90\text{ BPM}$, holds $\ge 1.5\text{ s}$, `ease-in-out-sine`, zero overshoot, parallax layers at $1.0 / 0.5 / 0.2$. |
| **"Make it pop"** | Giant bright glow | Scale $1.0 \to 1.08 \to 1.0$ over 6 frames peaking on beat, contact shadow lifting simultaneously. |

---

## Part 4. The Universal Render Contract & Code Engine

Add this contract to every prompt to ensure determinism:

```text
RENDER CONTRACT
- Output one self-contained HTML file. Pinned library versions only.
- No network requests except fonts and pinned libraries.
- Every frame is a pure function of time t in seconds: window.seek(t).
- No Date.now, performance.now, setTimeout, setInterval or CSS transitions in render mode.
- Seeded randomness only (mulberry32). Noise must loop seamlessly.
- Wait for document.fonts.ready before the first frame.
- Loops: render frames 0..N-1 only. Frame N-1 must flow into frame 0.
- When URL has ?render=1, disable the live requestAnimationFrame loop.
```

### Closed-Form Physics Engine & Multi-Target Tracking

```javascript
// Damped spring from 0 to 1 without numerical integration
// k = stiffness, d = damping, m = mass
function spring(t, k = 170, d = 26, m = 1) {
    if (t <= 0) return 0;
    const w0 = Math.sqrt(k / m);
    const z = d / (2 * Math.sqrt(k * m)); // damping ratio
    if (z < 1) { // underdamped (overshoots)
        const wd = w0 * Math.sqrt(1 - z * z);
        return 1 - Math.exp(-z * w0 * t) * (Math.cos(wd * t) + (z * w0 / wd) * Math.sin(wd * t));
    }
    if (z === 1) return 1 - Math.exp(-w0 * t) * (1 + w0 * t); // critically damped
    const r1 = -w0 * (z - Math.sqrt(z * z - 1));
    const r2 = -w0 * (z + Math.sqrt(z * z - 1));
    return 1 + (r2 * Math.exp(r1 * t) - r1 * Math.exp(r2 * t)) / (r1 - r2);
}

// Continuous tracking across multiple keyframes without resetting state
function track(t, keys, k = 170, d = 26) {
    let v = keys[0][1];
    for (let i = 1; i < keys.length; i++) {
        v += (keys[i][1] - keys[i - 1][1]) * spring(t - keys[i][0], k, d);
    }
    return v;
}
// Example: Cursor moves smoothly to 620 at 1.0s, then to 340 at 2.5s:
// const cursorX = track(t, [[0, 100], [1.0, 620], [2.5, 340]], 320, 30);
```

---

## Part 5. Mathematical Motion Tokens & Animation Principles

### Easing Presets

| Curve Name | `cubic-bezier` | Best Application |
| :--- | :--- | :--- |
| **ease-out-expo** | `0.16, 1, 0.3, 1` | Snappy text reveals, logo lockups |
| **ease-out-quint**| `0.22, 1, 0.36, 1` | High-end luxury entrances |
| **ease-out-cubic**| `0.33, 1, 0.68, 1` | UI elements entering viewport |
| **ease-in-out-quart**| `0.76, 0, 0.24, 1` | Screen-cross transitions, camera pans |
| **ease-in-out-sine** | `0.37, 0, 0.63, 1` | Calm ambient floats, breathing loops |
| **ease-in-expo** | `0.7, 0, 0.84, 0` | Rapid exits ($40–50\%$ entrance duration) |
| **ease-out-back** | `0.34, 1.56, 0.64, 1` | Tactile pop with noticeable overshoot |

### Springs Matrix

$$\zeta = \frac{d}{2\sqrt{k \cdot m}}$$

| Preset | Stiffness / Damping | Damping Ratio ($\zeta$) | Overshoot | Settle Time ($2\%$) | Application |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Snappy** | $320 / 30$ | $0.84$ | $< 1\%$ | $\sim 0.23\text{ s}$ | Buttons, switches, UI controls |
| **Default**| $170 / 26$ | $\sim 1.00$ | $0\%$ | $\sim 0.45\text{ s}$ | Cards, modals, camera depth |
| **Heavy**  | $90 / 20$  | $1.05$ | $0\%$ | $\sim 0.68\text{ s}$ | Massive headers, 3D bodies |
| **Playful**| $220 / 14$ | $0.47$ | $\sim 19\%$ | $\sim 0.56\text{ s}$ | Mascots, stickers, celebratory badges |

> [!IMPORTANT]
> Allow position and scale to bounce. **Never bounce opacity or color**—an overshooting fade reads as an ugly flicker.

### Disney 12 Principles Quantified in Code

| Principle | Visual Role | Mathematical Specification |
| :--- | :--- | :--- |
| **Anticipation** | Wind-up before movement | 6–12 frames, 10–25% distance in reverse direction. |
| **Squash & Stretch** | Speed & tactile mass | Keep volume constant ($s_x \cdot s_y \approx 1.0$). Stretch $0.85 \times 1.18$ takeoff, squash $1.25 \times 0.8$ landing. |
| **Follow-Through** | Secondary inertia | Loose attachments spring with $\zeta = 0.3–0.5$, lagging 4–6 frames. |
| **Overlapping Action**| Staggered components | Limbs, labels, and drop shadows lag root movement by 2–6 frames. |
| **Arcs** | Organic motion trajectories | Move along parabolic arcs; never traverse straight Euclidean diagonals. |
| **Timing** | Weight perception | Light elements: 6–10 frames; heavy containers: 18–30 frames. |
| **Staging** | Directing viewer focus | Exactly 1 hero per shot. Background elements move at $60\%$ travel and start $150\text{ ms}$ later. |
| **Secondary Action** | Vitality during pauses | Ambient breathing/drift under $5\%$ of hero travel on a slow sine wave. |

---

## Part 6. The Critique Loop: Giving the Model Eyes

Opus cannot play videos, but it has state-of-the-art vision. We generate three programmatic views:
1. **Contact Sheet (Story & Pacing):** 2 frames/sec tiled $6 \times 5$.
2. **Action Strip (Transitions & Pops):** 12 consecutive frames around key transition.
3. **Phone View (Readability):** 1 frame/sec scaled to $360\text{ px}$ width.

```bash
# Generate Contact Sheet (6x5 tile)
ffmpeg -y -i out/silent.mp4 -vf "fps=2,scale=320:-1,tile=6x5" -frames:v 1 out/contact.png

# Generate High-Speed Action Strip (12 consecutive frames at 2.9s)
ffmpeg -y -ss 2.9 -i out/silent.mp4 -vf "scale=240:-1,tile=12x1" -frames:v 1 out/strip.png

# Generate Mobile Readability Test (360px wide)
ffmpeg -y -i out/silent.mp4 -vf "fps=1,scale=360:-1,tile=6x1" -frames:v 1 out/phone.png
```

### Self-Grading Director Prompt
```text
Open out/contact.png, out/strip.png and out/phone.png. 
Look at them as a harsh motion director, not as the author. 
Score 1-10: hook (first 2 s) · readability at 360 px · motion quality · variety · composition · brand accuracy · sound sync. 

List the 3 biggest problems with exact frame numbers. Check specifically for:
- text overlapping during a swap
- anything moving linearly on position
- two hero moves occurring simultaneously
- dead beats where nothing happens
- text unreadable at phone size
- any patterns from the BANNED list
- seam jump at loop point (compare frame N-1 with frame 0)

Fix those 3 issues, re-render, and present updated contact sheet and scores. 
Repeat until every score is 8+/10.
```

---

## Part 7. Audio Engineering: Synthesis & Sync

1. **The Picture Must Work in Silence:** Social feeds auto-play on mute. Frame 0 must be a finished hero composition.
2. **Audio Delay Law:** Sound lands **on the picture frame or 1 frame after (16.7 ms at 60 fps)**. Light arrives before sound in nature; early audio sounds unnatural.
3. **Low-End Preservation:** Keep critical audio frequencies in the **$150\text{ Hz} - 6\text{ kHz}$** band. Energy below $60\text{ Hz}$ is completely lost on smartphone speakers.

---

## Part 8. Seamless Loops & Platform Delivery (X / Mobile)

* **Phase Loop Formula:**
  ```javascript
  const phase = (t % DUR) / DUR; // 0.0 -> 1.0
  const angle = phase * (Math.PI / 2); // Exact 90° rotation per loop
  const bob = Math.sin(phase * 2 * Math.PI * 3); // Exact 3 complete cycles
  // Seamless 2D procedural noise walk around a circle
  const a = phase * 2 * Math.PI;
  const wobble = noise2D(Math.cos(a) * 0.8, Math.sin(a) * 0.8);
  ```
* **The GIF Timing Trap:** GIF frame delay is stored in hundredths of a second. $25\text{ fps}$ ($4/100\text{ s}$) and $50\text{ fps}$ ($2/100\text{ s}$) divide evenly. $24$, $30$, and $60\text{ fps}$ do not divide evenly and drift off beat. **Always render GIFs at 25 or 50 fps.**
* **Master MP4 Export:**
  ```bash
  ffmpeg -y -i out/final.mp4 -c:v libx264 -profile:v high -pix_fmt yuv420p -crf 18 \
         -c:a aac -b:a 192k -movflags +faststart out/x.mp4
  ```

---

## Part 9. Diagnostic & Troubleshooting Matrix

| Symptom | Root Cause | Exact Prompt / Fix |
| :--- | :--- | :--- |
| **Robotic, artificial motion** | Linear easing on position | *"Replace every linear move with springs: damping ratio 0.8 for UI, 1.0 for text. Linear only for rotation or loop phase."* |
| **Visual chaos / eye fatigue** | No hierarchy; multiple movers | *"One hero move per shot. Secondary moves travel 60% as far and start 150 ms later. Ambient motion < 5%."* |
| **Frame jitter / shimmering** | Unseeded `Math.random` per frame | *"Use seeded generator (mulberry32) re-seeded inside every frame. Zero unseeded randoms."* |
| **Two renders of same frame differ** | State carryover or system timers | *"Enforce render contract: pure function of t, zero Date.now, timers or CSS transitions in render mode."* |
| **Stutter at loop seam** | Rendered frame $N$ instead of $N-1$ | *"Render frames 0..N-1 only. Verify periodic moves complete whole cycles. Check delta f[N-1] vs f[0]."* |
| **Blurry scaled text** | Text rasterized small, scaled up | *"Render text at maximum display size and scale down, never up. Remove will-change from scaled layers."* |
| **Initial frames show wrong font** | Capture started before webfonts | *"Wait for document.fonts.ready before capturing the first frame."* |
| **Text overlaps during container morph** | Content swaps on same frame | *"New text enters 4 frames after morph begins; old text leaves 4 frames before it."* |
| **Mix sounds hollow on mobile** | Audio sub-bass below 80 Hz | *"Measure energy in 150 Hz–6 kHz band. Transpose bass up an octave or add harmonics."* |
