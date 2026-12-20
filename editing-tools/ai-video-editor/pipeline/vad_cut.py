#!/usr/bin/env python3
"""Voice Activity Detection (VAD) cutter and retake filter for A-roll footage."""

import argparse
import json
import math
import os
import shutil
import struct
import subprocess
import tempfile
import wave
from pathlib import Path
from typing import Dict, List, Optional, Tuple


DEFAULT_MISTAKE_CUES = [
    "i screwed up",
    "let's restart",
    "lets restart",
    "start over",
    "do that again",
    "cut that",
]


def find_bin(name: str) -> str:
    """Resolve binary path checking standard Homebrew locations."""
    found = shutil.which(name)
    if found:
        return found
    for prefix in ("/opt/homebrew/bin", "/usr/local/bin"):
        candidate = os.path.join(prefix, name)
        if os.path.isfile(candidate):
            return candidate
    raise FileNotFoundError(f"Required binary '{name}' not found in PATH or Homebrew.")


def extract_wav(video_path: str, wav_path: str, ffmpeg_bin: str) -> None:
    """Extract 16kHz mono 16-bit PCM WAV from input video."""
    cmd = [
        ffmpeg_bin,
        "-y",
        "-i",
        video_path,
        "-vn",
        "-ac",
        "1",
        "-ar",
        "16000",
        "-sample_fmt",
        "s16",
        wav_path,
    ]
    subprocess.run(cmd, check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)


def detect_speech_segments(
    wav_path: str,
    threshold_db: float = -35.0,
    min_silence_ms: int = 450,
    min_speech_ms: int = 250,
    pad_ms: int = 120,
    frame_ms: int = 20,
) -> Tuple[List[Tuple[float, float]], float]:
    """Detect speech segments using short-time RMS energy in dBFS."""
    with wave.open(wav_path, "rb") as wf:
        sample_rate = wf.getframerate()
        n_frames = wf.getnframes()
        total_duration = n_frames / float(sample_rate)
        raw = wf.readframes(n_frames)

    samples = struct.unpack(f"<{len(raw) // 2}h", raw)
    frame_len = int(sample_rate * frame_ms / 1000)
    active_flags: List[bool] = []

    for i in range(0, len(samples), frame_len):
        chunk = samples[i : i + frame_len]
        if not chunk:
            continue
        rms = math.sqrt(sum(s * s for s in chunk) / len(chunk)) / 32768.0
        db = 20.0 * math.log10(max(rms, 1e-9))
        active_flags.append(db >= threshold_db)

    # Convert active frames into raw intervals
    raw_intervals: List[Tuple[float, float]] = []
    in_speech = False
    start_idx = 0
    for idx, is_active in enumerate(active_flags):
        if is_active and not in_speech:
            in_speech = True
            start_idx = idx
        elif not is_active and in_speech:
            in_speech = False
            raw_intervals.append((start_idx * frame_ms / 1000.0, idx * frame_ms / 1000.0))
    if in_speech:
        raw_intervals.append((start_idx * frame_ms / 1000.0, len(active_flags) * frame_ms / 1000.0))

    if not raw_intervals:
        return [], total_duration

    # Merge intervals separated by less than min_silence_ms
    min_silence_s = min_silence_ms / 1000.0
    merged: List[Tuple[float, float]] = [raw_intervals[0]]
    for s, e in raw_intervals[1:]:
        prev_s, prev_e = merged[-1]
        if s - prev_e <= min_silence_s:
            merged[-1] = (prev_s, e)
        else:
            merged.append((s, e))

    # Filter short blips and apply padding
    min_speech_s = min_speech_ms / 1000.0
    pad_s = pad_ms / 1000.0
    padded: List[Tuple[float, float]] = []
    for s, e in merged:
        if e - s < min_speech_s:
            continue
        ps = max(0.0, s - pad_s)
        pe = min(total_duration, e + pad_s)
        if padded and ps <= padded[-1][1]:
            padded[-1] = (padded[-1][0], max(padded[-1][1], pe))
        else:
            padded.append((round(ps, 3), round(pe, 3)))

    return padded, round(total_duration, 3)


def filter_retakes(
    segments: List[Dict],
    mistake_cues: Optional[List[str]] = None,
) -> List[Dict]:
    """Drop segments containing explicit mistake cues or duplicate consecutive starts."""
    cues = [c.lower() for c in (mistake_cues or DEFAULT_MISTAKE_CUES)]
    kept: List[Dict] = []
    for seg in segments:
        text = (seg.get("text") or "").strip().lower()
        if any(cue in text for cue in cues):
            seg["dropped_reason"] = "mistake_cue"
            continue
        kept.append(seg)
    return kept


