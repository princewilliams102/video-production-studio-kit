# Video Production Studio Kit

All-in-one video production, AI UGC, motion graphics, editing tools, style sample clips, and prompt-pack bundle ready for team handoff.

> **Note:** RunPod and MiniMax-H3 GPU server backends are omitted by design. This kit provides the complete frontend UI, 49 style sample clips, Cloud Video Studio aesthetics & presets, local editing pipeline, and all AI video generation / UGC / editing skills & prompt packs.

---

## Repository Structure

| Path | What's Inside |
| :--- | :--- |
| `src/`, `index.html`, `vite.config.ts` | Full **AdFoundry / Motion Graphics & UGC Studio** React + Vite + Tailwind UI (Search, Studio, Pipeline, Gallery, Vault, Video Editor, Gym Edit). |
| `public/` | All **49 video sample clips** (`.mp4` + `.jpg` thumbnails) across `style-samples/` (16), `nextphase-samples/` (18), and `mg-styles/` (15). |
| `worker/`, `infra/` | Cloudflare Worker API (`worker/src/`) and editing/cloud-drive helpers (`infra/vps/`, `infra/cloud_drive.py`, `infra/frostline*.py`). |
| `gym-server.mjs`, `local-render.mjs` | Local server & render helpers for gym edits and motion renders. |
| `cloud-video-studio-aesthetics/` | Director Deck 2.0 UI aesthetics (`ui/`), 12 bundled `.ttf` fonts (`fonts/`), 7 JSON `presets/`, `assets/` (anchors, B-roll, product cutouts, refs, static plates), and `batches/` templates. |
| `editing-tools/` | Local `ai-video-editor/` (VAD silence/retake cutter, HTML motion graphics engine, FFmpeg compositor, `PLAYBOOK.md`) + `scripts/fast_media_prep.py` (8-core Apple Silicon VideoToolbox pre-processor). |
| `skills/` | Bundled AI video generation, AI UGC, motion design, ad creative, and editing skills + `motion-playbooks/` (`mg-styles-15` prompts, Fable/Opus playbooks, Remotion skills). |
| `prompt-packs/` | `nextphase-prompts/` — complete `.md`, `.txt`, and `.json` prompt & install packs for all NextPhase video styles. |

---

## Quick Start

### 1. Run the Studio UI
```bash
npm install
npm run dev
```

Optional local render / gym edit helper:
```bash
node gym-server.mjs
```

Build check:
```bash
npm run build
```

See [ADFOUNDRY_README.md](./ADFOUNDRY_README.md) for Cloudflare Worker & R2 deployment details.

### 2. Preview Cloud Video Studio Aesthetics
Open `cloud-video-studio-aesthetics/ui/index.html` via any local static server (for example `python3 -m http.server 8090` inside `cloud-video-studio-aesthetics/ui/`).

### 3. Run Local Video Editing Pipeline
```bash
cd editing-tools/ai-video-editor
python3 pipeline/run_pipeline.py sample_aroll.mp4 --out output/final.mp4 --palette paper --font chakra
```
Requires `ffmpeg` (`brew install ffmpeg`) and optionally Playwright (`pip install playwright && playwright install chromium`) for full Chromium motion-graphic rendering.

### 4. Load the Bundled Skills into Your AI Coding Agent
Copy any folders you want from `skills/` into your agent's skills directory:
- **Antigravity / Codex / Universal:** `~/.agents/skills/` or `~/.gemini/config/skills/`
- **Claude Code:** `~/.claude/skills/`

> **Note on `skills/video-recreation-brief`:** The `141 MB` `ggml-base.en.bin` Whisper model is excluded to keep the Git repository lightweight. It downloads locally on first transcription run.
