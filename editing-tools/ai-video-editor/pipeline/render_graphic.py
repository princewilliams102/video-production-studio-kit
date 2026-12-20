#!/usr/bin/env python3
"""Render an HTML/CSS/JS motion graphic template to MP4 using Playwright or FFmpeg fallback."""

import argparse
import json
import os
import shutil
import subprocess
import tempfile
import urllib.parse
from pathlib import Path


def find_bin(name: str) -> str:
    found = shutil.which(name)
    if found:
        return found
    for prefix in ("/opt/homebrew/bin", "/usr/local/bin"):
        candidate = os.path.join(prefix, name)
        if os.path.isfile(candidate):
            return candidate
    raise FileNotFoundError(f"Required binary '{name}' not found.")


def render_with_playwright(
    html_path: str,
    template: str,
    out_mp4: str,
    duration: float,
    fps: int,
    palette: str,
    bg: str,
    card: str,
    font: str,
    data_json: str,
    ffmpeg_bin: str,
) -> bool:
    """Render deterministic frames using Playwright Chromium if installed."""
    try:
        from playwright.sync_api import sync_playwright
    except ImportError:
        return False

    total_frames = max(1, int(round(duration * fps)))
    query = urllib.parse.urlencode(
        {
            "render": "1",
            "template": template,
            "palette": palette,
            "bg": bg,
            "card": card,
            "font": font,
            **({"data": data_json} if data_json else {}),
        }
    )
    url = f"file://{os.path.abspath(html_path)}?{query}"

    with tempfile.TemporaryDirectory() as tmpdir:
        with sync_playwright() as p:
            browser = p.chromium.launch()
            page = browser.new_page(viewport={"width": 1920, "height": 1080})
            page.goto(url, wait_until="networkidle")
            for frame_idx in range(total_frames):
                t = frame_idx / float(fps)
                page.evaluate(f"window.__seekTo({t:.4f})")
                frame_file = os.path.join(tmpdir, f"frame_{frame_idx:05d}.png")
                page.screenshot(path=frame_file)
            browser.close()

        Path(out_mp4).parent.mkdir(parents=True, exist_ok=True)
        cmd = [
            ffmpeg_bin,
            "-y",
            "-framerate",
            str(fps),
            "-i",
            os.path.join(tmpdir, "frame_%05d.png"),
            "-c:v",
            "libx264",
            "-pix_fmt",
            "yuv420p",
            "-preset",
            "veryfast",
            out_mp4,
        ]
        subprocess.run(cmd, check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    return True


def render_fallback_ffmpeg(
    template: str,
    out_mp4: str,
    duration: float,
    fps: int,
    palette: str,
    data_json: str,
    ffmpeg_bin: str,
) -> None:
    """Zero-dependency FFmpeg fallback card when Playwright is not installed."""
    palette_colors = {
        "paper": ("0xf6f2ea", "0x171614", "0xe85d22"),
        "obsidian": ("0x0e1015", "0xf5f7fa", "0xf97316"),
        "amber": ("0x14100b", "0xfef3c7", "0xf59e0b"),
        "ocean": ("0x09131c", "0xecfeff", "0x06b6d4"),
        "coral": ("0xfff5f5", "0x1f1416", "0xe11d48"),
        "mint": ("0xf0faf5", "0x0f241b", "0x059669"),
    }
    bg_hex, fg_hex, accent_hex = palette_colors.get(palette, palette_colors["paper"])
    title = template.replace("-", " ").upper()
    subtitle = "Motion Graphic Overlay"
    if data_json:
        try:
            parsed = json.loads(data_json)
            title = str(parsed.get("headline", title))[:48]
            subtitle = str(parsed.get("eyebrow", subtitle))[:36]
        except json.JSONDecodeError:
            pass

    safe_title = title.replace(":", "\\:").replace("'", "")
    safe_sub = subtitle.replace(":", "\\:").replace("'", "")

    Path(out_mp4).parent.mkdir(parents=True, exist_ok=True)
    # Use drawbox only (no libfreetype/drawtext dependency) for universal FFmpeg compatibility
    vf = (
        f"drawbox=x=120:y=160:w=1680:h=760:color={accent_hex}@0.12:t=fill,"
        f"drawbox=x=120:y=160:w=1680:h=760:color={accent_hex}:t=6,"
        f"drawbox=x=180:y=260:w=420:h=24:color={accent_hex}:t=fill,"
        f"drawbox=x=180:y=340:w=1100:h=56:color={fg_hex}@0.85:t=fill,"
        f"drawbox=x=180:y=430:w=820:h=36:color={fg_hex}@0.45:t=fill,"
        f"drawbox=x=180:y=560:w=1560:h=28:color={accent_hex}@0.25:t=fill,"
        f"drawbox=x=180:y=560:w=960:h=28:color={accent_hex}:t=fill"
    )
    cmd = [
        ffmpeg_bin,
        "-y",
        "-f",
        "lavfi",
        "-i",
        f"color=c={bg_hex}:s=1920x1080:r={fps}:d={duration:.3f}",
        "-vf",
        vf,
        "-c:v",
        "libx264",
        "-pix_fmt",
        "yuv420p",
        out_mp4,
    ]
    subprocess.run(cmd, check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)


def main() -> None:
    parser = argparse.ArgumentParser(description="Render motion graphic template to MP4")
    parser.add_argument("--template", required=True, help="Template ID (e.g. stat-card)")
    parser.add_argument("--out", required=True, help="Output MP4 path")
    parser.add_argument("--duration", type=float, default=3.0)
    parser.add_argument("--fps", type=int, default=30)
    parser.add_argument("--palette", default="paper")
    parser.add_argument("--bg", default="grain")
    parser.add_argument("--card", default="lifted")
    parser.add_argument("--font", default="chakra")
    parser.add_argument("--data", default="", help="Optional JSON override string")
    parser.add_argument(
        "--html",
        default=str(Path(__file__).resolve().parent.parent / "graphics" / "index.html"),
    )
    args = parser.parse_args()

    ffmpeg_bin = find_bin("ffmpeg")
    used_pw = render_with_playwright(
        args.html,
        args.template,
        args.out,
        args.duration,
        args.fps,
        args.palette,
        args.bg,
        args.card,
        args.font,
        args.data,
        ffmpeg_bin,
    )
    if not used_pw:
        render_fallback_ffmpeg(
            args.template,
            args.out,
            args.duration,
            args.fps,
            args.palette,
            args.data,
            ffmpeg_bin,
        )
        print(f"Rendered {args.template} -> {args.out} (FFmpeg fallback; install playwright for full HTML/CSS rendering)")
    else:
        print(f"Rendered {args.template} -> {args.out} (Playwright Chromium)")


if __name__ == "__main__":
    main()
