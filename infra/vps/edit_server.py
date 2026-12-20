"""
Dedicated VPS Video Editor Service (Qwen 4 + Faster-Whisper + FFmpeg -> Cloud Drive).

Receives rendered Shot A/B/C clips from Vast.ai MiniMax H3 nodes, runs:
  1. Faster-Whisper VAD for word-level timestamps & .srt captions
  2. Local Qwen 4 (Ollama) Edit Decision List (EDL) planning (cut-every-2s pacing,
     trim leading dead air, loudnorm -14 LUFS, bottom-8% crop guard, music ducking)
  3. FFmpeg full assembly + caption burn-in
  4. Cloud Drive (R2 / B2 / S3) upload + Cloudflare Worker callback
"""

from __future__ import annotations

import json
import os
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path
from typing import Any, Dict, List, Optional

import requests
from fastapi import Depends, FastAPI, Header, HTTPException
from faster_whisper import WhisperModel
from pydantic import BaseModel, Field

sys.path.insert(0, str(Path(__file__).resolve().parent))
sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
import editor_mode_b  # noqa: E402
from cloud_drive import CloudDriveClient  # noqa: E402

VPS_BEARER_TOKEN = os.getenv("VPS_BEARER_TOKEN", "")
WHISPER_MODEL_SIZE = os.getenv("WHISPER_MODEL_SIZE", "small")
WHISPER_DEVICE = os.getenv("WHISPER_DEVICE", "cpu")
WHISPER_COMPUTE_TYPE = os.getenv("WHISPER_COMPUTE_TYPE", "int8")
OLLAMA_URL = os.getenv("OLLAMA_URL", "http://127.0.0.1:11434")
QWEN_EDIT_MODEL = os.getenv("QWEN_EDIT_MODEL", "qwen2.5:7b")
WORKER_CALLBACK_URL = os.getenv("WORKER_CALLBACK_URL", "")
WORKER_AUTH_TOKEN = os.getenv("WORKER_AUTH_TOKEN", "")

app = FastAPI(title="Cutline VPS Qwen 4 + FFmpeg Editor", version="2.0.0")
_whisper_model: Optional[WhisperModel] = None


def get_whisper() -> WhisperModel:
    global _whisper_model
    if _whisper_model is None:
        _whisper_model = WhisperModel(
            WHISPER_MODEL_SIZE,
            device=WHISPER_DEVICE,
            compute_type=WHISPER_COMPUTE_TYPE,
        )
    return _whisper_model


def verify_bearer(authorization: Optional[str] = Header(default=None)) -> None:
    if not VPS_BEARER_TOKEN:
        return
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Missing Bearer token")
    token = authorization.split(" ", 1)[1].strip()
    if token != VPS_BEARER_TOKEN:
        raise HTTPException(status_code=403, detail="Invalid Bearer token")


class RenderFinalRequest(BaseModel):
    batch_id: str
    video_id: str
    scene_ids: List[str] = Field(default_factory=list)
    shot_keys: List[str] = Field(..., min_length=1, description="Cloud Drive keys for Shot A, B, C")
    voice_key: Optional[str] = None
    music_key: Optional[str] = None
    crop_bottom_artifact: bool = True
    loudnorm_target: str = "-14"
    music_duck_db: int = -18
    caption_style: str = "FontName=Plus Jakarta Sans,FontSize=18,PrimaryColour=&H00EDF3F4,OutlineColour=&H000C0D0B,BorderStyle=1,Outline=2,Alignment=2,MarginV=80"
    visual_style: Optional[str] = "photoreal-ugc"
    before_key: Optional[str] = None
    after_key: Optional[str] = None
    broll_keys: List[str] = Field(default_factory=list)


def run_ffmpeg(args: List[str]) -> None:
    cmd = ["ffmpeg", "-y", "-hide_banner", "-loglevel", "error", *args]
    proc = subprocess.run(cmd, capture_output=True, text=True)
    if proc.returncode != 0:
        raise RuntimeError(f"FFmpeg failed: {proc.stderr.strip()}")


def format_srt_ts(seconds: float) -> str:
    ms_total = max(0, int(round(seconds * 1000)))
    hrs, rem = divmod(ms_total, 3600000)
    mins, rem = divmod(rem, 60000)
    secs, ms = divmod(rem, 1000)
    return f"{hrs:02d}:{mins:02d}:{secs:02d},{ms:03d}"


