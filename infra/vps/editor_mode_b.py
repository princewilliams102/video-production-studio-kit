"""
Mode B: Standalone Zero-AI-Token CPU VPS Video Editor (<$10/mo).

Pipeline:
  1. download_source: yt-dlp (YouTube/URL) or CloudDriveClient (R2 key)
  2. strip_silence_auto_editor: auto-editor CLI with FFmpeg silenceremove fallback
  3. Faster-Whisper VAD word-level transcription
  4. qwen4_direct_mode_b: local Ollama Qwen 4 ($0) for viral highlight timestamps,
     B-roll/zoom/SFX markers, and 3 high-CTR 2-4 word thumbnail hooks
  5. generate_zero_cost_thumbnails: sharpest speaker frame + optional rembg cutout +
     Playwright HTML/CSS (or Remotion renderStill / FFmpeg fallback) for 3 A/B
     variants in 16:9 (1280x720) & 9:16 (1080x1920), uploaded to R2
  6. render_captioned_clips: 9:16 (LONG_TO_SHORTS) or 16:9 (FULL_YOUTUBE_EDIT)
     reframe + Remotion Captioneer / FFmpeg styled captions + R2 upload +
     Worker PATCH /api/editor/jobs/{job_id} callback
"""

from __future__ import annotations

import html
import json
import os
import shutil
import subprocess
import sys
import tempfile
import uuid
from pathlib import Path
from typing import Any, Dict, List, Optional, Tuple

import requests
from faster_whisper import WhisperModel

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
from cloud_drive import CloudDriveClient  # noqa: E402

OLLAMA_URL = os.getenv("OLLAMA_URL", "http://127.0.0.1:11434")
QWEN_EDIT_MODEL = os.getenv("QWEN_EDIT_MODEL", "qwen2.5:7b")
WHISPER_MODEL_SIZE = os.getenv("WHISPER_MODEL_SIZE", "small")
WHISPER_DEVICE = os.getenv("WHISPER_DEVICE", "cpu")
WHISPER_COMPUTE_TYPE = os.getenv("WHISPER_COMPUTE_TYPE", "int8")
WORKER_CALLBACK_URL = os.getenv("WORKER_CALLBACK_URL", "")
WORKER_AUTH_TOKEN = os.getenv("WORKER_AUTH_TOKEN", "")
REMOTION_PROJECT_DIR = os.getenv("REMOTION_PROJECT_DIR", "/opt/ugc-remotion")

_whisper_model: Optional[WhisperModel] = None


def _get_whisper() -> WhisperModel:
    global _whisper_model
    if _whisper_model is None:
        _whisper_model = WhisperModel(
            WHISPER_MODEL_SIZE,
            device=WHISPER_DEVICE,
            compute_type=WHISPER_COMPUTE_TYPE,
        )
    return _whisper_model


def _run_ffmpeg(args: List[str]) -> None:
    cmd = ["ffmpeg", "-y", "-hide_banner", "-loglevel", "error", *args]
    proc = subprocess.run(cmd, capture_output=True, text=True)
    if proc.returncode != 0:
        raise RuntimeError(f"FFmpeg failed: {proc.stderr.strip()}")


def _probe_duration(video_path: Path) -> float:
    proc = subprocess.run(
        [
            "ffprobe",
            "-v",
            "error",
            "-show_entries",
            "format=duration",
            "-of",
            "default=noprint_wrappers=1:nokey=1",
            str(video_path),
        ],
        capture_output=True,
        text=True,
    )
    if proc.returncode == 0:
        try:
            return max(0.0, float(proc.stdout.strip()))
        except ValueError:
            pass
    return 0.0


def _format_srt_ts(seconds: float) -> str:
    ms_total = max(0, int(round(seconds * 1000)))
    hrs, rem = divmod(ms_total, 3600000)
    mins, rem = divmod(rem, 60000)
    secs, ms = divmod(rem, 1000)
    return f"{hrs:02d}:{mins:02d}:{secs:02d},{ms:03d}"


