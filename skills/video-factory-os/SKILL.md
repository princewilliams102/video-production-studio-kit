---
name: video-factory-os
description: Operate the Autonomous Bulk AI Video Factory (Mode A), Standalone <$10/mo Full-Stack Video Editor + $0 Qwen 4 Thumbnails (Mode B), and YouTube/IG/FB/Postiz Auto-Publisher (Mode C) via REST and /mcp.
---

# Video Factory OS — Stage 0 & Modes A, B & C

## $0/mo 100% Free Serverless Stack (Optional Zero-VPS / Zero-Vast Mode)
- **Compute & Orchestration:** Cloudflare Workers + D1 + Queues + **Workers AI (`@cf/openai/whisper`)** (`AI` binding)
- **Storage & Egress:** Cloudflare R2 (`CLOUD_DRIVE`, $0 egress)
- **AI Video & Scripting:** OpenRouter Chat + **OpenRouter Video API (`POST /api/openrouter/generate-video` -> `POST /api/webhooks/openrouter-video`)** using `OPENROUTER_VIDEO_MODEL` (default `minimax/hailuo-3`)
- **FFmpeg Rendering & Packaging:** **GitHub Actions** (`repository_dispatch` via `GITHUB_TOKEN` + `GITHUB_REPO` for `render_mode_a`, `render_mode_b`, and `generate_thumbnails`)

## Stage 0: Competitor Ad Spy & Format Deconstructor
- **Ad Spy Search (`POST /api/spy/search`):** Accepts `{ query, minDaysActive }` (default `30`), scrapes Meta Ad Library / competitor domain via Jina Reader (`https://r.jina.ai/...`), filters proven winners via OpenRouter, and persists them to D1 `research_ads`.
- **Format Deconstructor (`POST /api/spy/deconstruct`):** Accepts `{ adId?, videoUrl?, transcript?, brand?, hook? }`, transcribes audio/video via Workers AI `@cf/openai/whisper` when `videoUrl` is provided, and returns a structured `FormatBlueprint` JSON (`hookDevice`, `sceneDurations`, `cameraAngles`, `visualProofStyle`, `ctaTiming`, `pacingNotes`).

## Mode A: Immutable 5-Stage AI Video Factory
`[URL/Prompt + Image] -> [Crawl4AI / Jina Reader Extraction] -> [OpenRouter: Nigerian Copywriting Framework] -> [Wan 4.0 Expansion] -> [Vast.ai ComfyUI + MiniMax H3 OR OpenRouter Video API] -> [VPS OR GitHub Actions FFmpeg] -> [Cloudflare R2 Delivery]`

- **Target Unit Economics:** Under `₦500` per finished video minute (or `$0/mo` hosting via Cloudflare + OpenRouter + GitHub Actions).
- **Single AI Gateway:** `OpenRouter` (`OPENROUTER_API_KEY`).
- **Stage 1 (Ingestion & Scripting):** `Crawl4AI` on VPS (fallback: `https://r.jina.ai/{url}`) -> OpenRouter Nigerian Copywriting Framework -> locks 1 of 34+ video styles.
- **Stage 2 (Prompt Expansion):** `Wan 4.0` expands scripts + product image into detailed scene-by-scene camera/lighting/motion payloads.
- **Stage 3 (Video Render):** Ephemeral `Vast.ai` pod running headless `ComfyUI` + `MiniMax H3` (guarded by 5-to-10-minute idle watchdog) **OR** serverless `POST /api/openrouter/generate-video` with async webhook callback to `POST /api/webhooks/openrouter-video`.
- **Stage 4 (Audio, Edit & Package):** Dedicated `VPS` (`Gemini TTS` + `Qwen 4` + `FFmpeg`) **OR** GitHub Actions `render_mode_a` workflow triggered automatically from the OpenRouter webhook.
- **Stage 5 (Delivery):** `Cloudflare R2` (`/batches/{batch_id}/{variation_id}.mp4` or `/clips/{batch_id}/{scene_id}.mp4`, $0 egress).

