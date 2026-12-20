#!/usr/bin/env python3
"""Composite rendered motion graphics onto cut A-roll footage using FFmpeg."""

import argparse
import json
import os
import shutil
import subprocess
from pathlib import Path
from typing import Dict, List


def find_bin(name: str) -> str:
    found = shutil.which(name)
    if found:
        return found
    for prefix in ("/opt/homebrew/bin", "/usr/local/bin"):
        candidate = os.path.join(prefix, name)
        if os.path.isfile(candidate):
            return candidate
    raise FileNotFoundError(f"Required binary '{name}' not found.")


def composite_timeline(
    aroll_path: str,
    overlays: List[Dict],
    output_path: str,
    ffmpeg_bin: str,
    pip_facecam: bool = True,
) -> None:
    """Overlay motion graphic clips onto A-roll with optional PiP facecam."""
    Path(output_path).parent.mkdir(parents=True, exist_ok=True)
    if not overlays:
        shutil.copyfile(aroll_path, output_path)
        return

    cmd = [ffmpeg_bin, "-y", "-i", aroll_path]
    for ov in overlays:
        cmd.extend(["-itsoffset", f"{ov['start']:.3f}", "-i", ov["video_path"]])

    filters: List[str] = ["[0:v]scale=1920:1080:force_original_aspect_ratio=decrease,pad=1920:1080:(ow-iw)/2:(oh-ih)/2[base]"]
    current_label = "base"

    for idx, ov in enumerate(overlays, start=1):
        start = ov["start"]
        end = ov["end"]
        next_label = f"v{idx}"
        filters.append(f"[{idx}:v]scale=1920:1080[ov{idx}]")
        filters.append(
            f"[{current_label}][ov{idx}]overlay=0:0:enable='between(t,{start:.3f},{end:.3f})'[{next_label}]"
        )
        current_label = next_label

        if pip_facecam:
            pip_label = f"vp{idx}"
            filters.append(f"[0:v]scale=380:214[cam{idx}]")
            filters.append(
                f"[{current_label}][cam{idx}]overlay=W-w-64:H-h-64:enable='between(t,{start:.3f},{end:.3f})'[{pip_label}]"
            )
            current_label = pip_label

    cmd.extend(
        [
            "-filter_complex",
            ";".join(filters),
            "-map",
            f"[{current_label}]",
            "-map",
            "0:a?",
            "-c:v",
            "libx264",
            "-preset",
            "veryfast",
            "-crf",
            "18",
            "-c:a",
            "copy",
            output_path,
        ]
    )
    subprocess.run(cmd, check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)


def main() -> None:
    parser = argparse.ArgumentParser(description="Composite A-roll and motion graphics")
    parser.add_argument("--plan", required=True, help="Path to edit_plan.json")
    parser.add_argument("--out", default="output/final.mp4", help="Final composited MP4")
    parser.add_argument("--no-pip", action="store_true", help="Disable facecam PiP during overlays")
    args = parser.parse_args()

    with open(args.plan, "r", encoding="utf-8") as f:
        plan = json.load(f)

    ffmpeg_bin = find_bin("ffmpeg")
    composite_timeline(
        plan["cut_video"],
        plan.get("overlays", []),
        args.out,
        ffmpeg_bin,
        pip_facecam=not args.no_pip,
    )
    print(f"Composited final video -> {args.out}")


if __name__ == "__main__":
    main()
