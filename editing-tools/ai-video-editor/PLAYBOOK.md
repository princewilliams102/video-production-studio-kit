# AI Video Editing Playbook & SOP

A complete, repeatable operating procedure for building and running an AI-powered video editing pipeline—distilled from [Nick Saraev's AI Video Editing Course](https://www.youtube.com/watch?v=5C_l4yBFeq8).

---

## 1. The 4 Classes of AI Edits

| | **Short-Form (`9:16`)** | **Long-Form (`16:9`)** |
| :--- | :--- | :--- |
| **Faceful** *(3 sources: A-roll + B-roll + Motion Graphics)* | Talking-head Reels, TikToks, Shorts with kinetic overlays | YouTube explainers, commentary, tutorials with graphics + PiP |
| **Faceless** *(2 sources: B-roll + Motion Graphics)* | Retro UI / news-style clips, quote reels | Documentary, history, or whiteboard/animated explainers |

---

## 2. Step-by-Step SOP & Copy-Paste Prompts

### Step 1: Recreate a Reference Style
1. Pick a reference video whose pacing and motion graphics you admire.
2. Run this prompt in your coding agent:
   > *"Here is a reference video whose style I want to recreate. Download it, scan 1-second contact sheets, and pick 3–4 distinct motion graphics. Rebuild them pixel-accurately as HTML/CSS/JS/SVG on a 1920×1080 canvas with a scannable timeline (`window.__seekTo(t)`) and a wipe comparison against the source frames."*

### Step 2: Iterate & Apply Taste
*Thesis: Ideation for humans is expensive; selection is cheap.*
1. Run this prompt:
   > *"Keep the layout structure, but build a Style Explorer tab to iterate taste: generate 6 color palettes, 4 background textures (grain, grid, floor-wash, clean), 4 card treatments (lifted, lit-edge, accent-line, flat), and 10+ font pairings (serif, sans, display). Ensure full-width alignment and consistent margins."*
2. Open `graphics/index.html` in your browser, click through combinations, and lock your signature look.

### Step 3: Scale the Motion Graphics Library
1. Run this prompt:
   > *"Lock the selected style tokens (palette, background, card, font). Parallelize 5 subagents, each building 10 parameterized motion graphics templates (50 total) covering stats, comparisons, timelines, charts, quotes, and matrices."*

### Step 4: Automate Your First Edit (Manual → Skill)
1. Test on a **30–60s intro** first to keep token/compute costs low:
   > *"Use our motion graphics library to edit the intro in `sample_aroll.mp4`. First run VAD silence removal and filter out any retakes/mistakes (e.g. 'I screwed up', 'let's restart', duplicate takes). Then select matching motion graphics for key points and composite them with FFmpeg."*
2. Fix any visual or pacing issues, then consolidate:
   > *"Consolidate everything we just did into a reusable skill stored in this project."*

### Step 5: Optimize for Speed
> *"Benchmark each stage of the pipeline (VAD, graphic render, FFmpeg composite). Ideate ways to cut end-to-end runtime by 50% (parallel workers, pre-rendered backgrounds, faster presets) and run an optimization loop until it hits the target."*

---

## 3. Compute Comparison: Local vs. Neo Clouds vs. Dedicated VPS

| Option | Pricing Model | Best For | Pros | Cons |
| :--- | :--- | :--- | :--- | :--- |
| **Local Machine** | Free (hardware owned) | Beginners, testing, single edits | Zero cloud setup, no per-minute cost | Competes with 4K screen recording; thermal throttling |
| **Neo Clouds** *(Modal, E2B, `boat.dev`)* | Pay-per-second (~$0.20–$0.50/short) | Solo creators, bursty workloads | Free starter credits, scales to 0, frees local CPU/GPU | Cold-start/spin-up overhead per run |
| **Dedicated VPS** *(Hetzner GPU, etc.)* | Fixed monthly (~€59+/mo) | Agencies, teams, high daily volume | Always-on watcher, dedicated GPU, predictable bill | Fixed monthly cost even when idle |

---

## 4. Monetization & Publishing Notes

### Monetization Paths
1. **Short-Term Content Arbitrage**: Spin up channels around timely news/tutorials using your automated pipeline to build distribution fast.
2. **Forward-Deployed Editor (FDE) / Growth Partner** *(Long-Term Hedge)*: Pitch established creators or brands still editing manually with multi-week lead times. Build and deploy their custom-taste automated editing stack as a foot-in-the-door into a broader growth partnership.
3. **The Effort Moat**: As AI drives production cost toward zero, **perception of effort** becomes the differentiator for long-form content—pair fast AI editing with high-effort research, real experiments, or unique access.

### Publishing Caution
- **Avoid blind API auto-publishing**: Platforms are increasingly sensitive to high-volume automated uploads ("AI slop" filters). Generating and editing via AI is safe; consider keeping final upload/title/thumbnail review human-in-the-loop.
