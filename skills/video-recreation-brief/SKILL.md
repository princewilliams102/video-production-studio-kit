---
name: video-recreation-brief
description: Deconstructs a local video file (especially UGC-style talking-head ads, influencer videos, testimonials, or any clip mixing on-camera speaking with B-roll/screen-recording/voiceover sections) into a precise, timestamped production brief for recreating it with AI video generation (Veo/Gemini-style tools) plus separate TTS narration. Always use this skill whenever the user points to a video file and asks to analyze it, break it down, deconstruct it, reverse-engineer it, get "every detail" from it, or figure out how to recreate/remake/clone it — even if they don't name this skill directly, and even if they only mention wanting a script, shot list, or prompts from a video. Also use it when a user reports that a previous attempt to regenerate a video from a description came out wrong, blended, or "sloppy" — that symptom almost always means the on-camera and voiceover-only portions got tangled together, which is exactly what this skill's output structure prevents.
---

# Video recreation brief

## Why this exists

Most videos worth recreating — UGC ads, influencer content, testimonials — are not one continuous thing. They're a weave of two very different kinds of footage: **shots where a real face is talking to camera** (needs lip-synced dialogue generation) and **shots where a voice plays over something else entirely** — B-roll, screen recordings, scenery (needs silent visual generation plus separately-produced narration). Feeding an AI video generator a prompt that doesn't clearly separate these two produces exactly the failure mode this skill exists to prevent: a generated face where there should be none, mismatched or duplicated dialogue, or a voice that changes every clip. That's wasted generation credits and a result that doesn't match the source. The fix isn't a smarter single prompt — it's never letting the two categories blend in the first place.

This skill also keeps everything local. The video and audio are analyzed on-device (ffmpeg + a local whisper.cpp transcription), never uploaded to a third-party API — both because that's the more private default and because it costs nothing per run.

## Workflow

**1. Run the extraction script** on the source video:

```bash
bash ~/.Codex/skills/video-recreation-brief/scripts/extract_shots.sh <video_path> <scratch_dir>
```

This probes tech specs, detects scene cuts, pulls one frame per cut into `<scratch_dir>/frames/`, and transcribes the audio locally with word-level timestamps into `<scratch_dir>/transcript.vtt`. If it reports `NEEDS_SETUP`, read `references/setup-whisper.md` before continuing — it's a one-time install/download per machine, cached inside this skill's own `models/` folder, so it's a one-time permission ask, never repeated for future videos.

**2. Read every extracted frame** (this step needs actual vision, the script can't do it) and classify each one into exactly one bucket:
- **ON-CAMERA** — a real person's face is visible, speaking or presenting toward the camera.
- **VOICEOVER-ONLY** — B-roll, screen recording, scenery, POV shot, or anything else with no face-to-camera delivery.

While you're at it, note wardrobe, location, and props for each on-camera shot. If the same location/outfit recurs, that's a distinct "Setup" (Setup A, Setup B, ...) — group by these, since each one needs its own consistent character description for prompt continuity (AI video tools have no memory of a character between separate generation calls, so the description has to carry that weight every time).

**3. Cross-reference the transcript against the frame timestamps.** `transcript.vtt` has exact spoken-word timing; `frame_times.txt` has exact cut timing. Line them up so every shot segment — on-camera or voiceover-only — gets tagged with the precise script line(s) spoken during it. This merge is what makes the difference between a vague shot list and a brief someone can actually generate from.

**4. Write the deliverable** using the template below, in this exact order. `references/example-output.md` shows a condensed worked example if you want to sanity-check formatting before writing the real thing.

## Deliverable template

**A. Tech specs** — resolution, aspect ratio, fps, duration, codec, bitrate. One paragraph.

**B. Timeline table** — columns: time range | ON-CAMERA or VOICEOVER-ONLY | shot description | exact script line(s) for that range. This is the backbone everything else derives from — don't skip rows or merge adjacent shots of different types together.

**C. Character/style block, once per on-camera Setup** — a *generic stand-in* description (appearance, wardrobe, background, camera framing) reusable across every generation call for that setup. Never describe it as depicting a specific identifiable real person — that's a likeness/impersonation problem regardless of how well-intentioned the recreation is. If the source is clearly a real, named public figure or the user's own footage, say so and note the generated result will be a stylistic approximation, not that person.

**D. ON-CAMERA generation prompts** — one per on-camera shot (or logical group of consecutive same-setup lines), chunked to whatever duration cap the target tool enforces (commonly ~8s). Each includes the character/style block, the setup background, and the exact dialogue line in quotes for lip-synced audio generation. Never include a line here that wasn't actually spoken on-camera in the source.

**E. VOICEOVER-ONLY generation prompts** — one per distinct B-roll/screen visual. These describe only what's visually happening plus ambient sound, and must explicitly state there's no dialogue, no character speech, and no narration to generate. A script line must never appear inside one of these prompts — that's the single most important rule in this whole skill, because it's the exact mistake that produces mismatched or duplicated audio and wastes a generation call.

**F. Standalone voiceover script** — every VOICEOVER-ONLY segment's spoken line, as its own labeled block ("plays under: [shot name(s)], [time range]"), formatted to paste directly into a TTS tool. This section must exist on its own and must never be collapsed into D or E — it's easy to think the job's done once the video prompts are written, but nobody has generated the actual narration audio yet at that point.

**G. Narration generation steps** — point to `references/gemini-tts-guide.md` rather than re-deriving these steps each time; they don't change per video.

**H. Assembly instructions** — build one master audio track from every on-camera dialogue clip's audio plus every narration file, in timeline order; trim video clips to fit their audio segment (not the reverse); nudge on-camera clips for approximate lip-sync; generate captions from the finished audio track via the editor's auto-caption feature rather than hand-timing them.

**I. Caption style spec** (only if the source has on-screen text) — font weight, fill color, emphasis color, position, reveal animation (e.g. word-by-word pop-on vs. full-line fade).

**J. UI/screen-recording note** (only if the source has app or UI footage) — recommend either literally screen-recording a similar real app, or generating a static mockup image and animating it with pan/zoom in post. Flag plainly that text-to-video models reliably garble on-screen UI text, so attempting to generate a "talking screen recording" is close to guaranteed wasted spend.

## Guardrails (the actual point of this skill)

- **Never put a spoken line inside a VOICEOVER-ONLY prompt.** If a shot has no face, its generation prompt describes visuals and ambient sound only — the line it plays under goes in section F, nowhere else.
- **Never invent dialogue for a shot that wasn't on-camera in the source**, even if it would be convenient to have the AI "say" something during a B-roll shot. If the source didn't show a face there, the recreation shouldn't generate one either.
- **Flag reused shots instead of re-describing them.** If the source visibly reuses the same clip twice (common in recap montages), say so directly in the timeline ("same clip as the subway shot at 1.9s — reuse it, don't regenerate") — regenerating an identical shot twice is pure wasted spend.
- **Respect the target tool's duration cap.** Don't write a 15-second dialogue prompt for a tool capped at 8 seconds; split it and say so.
- **Keep D, E, and F physically separate sections**, never one blended prompt list. This was the specific quality failure this skill was built to fix, and it's the easiest thing to accidentally regress toward when writing quickly — resist the pull to combine "here's the video prompt and here's what it says" into one block for voiceover-only shots.