def transcribe_word_srt(audio_path: Path, srt_path: Path) -> Dict[str, Any]:
    """Run Faster-Whisper VAD to generate word-level SRT & detect first spoken word."""
    model = get_whisper()
    segments, _ = model.transcribe(str(audio_path), vad_filter=True, word_timestamps=True)
    words: List[Dict[str, Any]] = []
    srt_lines: List[str] = []
    idx = 1

    for seg in segments:
        seg_words = getattr(seg, "words", None) or []
        if seg_words:
            for w in seg_words:
                txt = (w.word or "").strip()
                if not txt:
                    continue
                words.append({"word": txt, "start": float(w.start), "end": float(w.end)})
                srt_lines.append(
                    f"{idx}\n{format_srt_ts(w.start)} --> {format_srt_ts(w.end)}\n{txt}\n"
                )
                idx += 1
        else:
            txt = (seg.text or "").strip()
            if txt:
                words.append({"word": txt, "start": float(seg.start), "end": float(seg.end)})
                srt_lines.append(
                    f"{idx}\n{format_srt_ts(seg.start)} --> {format_srt_ts(seg.end)}\n{txt}\n"
                )
                idx += 1

    srt_path.write_text("\n".join(srt_lines), encoding="utf-8")
    first_word_sec = words[0]["start"] if words else 0.0
    total_speech_sec = words[-1]["end"] if words else 0.0
    return {
        "first_word_sec": first_word_sec,
        "total_speech_sec": total_speech_sec,
        "word_count": len(words),
        "transcript": " ".join(w["word"] for w in words),
    }


def plan_edit_with_qwen4(
    transcript_info: Dict[str, Any],
    shot_count: int,
    crop_bottom: bool,
) -> Dict[str, Any]:
    """Ask local Qwen 4 on the VPS to plan cut pacing & trim offsets."""
    default_edl = {
        "trim_start_sec": max(0.0, round(transcript_info["first_word_sec"] - 0.08, 3)),
        "cut_every_sec": 2.0,
        "crop_bottom_8pct": crop_bottom,
        "notes": "Default cut-every-2s UGC pacing",
    }
    prompt = (
        "You are a UGC video editor. Return ONLY valid JSON with keys: "
        "trim_start_sec (float), cut_every_sec (float, 1.5-2.5), crop_bottom_8pct (bool), notes (string).\n"
        f"Shot count: {shot_count}. First word at {transcript_info['first_word_sec']:.2f}s. "
        f"Total speech: {transcript_info['total_speech_sec']:.2f}s. "
        f"Transcript: {transcript_info['transcript'][:400]}"
    )
    try:
        resp = requests.post(
            f"{OLLAMA_URL}/api/generate",
            json={"model": QWEN_EDIT_MODEL, "prompt": prompt, "stream": False, "format": "json"},
            timeout=25,
        )
        if resp.ok:
            parsed = json.loads(resp.json().get("response", "{}"))
            return {
                "trim_start_sec": float(parsed.get("trim_start_sec", default_edl["trim_start_sec"])),
                "cut_every_sec": float(parsed.get("cut_every_sec", default_edl["cut_every_sec"])),
                "crop_bottom_8pct": bool(parsed.get("crop_bottom_8pct", crop_bottom)),
                "notes": str(parsed.get("notes", default_edl["notes"])),
            }
    except Exception:
        pass
    return default_edl


@app.get("/health")
def health() -> Dict[str, Any]:
    return {
        "ok": True,
        "service": "vps-qwen4-ffmpeg-editor",
        "qwen_model": QWEN_EDIT_MODEL,
        "whisper_model": WHISPER_MODEL_SIZE,
    }


class CrawlRequest(BaseModel):
    url: str


@app.post("/crawl")
async def crawl_landing_page(req: CrawlRequest) -> Dict[str, Any]:
    """Primary Stage 1 extractor: Crawl4AI (Playwright) -> LLM-ready Markdown + images."""
    try:
        from crawl4ai import AsyncWebCrawler  # type: ignore

        async with AsyncWebCrawler() as crawler:
            result = await crawler.arun(url=req.url)
            md = getattr(result, "markdown", "") or ""
            media = getattr(result, "media", {}) or {}
            imgs = [
                m.get("src")
                for m in (media.get("images") or [])
                if isinstance(m, dict) and m.get("src")
            ]
            title = (getattr(result, "metadata", {}) or {}).get("title") or req.url
            return {"ok": True, "title": title, "markdown": md, "images": imgs[:12]}
    except ImportError:
        raise HTTPException(status_code=501, detail="crawl4ai not installed on VPS; use Jina fallback")
    except Exception as exc:
        raise HTTPException(status_code=502, detail=f"Crawl4AI failed: {exc}")