def _transcribe_words(audio_path: Path) -> Tuple[List[Dict[str, Any]], str]:
    model = _get_whisper()
    segments, _ = model.transcribe(str(audio_path), vad_filter=True, word_timestamps=True)
    words: List[Dict[str, Any]] = []
    for seg in segments:
        seg_words = getattr(seg, "words", None) or []
        if seg_words:
            for w in seg_words:
                txt = (w.word or "").strip()
                if txt:
                    words.append({"word": txt, "start": float(w.start), "end": float(w.end)})
        else:
            txt = (seg.text or "").strip()
            if txt:
                words.append({"word": txt, "start": float(seg.start), "end": float(seg.end)})
    transcript = " ".join(w["word"] for w in words)
    return words, transcript


def _write_srt_for_window(
    words: List[Dict[str, Any]],
    srt_path: Path,
    offset_start: float = 0.0,
    window_end: Optional[float] = None,
    words_per_caption: int = 3,
) -> bool:
    """Write grouped 2-3 word SRT captions shifted relative to offset_start."""
    filtered = [
        w
        for w in words
        if w["end"] > offset_start and (window_end is None or w["start"] < window_end)
    ]
    if not filtered:
        srt_path.write_text("", encoding="utf-8")
        return False

    lines: List[str] = []
    idx = 1
    for i in range(0, len(filtered), max(1, words_per_caption)):
        chunk = filtered[i : i + max(1, words_per_caption)]
        start_rel = max(0.0, chunk[0]["start"] - offset_start)
        end_rel = max(start_rel + 0.15, chunk[-1]["end"] - offset_start)
        text = " ".join(c["word"] for c in chunk)
        lines.append(f"{idx}\n{_format_srt_ts(start_rel)} --> {_format_srt_ts(end_rel)}\n{text}\n")
        idx += 1

    srt_path.write_text("\n".join(lines), encoding="utf-8")
    return True


def _notify_worker(job_id: str, payload: Dict[str, Any]) -> None:
    if not WORKER_CALLBACK_URL or not job_id:
        return
    headers = {"Content-Type": "application/json"}
    if WORKER_AUTH_TOKEN:
        headers["Authorization"] = f"Bearer {WORKER_AUTH_TOKEN}"
    try:
        requests.patch(
            f"{WORKER_CALLBACK_URL.rstrip('/')}/api/editor/jobs/{job_id}",
            headers=headers,
            json=payload,
            timeout=15,
        )
    except Exception:
        pass


def download_source(
    source_url: Optional[str],
    source_r2_key: Optional[str],
    tmp_dir: Path,
    drive: Optional[CloudDriveClient] = None,
) -> Path:
    """Download source video via yt-dlp (YouTube/URL) or CloudDriveClient (R2 key)."""
    tmp_dir.mkdir(parents=True, exist_ok=True)
    out_path = tmp_dir / "source.mp4"

    if source_r2_key:
        client = drive or CloudDriveClient()
        ext = Path(source_r2_key).suffix or ".mp4"
        dest = tmp_dir / f"source{ext}"
        client.download_file(source_r2_key, str(dest))
        if dest != out_path:
            _run_ffmpeg(["-i", str(dest), "-c", "copy", str(out_path)])
        return out_path

    if source_url:
        ytdlp_bin = shutil.which("yt-dlp")
        if ytdlp_bin:
            proc = subprocess.run(
                [
                    ytdlp_bin,
                    "-f",
                    "bv*[ext=mp4]+ba[ext=m4a]/b[ext=mp4]/best",
                    "--merge-output-format",
                    "mp4",
                    "-o",
                    str(out_path),
                    source_url,
                ],
                capture_output=True,
                text=True,
            )
            if proc.returncode == 0 and out_path.exists():
                return out_path

        # Direct HTTP fallback if yt-dlp is unavailable or URL is a direct media file
        resp = requests.get(source_url, stream=True, timeout=120)
        resp.raise_for_status()
        with out_path.open("wb") as fh:
            for chunk in resp.iter_content(chunk_size=1024 * 256):
                if chunk:
                    fh.write(chunk)
        return out_path

    raise ValueError("Either source_url or source_r2_key must be provided.")


