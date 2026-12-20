# Unified AI Creative & Video Production Framework

A modular framework combining **camera-angle direction**, **Nigerian English / Pidgin localization**, **taste-driven HTML/CSS/JS motion graphics**, and **automated VAD/FFmpeg compositing**.

---

## 1. Installed Skills Stack

| Layer | Skill | Location | Role |
| :--- | :--- | :--- | :--- |
| **Camera & Video Prompting** | `video` (`smixs/visual-skills`) | [SKILL.md](file:///Users/macbookpro/.gemini/config/skills/video/SKILL.md) | Film-director video prompting, framing, and movement |
| **Image & Keyframe Prompting** | `image` (`smixs/visual-skills`) | [SKILL.md](file:///Users/macbookpro/.gemini/config/skills/image/SKILL.md) | Clean plates, character/product keyframes |
| **Character Consistency** | `character-sheet-lite` | [SKILL.md](file:///Users/macbookpro/.gemini/config/skills/character-sheet-lite/SKILL.md) | Multi-angle character reference sheets |
| **Ad Camera Choreography** | `flow-ad-director` | [SKILL.md](file:///Users/macbookpro/.gemini/config/skills/flow-ad-director/SKILL.md) | Multi-angle commercial orchestration (MCU, Orbit, Overhead Arc, Truck, Tilt) |
| **Shotcraft** | `video-shotcraft` | [SKILL.md](file:///Users/macbookpro/.gemini/config/skills/video-shotcraft/SKILL.md) | Shot-by-shot visual pacing |
| **Nigerian English & Pidgin** | `nigerian-english-creative` | [SKILL.md](file:///Users/macbookpro/.gemini/config/skills/nigerian-english-creative/SKILL.md) | Register selection, `phonetic_text` vs. `display_text`, local context |
| **AI Editing Pipeline** | `ai-video-editing` | [SKILL.md](file:///Users/macbookpro/.gemini/config/skills/ai-video-editing/SKILL.md) | Style recreation, taste explorer, VAD cutting, optimization |
| **Code-Driven Video (Rust/Skia)** | `fframes-video` | [SKILL.md](file:///Users/macbookpro/.gemini/config/skills/fframes-video/SKILL.md) | High-speed programmatic SVG/3D/audio renders |

---

## 2. End-to-End 4-Stage Execution Flow

### Stage 1: Script & Localization (`nigerian-english-creative`)
1. Pick **one register** per creative:
   - *Corporate Nigerian English* (fintech, B2B, trust)
   - *Conversational Urban (Lagos/Abuja)* (UGC, DTC)
   - *Full Nigerian Pidgin (`pcm`)* (mass-market hooks, skits)
2. Output two text tracks per beat:
   - `phonetic_text` → sent to TTS (and synced with `cloud-video-studio/presets/pronunciation_lexicon.json`)
   - `display_text` → rendered as 2–5 word burned-in captions

### Stage 2: Camera Angles & Shot List (`video` + `flow-ad-director` + `video-shotcraft`)
Assign explicit camera framing and motion per beat:
- **Hook (0–2.5s):** Tight Close-Up or Medium Close-Up (`MCU`) + fast push/whip transition
- **Problem / Demo:** Over-the-shoulder / Product Macro / Overhead Arc
- **Proof / Social Proof:** Split-screen or PiP with motion graphic takeover
- **CTA:** Clean `MCU` with direct eye-line + safe-zone CTA card

### Stage 3: Taste & Motion Graphics (`ai-video-editing` + `graphics/index.html`)
1. Open [graphics/index.html](file:///Users/macbookpro/.gemini/antigravity/scratch/ai-video-editor/graphics/index.html) to lock **palette, background texture, card style, and font pairing**.
2. Parameterize templates (`stat-card`, `comparison-split`, `timeline-steps`, `quote-callout`, `bar-chart`, `quadrant-matrix`) via JSON `--data`.
3. Render overlays via Playwright Chromium ([render_graphic.py](file:///Users/macbookpro/.gemini/antigravity/scratch/ai-video-editor/pipeline/render_graphic.py)) or `fframes-video`.

### Stage 4: Cut, Composite & Compute Split (`pipeline/` + `cloud-video-studio`)
- **For Human A-Roll / UGC:** Run `python3 pipeline/run_pipeline.py <aroll.mp4> --out output/final.mp4` ([run_pipeline.py](file:///Users/macbookpro/.gemini/antigravity/scratch/ai-video-editor/pipeline/run_pipeline.py)) to strip silence/retakes via [vad_cut.py](file:///Users/macbookpro/.gemini/antigravity/scratch/ai-video-editor/pipeline/vad_cut.py) and composite overlays via [composite.py](file:///Users/macbookpro/.gemini/antigravity/scratch/ai-video-editor/pipeline/composite.py).
- **For AI Presenters / Diffusion:** Keep Stage 1–3 local (`$0/hr`), then dispatch heavy generation (`Qwen-Image-2512`, `MiniMax-H3`, `LatentSync-1.6`) to `cloud-video-studio` on Runpod L40S.