def build_before_after_composite(
    before_path: Path,
    after_path: Path,
    out_path: Path,
    mode: str = "split",
    duration_sec: float = 3.0,
) -> None:
    """Composite a 9:16 Before/After split-screen or horizontal wipe clip via FFmpeg."""
    is_img_before = before_path.suffix.lower() in (".png", ".jpg", ".jpeg", ".webp")
    is_img_after = after_path.suffix.lower() in (".png", ".jpg", ".jpeg", ".webp")
    in_args: List[str] = []
    for p, is_img in ((before_path, is_img_before), (after_path, is_img_after)):
        if is_img:
            in_args.extend(["-loop", "1", "-t", f"{duration_sec:.2f}", "-i", str(p)])
        else:
            in_args.extend(["-t", f"{duration_sec:.2f}", "-i", str(p)])

    if mode == "wipe":
        filter_complex = (
            "[0:v]scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,setsar=1[v0];"
            "[1:v]scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,setsar=1[v1];"
            "[v0][v1]xfade=transition=wipeleft:duration=0.8:offset=1.0[vout]"
        )
    else:
        filter_complex = (
            "[0:v]scale=540:1920:force_original_aspect_ratio=increase,crop=540:1920,setsar=1[left];"
            "[1:v]scale=540:1920:force_original_aspect_ratio=increase,crop=540:1920,setsar=1[right];"
            "[left][right]hstack=inputs=2[vout]"
        )

    run_ffmpeg([
        *in_args,
        "-f", "lavfi", "-t", f"{duration_sec:.2f}", "-i", "anullsrc=channel_layout=stereo:sample_rate=44100",
        "-filter_complex", filter_complex,
        "-map", "[vout]", "-map", "2:a",
        "-c:v", "libx264", "-preset", "fast", "-crf", "20",
        "-c:a", "aac", "-shortest", str(out_path),
    ])


def normalize_broll_clip(src_path: Path, out_path: Path, duration_sec: float = 2.5) -> None:
    """Normalize a B-roll image or video clip to 1080x1920 30fps with silent audio for cutaway splicing."""
    is_img = src_path.suffix.lower() in (".png", ".jpg", ".jpeg", ".webp")
    in_args = (
        ["-loop", "1", "-t", f"{duration_sec:.2f}", "-i", str(src_path)]
        if is_img
        else ["-t", f"{duration_sec:.2f}", "-i", str(src_path)]
    )
    run_ffmpeg([
        *in_args,
        "-f", "lavfi", "-t", f"{duration_sec:.2f}", "-i", "anullsrc=channel_layout=stereo:sample_rate=44100",
        "-vf", "scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,fps=30,setsar=1",
        "-map", "0:v", "-map", "1:a",
        "-c:v", "libx264", "-preset", "fast", "-crf", "20",
        "-c:a", "aac", "-shortest", str(out_path),
    ])


def try_remotion_or_hyperframes_render(
    visual_style: Optional[str],
    base_video: Path,
    srt_path: Path,
    out_path: Path,
    transcript_info: Dict[str, Any],
) -> bool:
    """Invoke Remotion or HyperFrames CLI for stick-2d-explainer / retention-prompt-cards when configured."""
    if visual_style not in ("stick-2d-explainer", "retention-prompt-cards"):
        return False

    remotion_project = os.getenv("REMOTION_PROJECT_DIR", "/opt/ugc-remotion")
    if visual_style == "stick-2d-explainer" and Path(remotion_project).exists() and shutil.which("npx"):
        props_file = out_path.parent / "remotion_props.json"
        props_file.write_text(
            json.dumps({
                "baseVideo": str(base_video),
                "srtPath": str(srt_path),
                "transcript": transcript_info.get("transcript", ""),
                "style": visual_style,
            }),
            encoding="utf-8",
        )
        proc = subprocess.run(
            ["npx", "remotion", "render", "StickExplainer", str(out_path), "--props", str(props_file)],
            cwd=remotion_project,
            capture_output=True,
            text=True,
        )
        if proc.returncode == 0 and out_path.exists():
            return True

    if visual_style == "retention-prompt-cards" and shutil.which("hyperframes"):
        proc = subprocess.run(
            [
                "hyperframes",
                "render",
                "--input", str(base_video),
                "--srt", str(srt_path),
                "--preset", "prompt-cards",
                "--output", str(out_path),
            ],
            capture_output=True,
            text=True,
        )
        if proc.returncode == 0 and out_path.exists():
            return True

    return False


