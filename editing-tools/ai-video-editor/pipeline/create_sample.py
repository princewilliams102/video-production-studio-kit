#!/usr/bin/env python3
"""Generate a synthetic A-roll test video with speech-like audio bursts and silence gaps."""

import os
import shutil
import subprocess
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


def main() -> None:
    ffmpeg_bin = find_bin("ffmpeg")
    out = Path(__file__).resolve().parent.parent / "sample_aroll.mp4"

    # 10s video: audio active at 0.5-3.0s and 5.0-8.5s, silent elsewhere
    audio_expr = (
        "aevalsrc="
        "'if(between(t,0.5,3.0)+between(t,5.0,8.5), 0.35*sin(2*PI*220*t), 0)'"
        ":s=16000:d=10"
    )
    cmd = [
        ffmpeg_bin,
        "-y",
        "-f",
        "lavfi",
        "-i",
        "testsrc2=size=1920x1080:rate=30:duration=10",
        "-f",
        "lavfi",
        "-i",
        audio_expr,
        "-c:v",
        "libx264",
        "-pix_fmt",
        "yuv420p",
        "-c:a",
        "aac",
        "-b:a",
        "128k",
        str(out),
    ]
    subprocess.run(cmd, check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    print(f"Created synthetic sample A-roll -> {out}")


if __name__ == "__main__":
    main()
