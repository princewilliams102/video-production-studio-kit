# UGC Video Factory

AI-powered UGC ad research, script studio, ephemeral GPU rendering, and automated FFmpeg assembly pipeline.

## Architecture

- **Frontend (`src/`)**: React + Vite + TypeScript + Tailwind CSS dashboard (`Search`, `Studio`, `Pipeline`, `Gallery`, `Vault`).
- **Cloudflare Worker (`worker/`)**: Batch state, `/api/batches`, `/mcp` operator endpoint, and stage orchestration.
- **Cloud Drive (`infra/cloud_drive.py`)**: Shared S3-compatible storage helper for **Cloudflare R2**, **Backblaze B2**, or **AWS S3**.
- **Vast.ai GPU Worker (`infra/vastai/worker.py`)**: Ephemeral GPU runner (`Ollama qwen4/qwen2.5` prompt expansion -> hard VRAM flush -> tiered `MiniMax H3` / `LTX-2.5` + `Real-ESRGAN` ComfyUI render -> Cloud Drive upload -> self-destruct).
- **VPS Edit Server (`infra/vps/edit_server.py`)**: Dedicated FastAPI server running `faster-whisper` (VAD + word timestamps) and `ffmpeg` (`loudnorm`, leading-silence trim, optional bottom artifact crop, `sidechaincompress` music ducking, word-by-word captions, Shot A+B+C stitch).

---

## 1. Run Frontend Locally (React + Vite)

```bash
npm install
npm run dev
```

Build and type-check:

```bash
npm run build
```

---

## 2. Deploy to Cloudflare Pages & Workers

1. **Cloudflare Worker** (API + `/mcp`):
   ```bash
   npm run worker:dev      # local dev via wrangler
   npm run worker:deploy   # deploy to Cloudflare Workers
   ```
2. **Cloudflare Pages** (Frontend):
   - Connect the repository in Cloudflare Pages.
   - Build command: `npm run build`
   - Build output directory: `dist`

---

## 3. Connect OpenRouter, Cloud Drive (R2/B2/S3), Vast.ai & VPS

### A. Python Environment (Vast.ai & VPS)

```bash
python3 -m venv .venv
source .venv/bin/activate
pip install -r infra/requirements.txt
```

### B. Shared Cloud Drive Environment Variables

Works identically with **Cloudflare R2**, **Backblaze B2**, or **AWS S3**:

```bash
export CLOUD_DRIVE_BUCKET="ugc-factory-media"
export CLOUD_DRIVE_ENDPOINT="https://<account-id>.r2.cloudflarestorage.com"
export CLOUD_DRIVE_ACCESS_KEY_ID="<access-key>"
export CLOUD_DRIVE_SECRET_ACCESS_KEY="<secret-key>"
export CLOUD_DRIVE_REGION="auto"
export CLOUD_DRIVE_PUBLIC_URL="https://media.yourdomain.com"
```

### C. VPS FFmpeg + Faster-Whisper Server (`infra/vps/edit_server.py`)

Ensure `ffmpeg` is installed on the VPS (`sudo apt install -y ffmpeg`), then run:

```bash
export VPS_BEARER_TOKEN="<strong-bearer-token>"
export CF_WORKER_API_URL="https://your-worker.workers.dev"
export CF_WORKER_BEARER_TOKEN="<worker-token>"
uvicorn infra.vps.edit_server:app --host 0.0.0.0 --port 8080
```

Health check: `GET /health` -> `{"status": "ok"}`.

### D. Ephemeral Vast.ai GPU Worker (`infra/vastai/worker.py`)

On the Vast.ai GPU instance (with local Ollama + Headless ComfyUI running on ports `11434` and `8188`):

```bash
export CF_WORKER_API_URL="https://your-worker.workers.dev"
export CF_WORKER_BEARER_TOKEN="<worker-token>"
export VPS_FFMPEG_ENDPOINT="https://vps.yourdomain.com"
export VPS_BEARER_TOKEN="<strong-bearer-token>"
export VASTAI_API_KEY="<vastai-api-key>"
export VASTAI_POD_ID="<current-instance-id>"
export IDLE_WATCHDOG_MINUTES=10

python infra/vastai/worker.py
```

### E. Vault Configuration (Frontend UI)

Open the **Vault** tab in the web app and enter:
- **OpenRouter**: API key + model (used for `SCRIPTING`).
- **Vast.ai**: API key + GPU type + `idleWatchdogMinutes: 10`.
- **VPS FFmpeg**: Endpoint URL + Bearer token.
- **Cloud Drive**: Provider (`Cloudflare R2` / `Backblaze B2` / `S3 Compatible`), bucket, endpoint, and public URL.
- **Guardrails**: `maxCostPerMinuteNgn: 500`.
