#!/usr/bin/env python3
"""End-to-end AI video editing orchestrator with parallel rendering & stage benchmarks."""

import argparse
import json
import subprocess
import sys
import time
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path


def run_step(cmd):
    subprocess.run(cmd, check=True)


def main() -> None:
    parser = argparse.ArgumentParser(description="Run full AI video editing pipeline with benchmarks")
    parser.add_argument("input", help="Input A-roll video")
    parser.add_argument("--out", default="output/final.mp4", help="Final output MP4")
    parser.add_argument("--palette", default="paper", help="Style palette")
    parser.add_argument("--font", default="chakra", help="Font pairing")
    parser.add_argument("--workers", type=int, default=3, help="Parallel graphic render workers")
    args = parser.parse_args()

    root = Path(__file__).resolve().parent
    out_dir = Path(args.out).parent
    out_dir.mkdir(parents=True, exist_ok=True)
    cut_video = str(out_dir / "cut_aroll.mp4")
    plan_path = str(out_dir / "edit_plan.json")

    t0 = time.perf_counter()
    # 1. VAD Cut
    t_vad_start = time.perf_counter()
    run_step([sys.executable, str(root / "vad_cut.py"), args.input, "--out-video", cut_video, "--out-plan", plan_path])
    t_vad = time.perf_counter() - t_vad_start

    with open(plan_path, "r", encoding="utf-8") as f:
        plan = json.load(f)

    # 2. Auto-assign overlays across the cut timeline
    cut_dur = max(1.0, plan["cut_duration"])
    templates = [
        ("stat-card", 0.5, min(3.5, cut_dur * 0.45)),
        ("timeline-steps", min(cut_dur * 0.5, cut_dur - 2.5), min(cut_dur, cut_dur * 0.5 + 2.5)),
    ]
    overlays = []
    for idx, (tpl, start, end) in enumerate(templates):
        if end - start < 0.8:
            continue
        ov_path = str(out_dir / f"overlay_{idx}_{tpl}.mp4")
        overlays.append({"template": tpl, "start": round(start, 3), "end": round(end, 3), "video_path": ov_path})

    # 3. Parallel graphic rendering
    t_render_start = time.perf_counter()
    with ThreadPoolExecutor(max_workers=args.workers) as pool:
        futures = []
        for ov in overlays:
            dur = ov["end"] - ov["start"]
            futures.append(
                pool.submit(
                    run_step,
                    [
                        sys.executable,
                        str(root / "render_graphic.py"),
                        "--template",
                        ov["template"],
                        "--out",
                        ov["video_path"],
                        "--duration",
                        f"{dur:.3f}",
                        "--palette",
                        args.palette,
                        "--font",
                        args.font,
                    ],
                )
            )
        for fut in futures:
            fut.result()
    t_render = time.perf_counter() - t_render_start

    plan["overlays"] = overlays
    with open(plan_path, "w", encoding="utf-8") as f:
        json.dump(plan, f, indent=2)

    # 4. Composite
    t_comp_start = time.perf_counter()
    run_step([sys.executable, str(root / "composite.py"), "--plan", plan_path, "--out", args.out])
    t_comp = time.perf_counter() - t_comp_start
    total = time.perf_counter() - t0

    print("\n--- Pipeline Benchmark ---")
    print(f"VAD Cut   : {t_vad:.2f}s")
    print(f"Render    : {t_render:.2f}s ({len(overlays)} overlays, {args.workers} workers)")
    print(f"Composite : {t_comp:.2f}s")
    print(f"Total     : {total:.2f}s -> {args.out}")


if __name__ == "__main__":
    main()