@app.post("/render-final", dependencies=[Depends(verify_bearer)])
def render_final(req: RenderFinalRequest) -> Dict[str, Any]:
    drive = CloudDriveClient()
    tmp_dir = Path(tempfile.mkdtemp(prefix=f"cutline_{req.video_id}_"))

    try:
        # 1. Download raw Shot A/B/C clips from Cloud Drive
        local_shots: List[Path] = []
        for idx, key in enumerate(req.shot_keys):
            shot_path = tmp_dir / f"shot_{idx}.mp4"
            drive.download_file(key, str(shot_path))
            local_shots.append(shot_path)

        # 2. Extract audio from voice_key or Shot A for Faster-Whisper
        voice_path = tmp_dir / "voice.mp3"
        if req.voice_key:
            drive.download_file(req.voice_key, str(voice_path))
        else:
            run_ffmpeg(["-i", str(local_shots[0]), "-vn", "-acodec", "libmp3lame", str(voice_path)])

        srt_path = tmp_dir / "captions.srt"
        transcript_info = transcribe_word_srt(voice_path, srt_path)

        # 3. Qwen 4 Edit Decision List (EDL) planning on VPS
        edl = plan_edit_with_qwen4(transcript_info, len(local_shots), req.crop_bottom_artifact)

        # 4. Pre-process each shot (crop bottom-8% artifact if flagged + trim Shot A dead air)
        processed_shots: List[Path] = []
        for idx, shot_path in enumerate(local_shots):
            out_shot = tmp_dir / f"proc_{idx}.mp4"
            args: List[str] = []
            if idx == 0 and edl["trim_start_sec"] > 0.05:
                args.extend(["-ss", f"{edl['trim_start_sec']:.3f}"])
            args.extend(["-i", str(shot_path)])
            vf_filters = []
            if edl["crop_bottom_8pct"]:
                vf_filters.append("crop=iw*0.92:ih*0.92:iw*0.04:0,scale=1080:1920:flags=lanczos")
            if vf_filters:
                args.extend(["-vf", ",".join(vf_filters)])
            args.extend([
                "-c:v", "libx264", "-preset", "fast", "-crf", "20",
                "-af", f"loudnorm=I={req.loudnorm_target}:TP=-1.5:LRA=11",
                "-c:a", "aac", "-b:a", "192k", str(out_shot),
            ])
            run_ffmpeg(args)
            processed_shots.append(out_shot)

        # 4b. Optional Before/After split-screen / wipe composite
        if req.before_key and req.after_key:
            before_ext = Path(req.before_key).suffix or ".mp4"
            after_ext = Path(req.after_key).suffix or ".mp4"
            before_local = tmp_dir / f"before{before_ext}"
            after_local = tmp_dir / f"after{after_ext}"
            drive.download_file(req.before_key, str(before_local))
            drive.download_file(req.after_key, str(after_local))
            ba_out = tmp_dir / "before_after.mp4"
            ba_mode = "split" if req.visual_style == "retention-split" else "wipe"
            build_before_after_composite(before_local, after_local, ba_out, mode=ba_mode)
            insert_idx = 1 if len(processed_shots) > 1 else len(processed_shots)
            processed_shots.insert(insert_idx, ba_out)

        # 4c. Optional B-roll cutaway splicing
        for b_idx, b_key in enumerate(req.broll_keys):
            b_ext = Path(b_key).suffix or ".mp4"
            b_local = tmp_dir / f"broll_{b_idx}{b_ext}"
            b_norm = tmp_dir / f"broll_norm_{b_idx}.mp4"
            drive.download_file(b_key, str(b_local))
            normalize_broll_clip(b_local, b_norm)
            processed_shots.insert(min(len(processed_shots), 1 + b_idx), b_norm)

        # 5. Concat Shot A + B + C (+ Before/After + B-roll cutaways)
        concat_list = tmp_dir / "concat.txt"
        concat_list.write_text(
            "\n".join(f"file '{p.as_posix()}'" for p in processed_shots),
            encoding="utf-8",
        )
        stitched_path = tmp_dir / "stitched.mp4"
        run_ffmpeg(["-f", "concat", "-safe", "0", "-i", str(concat_list), "-c", "copy", str(stitched_path)])

        # 6. Optional background music sidechain ducking
        audio_mixed_path = tmp_dir / "mixed.mp4"
        if req.music_key:
            music_path = tmp_dir / "music.mp3"
            drive.download_file(req.music_key, str(music_path))
            vol_linear = 10 ** (req.music_duck_db / 20.0)
            run_ffmpeg([
                "-i", str(stitched_path),
                "-stream_loop", "-1", "-i", str(music_path),
                "-filter_complex",
                f"[1:a]volume={vol_linear:.4f}[bg];"
                f"[bg][0:a]sidechaincompress=threshold=0.02:ratio=6:attack=15:release=200[ducked];"
                f"[0:a][ducked]amix=inputs=2:duration=first:dropout_transition=2[aout]",
                "-map", "0:v", "-map", "[aout]",
                "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", str(audio_mixed_path),
            ])
        else:
            audio_mixed_path = stitched_path

        # 7. Remotion / HyperFrames CLI hook (for stick-2d-explainer / retention-prompt-cards) or FFmpeg caption burn-in
        final_path = tmp_dir / "final.mp4"
        rendered_by_cli = try_remotion_or_hyperframes_render(
            req.visual_style,
            audio_mixed_path,
            srt_path,
            final_path,
            transcript_info,
        )
        if not rendered_by_cli:
            if srt_path.exists() and srt_path.read_text(encoding="utf-8").strip():
                escaped_srt = str(srt_path).replace(":", "\\:")
                run_ffmpeg([
                    "-i", str(audio_mixed_path),
                    "-vf", f"subtitles='{escaped_srt}':force_style='{req.caption_style}'",
                    "-c:v", "libx264", "-preset", "fast", "-crf", "19",
                    "-c:a", "copy", str(final_path),
                ])
            else:
                shutil.copy2(audio_mixed_path, final_path)

        # 8. Upload final .mp4 to Cloud Drive (R2 / S3 / B2)
        final_key = f"batches/{req.batch_id}/final/{req.video_id}.mp4"
        drive.upload_file(str(final_path), final_key, content_type="video/mp4")

        # 9. Notify Cloudflare Worker
        if WORKER_CALLBACK_URL:
            headers = {"Content-Type": "application/json"}
            if WORKER_AUTH_TOKEN:
                headers["Authorization"] = f"Bearer {WORKER_AUTH_TOKEN}"
            for scene_id in req.scene_ids:
                requests.patch(
                    f"{WORKER_CALLBACK_URL.rstrip('/')}/api/scenes/{scene_id}",
                    headers=headers,
                    json={
                        "stage": "READY",
                        "cloudDriveKey": final_key,
                        "finalVideoUrl": f"/api/media/file/{final_key}",
                    },
                    timeout=15,
                )

        return {
            "ok": True,
            "final_key": final_key,
            "edl": edl,
            "word_count": transcript_info["word_count"],
        }
    finally:
        shutil.rmtree(tmp_dir, ignore_errors=True)


class ModeBProcessRequest(BaseModel):
    job_id: str
    job_type: str = "LONG_TO_SHORTS"
    source_url: Optional[str] = None
    source_r2_key: Optional[str] = None
    clip_count: int = 3
    caption_preset: str = "hormozi-bounce"
    caption_position: str = "bottom"
    brand_kit: Optional[Dict[str, Any]] = None


@app.post("/mode-b/process", dependencies=[Depends(verify_bearer)])
def mode_b_process(req: ModeBProcessRequest) -> Dict[str, Any]:
    """Run Mode B standalone CPU VPS pipeline ($0 AI tokens via local Qwen 4)."""
    try:
        return editor_mode_b.process_mode_b_job(
            job_id=req.job_id,
            job_type=req.job_type,
            source_url=req.source_url,
            source_r2_key=req.source_r2_key,
            clip_count=req.clip_count,
            caption_preset=req.caption_preset,
            caption_position=req.caption_position,
            brand_kit=req.brand_kit,
        )
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc))
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Mode B processing failed: {exc}")
