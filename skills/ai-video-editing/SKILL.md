---
name: ai-video-editing
description: End-to-end AI video editing workflow for recreating a visual style from reference footage, iterating taste with parallel variants, scaling an HTML/CSS/JS motion graphics library, automating VAD/retake cutting and FFmpeg compositing, and benchmarking render speed.
---

# AI Video Editing Workflow

Use this skill when building or running an automated AI video editing pipeline—whether for **Faceful** (A-roll + source footage + motion graphics) or **Faceless** (source footage + motion graphics) in short-form (`9:16`) or long-form (`16:9`).

## Phase 1: Recreate a Reference Style
1. **Inspect the reference**: Extract 1-second contact sheets or key frames from the target video (`ffmpeg -vf fps=1`).
2. **Pick 3–4 representative graphics**: Select distinct layouts (e.g., stat card, split comparison, timeline, funnel/diagram).
3. **Rebuild pixel-accurately**: Implement them as HTML/CSS/JS/SVG on an exact `1920x1080` (or `1080x1920`) canvas with a deterministic seek API (`window.__seekTo(seconds)`) so headless browsers can capture exact frames without real-time drift.
4. **Verify**: Use a side-by-side or wipe comparison against the source frames to match typography, spacing, colors, and easing.

## Phase 2: Iterate & Apply Taste
Remember: *ideation for humans is expensive; selection is cheap.*
1. Generate a **Style Explorer** with live controls for:
   - **Color Palettes** (e.g., 6+ distinct light/dark schemes)
   - **Background Treatments** (e.g., grain, grid, floor-wash, clean)
   - **Card Styles** (e.g., lifted shadow, lit edge, accent line, flat)
   - **Font Pairings** (display + body combinations: serif/sans, geometric, monospace)
   - **Facecam Slot** (PiP or split-screen reservation when A-roll is present)
2. Have the user select their preferred combination and tighten margins/sizing before scaling.

## Phase 3: Scale the Motion Graphics Library
1. Lock the chosen design tokens (CSS variables for palette, background, card, font).
2. Fan out parallel subagents (e.g., 5 batches of 10 templates) to generate **30–50 parameterized templates** covering:
   - Metrics & KPIs (`stat-card`, `bar-chart`)
   - Comparisons & Matrices (`comparison-split`, `quadrant-matrix`)
   - Processes & Callouts (`timeline-steps`, `quote-callout`)
3. Ensure every template exposes `window.__seekTo(t)` and accepts JSON `data` overrides.

## Phase 4: Automate the First Edit End-to-End
Run one short clip (e.g., a 30–60s intro) manually first, fix any visual/timing issues, then standardize:
1. **VAD Silence Cutting**: Extract 16kHz mono PCM audio, detect speech intervals via short-time RMS energy, pad edges (`~120ms`), and cut dead air.
2. **Transcript & Mistake Filtering**: Generate timestamped transcript segments and drop retakes matching mistake cues (e.g., `"I screwed up"`, `"let's restart"`, `"start over"`, or duplicate consecutive takes).
3. **Graphic Placement**: Map key spoken moments to parameterized templates and render each clip in parallel.
4. **FFmpeg Compositing**: Overlay rendered graphics onto the trimmed A-roll (with optional bottom-right facecam PiP) into `final.mp4`.

## Phase 5: Consolidate & Optimize
1. **Benchmark** every stage (`VAD`, `Render`, `Composite`).
2. **Run an optimization loop**: Parallelize frame rendering across workers, pre-render static backgrounds, and tune FFmpeg presets (`veryfast`, hardware encoders like `h264_videotoolbox` on macOS when appropriate).
3. **Choose Compute**:
   - **Local**: Free, best for testing/light jobs (competes with live screen recording).
   - **Neo Clouds** (e.g., Modal, E2B, `boat.dev`): Per-second serverless compute for solo creators.
   - **Dedicated VPS** (e.g., Hetzner GPU): Monthly fixed cost for teams or high daily volume.