## Mode B: Standalone <$10/mo Full-Stack Editor + $0 Qwen 4 Thumbnails
Zero-GPU-rental editing pipeline for long-form & short-form content (`LONG_TO_SHORTS` | `FULL_YOUTUBE_EDIT`):
- **Brand Kits (`GET/POST /api/editor/brand-kits`):** Stores `primaryHex`, `accentHex`, `fontFamily`, `captionPreset` (10 presets e.g. `hormozi-bounce`, `clean-pill`, `highlighter-sweep`), `captionPosition`, and `headshotUrl` in D1 `brand_kits`.
- **Editor Jobs (`GET/POST /api/editor/jobs`, `PATCH /api/editor/jobs/:id`):** Creates `editor_jobs` row in D1 (`QUEUED -> SILENCE_STRIP -> QWEN4_DIRECT -> RENDERING -> READY | FAILED`) and dispatches non-blockingly via `ctx.waitUntil` to `POST ${VPS_EDIT_ENDPOINT}/mode-b/process` and/or GitHub Actions `render_mode_b` (when `GITHUB_TOKEN` & `GITHUB_REPO` are configured).
- **$0 Qwen 4 Thumbnails:** Generates `16:9` and `9:16` thumbnail variants (`EditorThumbnailVariant[]`) alongside edited `.mp4` outputs stored on Cloudflare R2.

## Mode C: Auto-Publisher (YouTube / IG / FB / Postiz)
Automated multi-platform publishing directly from Cloudflare R2 URLs:
- **OAuth Accounts (`GET/POST /api/publish/accounts`):** Stores platform tokens & account IDs in D1 `oauth_tokens` (tokens are masked in `GET` responses).
- **Publish Jobs (`GET/POST /api/publish/jobs`):** Creates `DRAFT` or `SCHEDULED` rows in D1 `publish_jobs`.
- **Publish Now (`POST /api/publish/now`):** Dispatches immediately to selected platforms and records per-platform results (`{ ok, postId, url, error }`) without crashing on missing tokens:
  - `youtube` — YouTube Data API v3 `videos.insert` + `thumbnails.set`
  - `instagram` — Meta Graph `v27.0` `/{ig-user-id}/media` (`REELS`) -> `media_publish`
  - `facebook` — Meta Graph `v27.0` `/{page-id}/video_reels` (`start` -> `file_url` upload -> `finish`)
  - `postiz` — Postiz webhook (`POSTIZ_WEBHOOK_URL` or `accountId` webhook URL)

## MCP Tools (`/mcp` & `/api/mcp`)
- `create_video_batch` — Create a new Mode A batch, generate scripts via OpenRouter, and enqueue scenes.
- `get_batch_status` — Inspect Mode A batch & scene pipeline stages.
- `reroll_scene` — Re-enqueue a failed or rejected Mode A scene.
- `inspect_dlq_errors` — Read `dlq_logs` for Mode A scenes that failed >2 retries.
- `set_openrouter_model` — Switch the active OpenRouter model.
- `kill_idle_pods` — Terminate idle Vast.ai GPU instances.
- `create_editor_job` — Create a Mode B editor job (`jobType`, `sourceUrl`, `brandKitId`, `captionPreset`, `clipCount`) and dispatch to VPS.
- `publish_video` — Create a Mode C publish job (`r2VideoUrl`, `r2ThumbnailUrl`, `platforms`, `title`, `caption`, `scheduleTime`) and publish immediately if `scheduleTime` is omitted.
- `get_publish_status` — Fetch a Mode C publish job and its per-platform results from D1.
- `spy_competitor_ads` — Stage 0 Ad Spy: scrape Meta Ad Library / domain via Jina Reader, filter proven winners (`>= minDaysActive`), and save to `research_ads`.
- `deconstruct_winning_ad` — Stage 0 Deconstructor: transcribe via Workers AI Whisper (if `videoUrl` provided) and return a structured `FormatBlueprint`.
- `clone_ad_format_for_product` — Stage 0 Cloner: apply a winning ad's `FormatBlueprint` to a new product and create a Mode A batch.
- `run_video_edit` — Mode B full or short-form video edit (`FULL_YOUTUBE_EDIT` or `LONG_TO_SHORTS`) dispatched to VPS + GitHub Actions.
- `clip_youtube_to_shorts` — Mode B Long-to-Shorts: clip a long YouTube/video URL into vertical shorts with captions and brand kit styling.
- `generate_thumbnails` — Generate 16:9 and 9:16 thumbnail hook concepts via OpenRouter and optionally dispatch GitHub Actions rendering.
