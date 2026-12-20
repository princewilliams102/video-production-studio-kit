# UGC Video Factory — Non-Negotiable Guardrails

Every `/mcp` tool call, batch launch, and infrastructure run MUST obey these guardrails:

## 1. Cost Ceiling (₦500 / minute)
- **Hard Cap**: `costPerMinuteNgn` MUST NOT exceed **₦500/minute** (`maxCostPerMinuteNgn: 500`).
- Reject or down-tier any batch whose projected OpenRouter + Vast.ai GPU + VPS cost exceeds `budgetCapNgn` or ₦500/min of finished video.
- Never run `MiniMax H3` on B-roll shots (`B · Close-up`, `C · Result`) — B-roll MUST use `LTX-2.5` to stay under the cost ceiling.

## 2. Model Tiering
- **Prompt Expansion**: `Qwen 4` (`qwen4`, fallback `qwen2.5`) via local Ollama.
- **Hero / Talking Head (`A · Talking`)**: `MiniMax H3` + `Real-ESRGAN`.
- **B-Roll (`B · Close-up`, `C · Result`)**: `LTX-2.5` + `Real-ESRGAN`.

## 3. Hard VRAM Flush (OOM Prevention)
- Before calling ComfyUI `/prompt`, `infra/vastai/worker.py` MUST:
  1. Send `{"model": ..., "prompt": "", "keep_alive": 0}` to Ollama `/api/generate`.
  2. Run `gc.collect()` and `torch.cuda.empty_cache()` / `torch.cuda.ipc_collect()`.
- Never run Ollama and ComfyUI video generation concurrently on the same GPU.

## 4. 10-Minute Vast.ai Idle Watchdog
- `IDLE_WATCHDOG_MINUTES` MUST be `10` (matching `VaultConfig.idleWatchdogMinutes`).
- Vast.ai pods are strictly ephemeral: once `batches/{batch_id}/raw/{scene_id}.mp4` files are uploaded to Cloud Drive, the worker MUST exit cleanly (`0`) and trigger instance destruction immediately.
- Never leave a Vast.ai GPU pod idling between batches.

## 5. VPS FFmpeg & Faster-Whisper Quality Gates
- **Leading Silence**: Trim audio before the first Faster-Whisper VAD word timestamp.
- **Broadcast Loudness**: Normalize AI voices (typically `-33 dB`) using `loudnorm=I=-16:TP=-1.5:LRA=11`.
- **Bottom Artifact Guard**: When bottom-edge app-icon artifacts are flagged, apply `crop=iw*0.92:ih*0.92:iw*0.04:0` before target aspect-ratio scaling.
- **Music Ducking**: Duck background music under voiceover using `sidechaincompress`.
- **Captions**: Burn Faster-Whisper word-level `.srt` captions aligned to the trimmed timeline.
