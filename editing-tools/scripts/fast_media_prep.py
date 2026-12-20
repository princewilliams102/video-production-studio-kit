#!/usr/bin/env python3
"""
Fast Parallel Media Pre-Processor for Apple Silicon (M1/M2/M3) + 8-Core CPU.

Modes:
  compress       Parallel 480p preview compression using h264_videotoolbox (fallback libx264)
  contact-sheet  Generate 4x4 (16-frame) JPEG contact sheets per video for 1-read LLM inspection
  audio          Extract lightweight mono 48k MP3 audio tracks in parallel for fast transcription
  frames         Extract keyframe at specific timestamps from a JSON manifest

Usage:
  python3 fast_media_prep.py --input "/path/to/videos" --output "/path/to/out" --mode compress --workers 8
  python3 fast_media_prep.py --input "/path/to/videos" --output "/path/to/out" --mode contact-sheet
  python3 fast_media_prep.py --input "/path/to/videos" --output "/path/to/out" --mode audio
"""

import argparse
import concurrent.futures
import os
import shutil
import subprocess
import time
from pathlib import Path

FFMPEG = shutil.which("ffmpeg") or "/opt/homebrew/bin/ffmpeg"
FFPROBE = shutil.which("ffprobe") or "/opt/homebrew/bin/ffprobe"
VIDEO_EXTS = {".mp4", ".mov", ".mkv", ".webm", ".m4v"}


def get_duration(path: Path) -> float:
    cmd = [
        FFPROBE, "-v", "error", "-show_entries", "format=duration",
        "-of", "default=noprint_wrappers=1:nokey=1", str(path)
    ]
    res = subprocess.run(cmd, capture_output=True, text=True)
    try:
        return float(res.stdout.strip())
    except ValueError:
        return 60.0


def compress_video(src: Path, dst_dir: Path, use_videotoolbox: bool = True) -> tuple[str, float, str]:
    t0 = time.time()
    dst = dst_dir / f"{src.stem}.mp4"
    vcodec = ["-c:v", "h264_videotoolbox", "-b:v", "450k"] if use_videotoolbox else ["-c:v", "libx264", "-crf", "28", "-preset", "veryfast"]
    cmd = [
        FFMPEG, "-y", "-i", str(src),
        "-vf", "scale=-2:480",
        *vcodec,
        "-c:a", "aac", "-b:a", "64k",
        "-movflags", "+faststart",
        str(dst), "-loglevel", "error"
    ]
    res = subprocess.run(cmd, capture_output=True, text=True)
    if res.returncode != 0 and use_videotoolbox:
        # Fallback to software libx264 if VideoToolbox fails on a particular stream
        return compress_video(src, dst_dir, use_videotoolbox=False)
    status = "ok" if res.returncode == 0 else f"err:{res.stderr.strip()}"
    return (src.name, time.time() - t0, status)


def make_contact_sheet(src: Path, dst_dir: Path) -> tuple[str, float, str]:
    t0 = time.time()
    dur = max(get_duration(src), 1.0)
    fps_val = 16.0 / dur
    dst = dst_dir / f"{src.stem}_grid.jpg"
    cmd = [
        FFMPEG, "-y", "-i", str(src),
        "-vf", f"fps={fps_val:.4f},scale=360:-1,tile=4x4",
        "-frames:v", "1", "-q:v", "3",
        str(dst), "-loglevel", "error"
    ]
    res = subprocess.run(cmd, capture_output=True, text=True)
    status = "ok" if res.returncode == 0 else f"err:{res.stderr.strip()}"
    return (src.name, time.time() - t0, status)


def extract_audio(src: Path, dst_dir: Path) -> tuple[str, float, str]:
    t0 = time.time()
    dst = dst_dir / f"{src.stem}.mp3"
    cmd = [
        FFMPEG, "-y", "-i", str(src),
        "-vn", "-ac", "1", "-ar", "16000", "-b:a", "48k",
        str(dst), "-loglevel", "error"
    ]
    res = subprocess.run(cmd, capture_output=True, text=True)
    status = "ok" if res.returncode == 0 else f"err:{res.stderr.strip()}"
    return (src.name, time.time() - t0, status)


def main():
    parser = argparse.ArgumentParser(description="Fast Parallel Media Pre-Processor")
    parser.add_argument("--input", required=True, help="Input file or directory")
    parser.add_argument("--output", required=True, help="Output directory")
    parser.add_argument("--mode", choices=["compress", "contact-sheet", "audio"], required=True)
    parser.add_argument("--workers", type=int, default=min(8, os.cpu_count() or 4))
    parser.add_argument("--recursive", action="store_true")
    args = parser.parse_args()

    in_path = Path(args.input)
    out_dir = Path(args.output)
    out_dir.mkdir(parents=True, exist_ok=True)

    if in_path.is_file():
        files = [in_path]
    else:
        it = in_path.rglob("*") if args.recursive else in_path.iterdir()
        files = sorted(p for p in it if p.is_file() and p.suffix.lower() in VIDEO_EXTS)

    if not files:
        print(f"No video files found in {in_path}")
        return

    fn = {
        "compress": compress_video,
        "contact-sheet": make_contact_sheet,
        "audio": extract_audio,
    }[args.mode]

    t_start = time.time()
    with concurrent.futures.ThreadPoolExecutor(max_workers=args.workers) as pool:
        results = list(pool.map(lambda p: fn(p, out_dir), files))

    total = time.time() - t_start
    ok_count = sum(1 for _, _, st in results if st == "ok")
    print(f"Processed {ok_count}/{len(files)} files ({args.mode}) in {total:.2f}s using {args.workers} workers:")
    for name, secs, st in results:
        print(f"  - {name}: {secs:.2f}s [{st}]")


if __name__ == "__main__":
    main()