def strip_silence_auto_editor(video_path: Path, out_path: Path) -> Path:
    """Strip dead air using auto-editor CLI, falling back cleanly to FFmpeg silenceremove."""
    auto_editor_bin = shutil.which("auto-editor")
    if auto_editor_bin:
        proc = subprocess.run(
            [
                auto_editor_bin,
                str(video_path),
                "--margin",
                "0.15sec",
                "--edit",
                "audio:threshold=0.04",
                "--output",
                str(out_path),
                "--no-open",
            ],
            capture_output=True,
            text=True,
        )
        if proc.returncode == 0 and out_path.exists() and out_path.stat().st_size > 0:
            return out_path

    # Clean FFmpeg fallback if auto-editor isn't installed or fails
    try:
        _run_ffmpeg([
            "-i",
            str(video_path),
            "-af",
            "silenceremove=start_periods=1:start_duration=0.25:start_threshold=-38dB:detection=peak",
            "-c:v",
            "libx264",
            "-preset",
            "fast",
            "-crf",
            "20",
            "-c:a",
            "aac",
            "-b:a",
            "192k",
            "-shortest",
            str(out_path),
        ])
        if out_path.exists() and out_path.stat().st_size > 0:
            return out_path
    except Exception:
        pass

    shutil.copy2(video_path, out_path)
    return out_path


def _normalize_hook(text: str, fallback: str) -> str:
    words = [w.strip(".,!?:;\"'") for w in str(text).split() if w.strip()]
    if len(words) < 2:
        return fallback
    return " ".join(words[:4]).upper()


def qwen4_direct_mode_b(
    transcript: str,
    job_type: str,
    clip_count: int,
    brand_kit: Optional[Dict[str, Any]] = None,
    duration_sec: float = 120.0,
) -> Dict[str, Any]:
    """Call local Ollama Qwen 4 (format='json') for $0 to direct highlights, markers, and 3 hooks."""
    safe_duration = max(15.0, float(duration_sec or 120.0))
    count = max(1, min(10, int(clip_count or 3)))
    kit_name = (brand_kit or {}).get("name") or "Creator"

    # Deterministic fallback EDL
    window = max(15.0, min(55.0, safe_duration / count))
    default_highlights = [
        {
            "start_sec": round(i * window, 2),
            "end_sec": round(min(safe_duration, (i + 1) * window - 0.5), 2),
            "title": f"Viral Clip {i + 1}",
            "reason": "High-energy segment",
        }
        for i in range(count)
        if i * window < safe_duration - 3.0
    ]
    if not default_highlights:
        default_highlights = [{"start_sec": 0.0, "end_sec": round(safe_duration, 2), "title": "Main Clip", "reason": "Full video"}]

    default_markers = [
        {"timestamp_sec": round(t, 2), "type": "zoom_in" if idx % 2 == 0 else "broll_cutaway", "note": "Retention beat"}
        for idx, t in enumerate(
            [round(safe_duration * frac, 2) for frac in (0.12, 0.28, 0.45, 0.65, 0.82)]
        )
    ]
    default_hooks = ["STOP SCROLLING NOW", "THE REAL TRUTH", "WATCH THIS FIRST"]

    prompt = (
        f"You are an expert viral video director for '{kit_name}'.\n"
        f"Job type: {job_type}. Video duration: {safe_duration:.1f}s. Requested clip_count: {count}.\n"
        "Return ONLY valid JSON with keys:\n"
        '- "highlights": array of {start_sec (float), end_sec (float), title (string), reason (string)} '
        f"({count} non-overlapping viral clips between 20s and 58s for LONG_TO_SHORTS, or 1 full segment for FULL_YOUTUBE_EDIT).\n"
        '- "markers": array of {timestamp_sec (float), type ("zoom_in"|"broll_cutaway"|"sfx_whoosh"|"sfx_pop"), note (string)} '
        "(4-8 pacing markers for FULL_YOUTUBE_EDIT).\n"
        '- "thumbnail_hooks": array of EXACTLY 3 punchy 2-to-4-word high-CTR thumbnail hooks in ALL CAPS.\n'
        f"Transcript:\n{transcript[:3500]}"
    )

    try:
        resp = requests.post(
            f"{OLLAMA_URL}/api/generate",
            json={"model": QWEN_EDIT_MODEL, "prompt": prompt, "stream": False, "format": "json"},
            timeout=45,
        )
        if resp.ok:
            parsed = json.loads(resp.json().get("response", "{}"))
            raw_hooks = parsed.get("thumbnail_hooks") or []
            hooks = [
                _normalize_hook(raw_hooks[i], default_hooks[i]) if i < len(raw_hooks) else default_hooks[i]
                for i in range(3)
            ]

            raw_highlights = parsed.get("highlights") or []
            highlights: List[Dict[str, Any]] = []
            for idx, item in enumerate(raw_highlights[:count]):
                if not isinstance(item, dict):
                    continue
                s = max(0.0, float(item.get("start_sec", 0.0)))
                e = min(safe_duration, float(item.get("end_sec", s + 30.0)))
                if e - s >= 5.0:
                    highlights.append({
                        "start_sec": round(s, 2),
                        "end_sec": round(e, 2),
                        "title": str(item.get("title", f"Clip {idx + 1}")),
                        "reason": str(item.get("reason", "")),
                    })

            raw_markers = parsed.get("markers") or []
            markers: List[Dict[str, Any]] = []
            for item in raw_markers[:12]:
                if not isinstance(item, dict):
                    continue
                ts = max(0.0, min(safe_duration, float(item.get("timestamp_sec", 0.0))))
                markers.append({
                    "timestamp_sec": round(ts, 2),
                    "type": str(item.get("type", "zoom_in")),
                    "note": str(item.get("note", "")),
                })

            return {
                "highlights": highlights or default_highlights,
                "markers": markers or default_markers,
                "thumbnail_hooks": hooks,
            }
    except Exception:
        pass

    return {
        "highlights": default_highlights,
        "markers": default_markers,
        "thumbnail_hooks": default_hooks,
    }


