# AI Video Editor Pipeline

Local implementation of an AI-assisted video editing pipeline:
- **Motion Graphics Library & Style Explorer** (`graphics/index.html`, `styles.css`, `engine.js`)
- **VAD Silence Cutter & Retake Filter** (`pipeline/vad_cut.py`)
- **Deterministic Graphic Renderer** (`pipeline/render_graphic.py`)
- **FFmpeg Compositor** (`pipeline/composite.py`)
- **Parallel Orchestrator & Benchmark** (`pipeline/run_pipeline.py`)
- **Playbook & SOP** (`PLAYBOOK.md`)

## Quick Start

```bash
# 1. Generate a synthetic 10s A-roll test video (with silence gaps)
python3 pipeline/create_sample.py

# 2. Run the full pipeline (VAD cut -> parallel graphic render -> FFmpeg composite)
python3 pipeline/run_pipeline.py sample_aroll.mp4 --out output/final.mp4 --palette paper --font chakra
```

To use full Chromium rendering for `graphics/index.html` instead of the zero-dependency FFmpeg fallback:
```bash
pip install playwright && playwright install chromium
```