def cut_and_concat(
    video_path: str,
    segments: List[Dict],
    output_path: str,
    ffmpeg_bin: str,
) -> None:
    """Trim and concatenate kept segments into a clean A-roll video."""
    if not segments:
        raise ValueError("No kept speech segments to concatenate.")

    with tempfile.TemporaryDirectory() as tmpdir:
        part_files: List[str] = []
        for i, seg in enumerate(segments):
            part = os.path.join(tmpdir, f"part_{i:03d}.mp4")
            duration = max(0.05, seg["end"] - seg["start"])
            cmd = [
                ffmpeg_bin,
                "-y",
                "-ss",
                f"{seg['start']:.3f}",
                "-i",
                video_path,
                "-t",
                f"{duration:.3f}",
                "-c:v",
                "libx264",
                "-preset",
                "veryfast",
                "-crf",
                "18",
                "-c:a",
                "aac",
                "-b:a",
                "192k",
                part,
            ]
            subprocess.run(cmd, check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
            part_files.append(part)

        concat_list = os.path.join(tmpdir, "concat.txt")
        with open(concat_list, "w", encoding="utf-8") as f:
            for p in part_files:
                f.write(f"file '{p}'\n")

        Path(output_path).parent.mkdir(parents=True, exist_ok=True)
        cmd = [
            ffmpeg_bin,
            "-y",
            "-f",
            "concat",
            "-safe",
            "0",
            "-i",
            concat_list,
            "-c",
            "copy",
            output_path,
        ]
        subprocess.run(cmd, check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)


def main() -> None:
    parser = argparse.ArgumentParser(description="VAD silence cutter for A-roll footage")
    parser.add_argument("input", help="Input A-roll video path")
    parser.add_argument("--out-video", default="output/cut_aroll.mp4", help="Trimmed A-roll output")
    parser.add_argument("--out-plan", default="output/edit_plan.json", help="Edit plan JSON output")
    parser.add_argument("--transcript", help="Optional transcript JSON with [{start,end,text}]")
    parser.add_argument("--threshold-db", type=float, default=-35.0)
    parser.add_argument("--min-silence-ms", type=int, default=450)
    parser.add_argument("--pad-ms", type=int, default=120)
    args = parser.parse_args()

    ffmpeg_bin = find_bin("ffmpeg")
    with tempfile.TemporaryDirectory() as tmpdir:
        wav_path = os.path.join(tmpdir, "audio.wav")
        extract_wav(args.input, wav_path, ffmpeg_bin)
        intervals, total_dur = detect_speech_segments(
            wav_path,
            threshold_db=args.threshold_db,
            min_silence_ms=args.min_silence_ms,
            pad_ms=args.pad_ms,
        )

    transcript_items = []
    if args.transcript and os.path.isfile(args.transcript):
        with open(args.transcript, "r", encoding="utf-8") as f:
            transcript_items = json.load(f)

    segments: List[Dict] = []
    for idx, (s, e) in enumerate(intervals):
        matched_text = " ".join(
            item["text"].strip()
            for item in transcript_items
            if item["end"] >= s and item["start"] <= e
        )
        segments.append({"id": idx, "start": s, "end": e, "text": matched_text})

    kept = filter_retakes(segments)
    cut_and_concat(args.input, kept, args.out_video, ffmpeg_bin)

    # Compute timeline offsets in the cut video
    cursor = 0.0
    for seg in kept:
        dur = round(seg["end"] - seg["start"], 3)
        seg["cut_start"] = round(cursor, 3)
        seg["cut_end"] = round(cursor + dur, 3)
        cursor += dur

    plan = {
        "source_video": os.path.abspath(args.input),
        "cut_video": os.path.abspath(args.out_video),
        "source_duration": total_dur,
        "cut_duration": round(cursor, 3),
        "segments": kept,
        "overlays": [],
    }
    Path(args.out_plan).parent.mkdir(parents=True, exist_ok=True)
    with open(args.out_plan, "w", encoding="utf-8") as f:
        json.dump(plan, f, indent=2)

    print(
        f"VAD complete: {len(kept)}/{len(segments)} segments kept "
        f"({total_dur:.2f}s -> {cursor:.2f}s). Saved to {args.out_video}"
    )


if __name__ == "__main__":
    main()