def _extract_sharpest_frame(video_path: Path, out_frame: Path) -> Path:
    """Extract candidate frames with FFmpeg and select the sharpest one via OpenCV Laplacian variance."""
    candidates_dir = out_frame.parent / "_thumb_candidates"
    candidates_dir.mkdir(parents=True, exist_ok=True)
    duration = _probe_duration(video_path)
    sample_dur = min(30.0, max(3.0, duration * 0.5 if duration > 0 else 15.0))

    _run_ffmpeg([
        "-ss",
        "1.0",
        "-t",
        f"{sample_dur:.2f}",
        "-i",
        str(video_path),
        "-vf",
        "fps=1,scale=1280:-2",
        str(candidates_dir / "frame_%03d.png"),
    ])

    candidates = sorted(candidates_dir.glob("frame_*.png"))
    if not candidates:
        _run_ffmpeg(["-ss", "1.0", "-i", str(video_path), "-frames:v", "1", str(out_frame)])
        return out_frame

    best_path = candidates[0]
    try:
        import cv2  # type: ignore

        best_score = -1.0
        for cand in candidates:
            img = cv2.imread(str(cand), cv2.IMREAD_GRAYSCALE)
            if img is None:
                continue
            score = float(cv2.Laplacian(img, cv2.CV_64F).var())
            if score > best_score:
                best_score = score
                best_path = cand
    except ImportError:
        best_path = candidates[len(candidates) // 2]

    shutil.copy2(best_path, out_frame)
    shutil.rmtree(candidates_dir, ignore_errors=True)
    return out_frame


def _try_rembg_cutout(frame_path: Path, cutout_path: Path) -> Path:
    """Optionally remove background with rembg for layered thumbnail composition."""
    try:
        from rembg import remove  # type: ignore

        raw_bytes = frame_path.read_bytes()
        cutout_bytes = remove(raw_bytes)
        cutout_path.write_bytes(cutout_bytes)
        if cutout_path.exists() and cutout_path.stat().st_size > 0:
            return cutout_path
    except Exception:
        pass
    return frame_path


def _render_thumbnail_playwright(
    speaker_img: Path,
    hook_text: str,
    width: int,
    height: int,
    primary_hex: str,
    accent_hex: str,
    font_family: str,
    out_path: Path,
) -> bool:
    """Render an HTML/CSS thumbnail via Playwright headless Chromium."""
    try:
        from playwright.sync_api import sync_playwright  # type: ignore

        img_uri = speaker_img.resolve().as_uri()
        safe_hook = html.escape(hook_text)
        safe_font = html.escape(font_family or "Inter, sans-serif")
        is_vertical = height > width
        font_size = 96 if is_vertical else 88

        html_doc = f"""<!doctype html>
<html>
<head>
<meta charset="utf-8" />
<style>
  * {{ box-sizing: border-box; margin: 0; padding: 0; }}
  body {{
    width: {width}px;
    height: {height}px;
    overflow: hidden;
    position: relative;
    font-family: {safe_font}, system-ui, -apple-system, sans-serif;
    background: radial-gradient(circle at 75% 35%, {accent_hex} 0%, {primary_hex} 48%, #090b10 100%);
  }}
  .speaker {{
    position: absolute;
    {"right: -40px; bottom: 0; width: 92%; height: 68%; object-fit: cover; object-position: top center;" if is_vertical else "right: 0; bottom: 0; height: 95%; width: 58%; object-fit: cover; object-position: top center;"}
    filter: drop-shadow(0 20px 40px rgba(0,0,0,0.65));
  }}
  .scrim {{
    position: absolute;
    inset: 0;
    background: {"linear-gradient(180deg, rgba(9,11,16,0.92) 0%, rgba(9,11,16,0.35) 55%, rgba(9,11,16,0.15) 100%)" if is_vertical else "linear-gradient(90deg, rgba(9,11,16,0.92) 0%, rgba(9,11,16,0.55) 48%, rgba(9,11,16,0.08) 100%)"};
  }}
  .hook-wrap {{
    position: absolute;
    {"top: 120px; left: 64px; right: 64px;" if is_vertical else "top: 50%; left: 64px; transform: translateY(-50%); width: 52%;"}
    display: flex;
    flex-direction: column;
    gap: 18px;
  }}
  .badge {{
    display: inline-block;
    align-self: flex-start;
    padding: 10px 22px;
    border-radius: 999px;
    background: {accent_hex};
    color: #090b10;
    font-weight: 900;
    font-size: 24px;
    letter-spacing: 0.08em;
    text-transform: uppercase;
  }}
  .hook {{
    color: #ffffff;
    font-weight: 900;
    font-size: {font_size}px;
    line-height: 0.98;
    letter-spacing: -0.02em;
    text-transform: uppercase;
    text-shadow: 0 8px 28px rgba(0,0,0,0.75);
  }}
</style>
</head>
<body>
  <img class="speaker" src="{img_uri}" />
  <div class="scrim"></div>
  <div class="hook-wrap">
    <span class="badge">MUST WATCH</span>
    <div class="hook">{safe_hook}</div>
  </div>
</body>
</html>"""

        html_file = out_path.with_suffix(".html")
        html_file.write_text(html_doc, encoding="utf-8")

        with sync_playwright() as p:
            browser = p.chromium.launch(headless=True)
            page = browser.new_page(viewport={"width": width, "height": height}, device_scale_factor=1)
            page.goto(html_file.resolve().as_uri(), wait_until="load")
            page.screenshot(path=str(out_path), type="png")
            browser.close()
        return out_path.exists()
    except Exception:
        return False


def _render_thumbnail_remotion_or_ffmpeg(
    speaker_img: Path,
    hook_text: str,
    width: int,
    height: int,
    out_path: Path,
) -> None:
    """Fallback thumbnail renderer using Remotion renderStill or FFmpeg drawtext."""
    if Path(REMOTION_PROJECT_DIR).exists() and shutil.which("npx"):
        props_file = out_path.with_suffix(".props.json")
        props_file.write_text(
            json.dumps({
                "speakerImage": str(speaker_img),
                "hookText": hook_text,
                "width": width,
                "height": height,
            }),
            encoding="utf-8",
        )
        proc = subprocess.run(
            ["npx", "remotion", "still", "ThumbnailCard", str(out_path), "--props", str(props_file)],
            cwd=REMOTION_PROJECT_DIR,
            capture_output=True,
            text=True,
        )
        if proc.returncode == 0 and out_path.exists():
            return

    escaped_text = hook_text.replace(":", "\\:").replace("'", "")
    font_size = 76 if height > width else 68
    _run_ffmpeg([
        "-i",
        str(speaker_img),
        "-vf",
        (
            f"scale={width}:{height}:force_original_aspect_ratio=increase,crop={width}:{height},"
            f"drawbox=x=0:y=0:w={width}:h={height}:color=black@0.32:t=fill,"
            f"drawtext=text='{escaped_text}':fontcolor=white:fontsize={font_size}:"
            f"borderw=4:bordercolor=black:x=(w-text_w)/2:y=h*0.16"
        ),
        "-frames:v",
        "1",
        str(out_path),
    ])


def generate_zero_cost_thumbnails(
    video_path: Path,
    hooks: List[str],
    brand_kit: Optional[Dict[str, Any]],
    tmp_dir: Path,
    drive: Optional[CloudDriveClient] = None,
    job_id: Optional[str] = None,
) -> List[Dict[str, Any]]:
    """Extract sharpest speaker frame, apply optional rembg cutout, render 3 A/B 16:9 + 9:16 thumbnails."""
    kit = brand_kit or {}
    primary_hex = str(kit.get("primaryHex") or "#1e293b")
    accent_hex = str(kit.get("accentHex") or "#facc15")
    font_family = str(kit.get("fontFamily") or "Plus Jakarta Sans")

    raw_frame = _extract_sharpest_frame(video_path, tmp_dir / "speaker_raw.png")
    speaker_img = _try_rembg_cutout(raw_frame, tmp_dir / "speaker_cutout.png")

    target_hooks = (hooks or ["STOP SCROLLING NOW", "THE REAL TRUTH", "WATCH THIS FIRST"])[:3]
    client = drive
    if client is None and os.getenv("CLOUD_DRIVE_BUCKET"):
        client = CloudDriveClient()

    variants: List[Dict[str, Any]] = []
    specs: List[Tuple[str, int, int]] = [("16:9", 1280, 720), ("9:16", 1080, 1920)]

    for idx, hook_text in enumerate(target_hooks):
        for aspect, w, h in specs:
            aspect_slug = aspect.replace(":", "x")
            local_png = tmp_dir / f"thumb_v{idx + 1}_{aspect_slug}.png"
            rendered = _render_thumbnail_playwright(
                speaker_img=speaker_img,
                hook_text=hook_text,
                width=w,
                height=h,
                primary_hex=primary_hex,
                accent_hex=accent_hex,
                font_family=font_family,
                out_path=local_png,
            )
            if not rendered:
                _render_thumbnail_remotion_or_ffmpeg(speaker_img, hook_text, w, h, local_png)

            r2_key = f"editor-jobs/{job_id or 'local'}/thumbnails/v{idx + 1}_{aspect_slug}.png"
            r2_url = str(local_png)
            if client is not None:
                r2_url = client.upload_file(local_png, r2_key, content_type="image/png")

            variants.append({
                "id": f"thumb_{idx + 1}_{aspect_slug}_{uuid.uuid4().hex[:6]}",
                "hookText": hook_text,
                "aspect": aspect,
                "r2Url": r2_url,
            })

    return variants


def _hex_to_ass_bgr(hex_color: str, default: str = "&H00FFFFFF") -> str:
    cleaned = hex_color.strip().lstrip("#")
    if len(cleaned) != 6:
        return default
    rr, gg, bb = cleaned[0:2], cleaned[2:4], cleaned[4:6]
    return f"&H00{bb.upper()}{gg.upper()}{rr.upper()}"


def _build_ffmpeg_caption_style(
    caption_preset: str,
    caption_position: str,
    brand_kit: Optional[Dict[str, Any]],
) -> str:
    kit = brand_kit or {}
    font_name = str(kit.get("fontFamily") or "Plus Jakarta Sans")
    accent_ass = _hex_to_ass_bgr(str(kit.get("accentHex") or "#FACC15"), "&H0015CCFA")

    align_map = {"bottom": ("2", "110"), "middle": ("5", "20"), "top": ("8", "110")}
    alignment, margin_v = align_map.get(caption_position, ("2", "110"))

    preset_styles = {
        "hormozi-bounce": f"FontName={font_name},FontSize=22,Bold=1,PrimaryColour={accent_ass},OutlineColour=&H00000000,BorderStyle=1,Outline=3,Shadow=1",
        "clean-pill": f"FontName={font_name},FontSize=18,Bold=1,PrimaryColour=&H00FFFFFF,BackColour=&H80000000,BorderStyle=3,Outline=1,Shadow=0",
        "highlighter-sweep": f"FontName={font_name},FontSize=20,Bold=1,PrimaryColour=&H00000000,BackColour={accent_ass},BorderStyle=3,Outline=1,Shadow=0",
        "minimal-podcast": f"FontName={font_name},FontSize=17,Bold=0,PrimaryColour=&H00F4F4F5,OutlineColour=&H0018181B,BorderStyle=1,Outline=2,Shadow=0",
        "cinematic-blur": f"FontName={font_name},FontSize=19,Bold=1,PrimaryColour=&H00FFFFFF,OutlineColour=&H0009090B,BorderStyle=1,Outline=2,Shadow=2",
        "karaoke-fill": f"FontName={font_name},FontSize=21,Bold=1,PrimaryColour={accent_ass},OutlineColour=&H00000000,BorderStyle=1,Outline=3,Shadow=0",
        "neon-glow": f"FontName={font_name},FontSize=21,Bold=1,PrimaryColour={accent_ass},OutlineColour=&H00FF00FF,BorderStyle=1,Outline=3,Shadow=1",
        "typewriter-docu": "FontName=JetBrains Mono,FontSize=18,Bold=0,PrimaryColour=&H00E4E4E7,BackColour=&H9909090B,BorderStyle=3,Outline=1,Shadow=0",
        "spotlight-stage": f"FontName={font_name},FontSize=20,Bold=1,PrimaryColour=&H00FFFFFF,OutlineColour=&H00000000,BorderStyle=1,Outline=3,Shadow=2",
        "editorial-serif": "FontName=Georgia,FontSize=19,Italic=1,PrimaryColour=&H00FAFAFA,OutlineColour=&H00111111,BorderStyle=1,Outline=2,Shadow=1",
    }
    base = preset_styles.get(caption_preset, preset_styles["hormozi-bounce"])
    return f"{base},Alignment={alignment},MarginV={margin_v}"


def _try_remotion_captioneer(
    clip_path: Path,
    srt_path: Path,
    out_path: Path,
    caption_preset: str,
    caption_position: str,
    brand_kit: Optional[Dict[str, Any]],
) -> bool:
    if not (Path(REMOTION_PROJECT_DIR).exists() and shutil.which("npx")):
        return False
    props_file = out_path.with_suffix(".captioneer.json")
    props_file.write_text(
        json.dumps({
            "videoPath": str(clip_path),
            "srtPath": str(srt_path),
            "captionPreset": caption_preset,
            "captionPosition": caption_position,
            "brandKit": brand_kit or {},
        }),
        encoding="utf-8",
    )
    proc = subprocess.run(
        ["npx", "remotion", "render", "Captioneer", str(out_path), "--props", str(props_file)],
        cwd=REMOTION_PROJECT_DIR,
        capture_output=True,
        text=True,
    )
    return proc.returncode == 0 and out_path.exists()


def render_captioned_clips(
    video_path: Path,
    edl: Dict[str, Any],
    transcript_words: List[Dict[str, Any]],
    job_id: str,
    job_type: str,
    caption_preset: str = "hormozi-bounce",
    caption_position: str = "bottom",
    brand_kit: Optional[Dict[str, Any]] = None,
    tmp_dir: Optional[Path] = None,
    drive: Optional[CloudDriveClient] = None,
    thumbnails: Optional[List[Dict[str, Any]]] = None,
) -> List[str]:
    """Reframe clips (9:16 or 16:9), apply Remotion Captioneer or FFmpeg captions, upload to R2, notify Worker."""
    work_dir = tmp_dir or video_path.parent
    client = drive
    if client is None and os.getenv("CLOUD_DRIVE_BUCKET"):
        client = CloudDriveClient()

    is_shorts = job_type == "LONG_TO_SHORTS"
    target_w, target_h = (1080, 1920) if is_shorts else (1920, 1080)
    highlights = edl.get("highlights") or [{"start_sec": 0.0, "end_sec": _probe_duration(video_path) or 60.0}]
    if not is_shorts:
        highlights = [highlights[0]]

    force_style = _build_ffmpeg_caption_style(caption_preset, caption_position, brand_kit)
    output_urls: List[str] = []

    for idx, seg in enumerate(highlights):
        start_sec = max(0.0, float(seg.get("start_sec", 0.0)))
        end_sec = max(start_sec + 3.0, float(seg.get("end_sec", start_sec + 30.0)))
        reframed = work_dir / f"reframed_{idx + 1}.mp4"
        srt_path = work_dir / f"clip_{idx + 1}.srt"
        final_clip = work_dir / f"final_clip_{idx + 1}.mp4"

        vf = f"scale={target_w}:{target_h}:force_original_aspect_ratio=increase,crop={target_w}:{target_h},fps=30,setsar=1"
        _run_ffmpeg([
            "-ss",
            f"{start_sec:.3f}",
            "-to",
            f"{end_sec:.3f}",
            "-i",
            str(video_path),
            "-vf",
            vf,
            "-af",
            "loudnorm=I=-14:TP=-1.5:LRA=11",
            "-c:v",
            "libx264",
            "-preset",
            "fast",
            "-crf",
            "20",
            "-c:a",
            "aac",
            "-b:a",
            "192k",
            str(reframed),
        ])

        has_subs = _write_srt_for_window(transcript_words, srt_path, offset_start=start_sec, window_end=end_sec)
        rendered_remotion = _try_remotion_captioneer(
            reframed, srt_path, final_clip, caption_preset, caption_position, brand_kit
        )
        if not rendered_remotion:
            if has_subs:
                escaped_srt = str(srt_path).replace(":", "\\:")
                _run_ffmpeg([
                    "-i",
                    str(reframed),
                    "-vf",
                    f"subtitles='{escaped_srt}':force_style='{force_style}'",
                    "-c:v",
                    "libx264",
                    "-preset",
                    "fast",
                    "-crf",
                    "19",
                    "-c:a",
                    "copy",
                    str(final_clip),
                ])
            else:
                shutil.copy2(reframed, final_clip)

        r2_key = f"editor-jobs/{job_id}/clip_{idx + 1}.mp4"
        r2_url = str(final_clip)
        if client is not None:
            r2_url = client.upload_file(final_clip, r2_key, content_type="video/mp4")
        output_urls.append(r2_url)

    _notify_worker(
        job_id,
        {
            "status": "READY",
            "outputVideos": output_urls,
            "thumbnails": thumbnails or [],
        },
    )
    return output_urls


def process_mode_b_job(
    job_id: str,
    job_type: str = "LONG_TO_SHORTS",
    source_url: Optional[str] = None,
    source_r2_key: Optional[str] = None,
    clip_count: int = 3,
    caption_preset: str = "hormozi-bounce",
    caption_position: str = "bottom",
    brand_kit: Optional[Dict[str, Any]] = None,
) -> Dict[str, Any]:
    """Execute the full Mode B pipeline end-to-end and report status to Worker."""
    tmp_dir = Path(tempfile.mkdtemp(prefix=f"mode_b_{job_id}_"))
    drive = CloudDriveClient() if os.getenv("CLOUD_DRIVE_BUCKET") else None

    try:
        source_path = download_source(source_url, source_r2_key, tmp_dir, drive=drive)

        _notify_worker(job_id, {"status": "SILENCE_STRIP"})
        clean_path = strip_silence_auto_editor(source_path, tmp_dir / "clean.mp4")

        audio_path = tmp_dir / "audio.mp3"
        _run_ffmpeg(["-i", str(clean_path), "-vn", "-acodec", "libmp3lame", str(audio_path)])
        words, transcript = _transcribe_words(audio_path)
        duration_sec = _probe_duration(clean_path)

        _notify_worker(job_id, {"status": "QWEN4_DIRECT"})
        edl = qwen4_direct_mode_b(
            transcript=transcript,
            job_type=job_type,
            clip_count=clip_count,
            brand_kit=brand_kit,
            duration_sec=duration_sec,
        )

        _notify_worker(job_id, {"status": "RENDERING"})
        thumbnails = generate_zero_cost_thumbnails(
            video_path=clean_path,
            hooks=edl.get("thumbnail_hooks") or [],
            brand_kit=brand_kit,
            tmp_dir=tmp_dir,
            drive=drive,
            job_id=job_id,
        )
        output_videos = render_captioned_clips(
            video_path=clean_path,
            edl=edl,
            transcript_words=words,
            job_id=job_id,
            job_type=job_type,
            caption_preset=caption_preset,
            caption_position=caption_position,
            brand_kit=brand_kit,
            tmp_dir=tmp_dir,
            drive=drive,
            thumbnails=thumbnails,
        )

        return {
            "ok": True,
            "job_id": job_id,
            "job_type": job_type,
            "output_videos": output_videos,
            "thumbnails": thumbnails,
            "edl": edl,
            "word_count": len(words),
        }
    except Exception as exc:
        _notify_worker(job_id, {"status": "FAILED", "errorLog": str(exc)})
        raise
    finally:
        shutil.rmtree(tmp_dir, ignore_errors=True)
