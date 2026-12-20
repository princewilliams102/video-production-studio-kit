#!/usr/bin/env bash
# extract_shots.sh — technical probe + scene-cut frames + local transcript
# for the video-recreation-brief skill.
#
# Usage: extract_shots.sh <video_path> [output_dir]
#
# Produces, inside output_dir:
#   specs.txt / specs.json   — resolution, fps, duration, codecs, bitrate
#   cuts.txt                 — raw scene-cut timestamps
#   frame_times.txt          — index + timestamp for each extracted frame
#   frames/fNN_tSS.SS.jpg    — one frame just after each cut, for vision review
#   audio.wav                — 16kHz mono audio, ready for whisper-cli
#   transcript.vtt/.txt      — word-level timestamped transcript (if whisper is set up)
set -euo pipefail

VIDEO="$1"
OUT="${2:-./video-recreation-brief-scratch}"
SKILL_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
MODEL_DIR="$SKILL_DIR/models"

mkdir -p "$OUT/frames"

echo "== Tech specs =="
ffprobe -v quiet -print_format json -show_format -show_streams "$VIDEO" > "$OUT/specs.json"
python3 - "$OUT/specs.json" <<'PY' | tee "$OUT/specs.txt"
import json, sys
d = json.load(open(sys.argv[1]))
v = next(s for s in d["streams"] if s["codec_type"] == "video")
a = next((s for s in d["streams"] if s["codec_type"] == "audio"), None)
print(f"Resolution: {v['width']}x{v['height']} ({v.get('display_aspect_ratio', '?')})")
print(f"FPS: {v.get('avg_frame_rate')}")
print(f"Duration: {float(d['format']['duration']):.2f}s")
print(f"Video codec: {v['codec_name']}, bitrate: {int(d['format'].get('bit_rate', 0)) / 1e6:.2f}Mbps")
if a:
    print(f"Audio codec: {a['codec_name']}, {a.get('sample_rate')}Hz, {a.get('channels')}ch")
PY

echo ""
echo "== Detecting scene cuts =="
ffprobe -v quiet -f lavfi -i "movie=$VIDEO,select=gt(scene\,0.35)" \
  -show_entries frame=pts_time -of csv=p=0 > "$OUT/cuts.txt"
echo "$(wc -l < "$OUT/cuts.txt" | tr -d ' ') cuts detected"

echo ""
echo "== Extracting one frame per cut =="
DURATION=$(python3 -c "import json;print(json.load(open('$OUT/specs.json'))['format']['duration'])")
python3 -c "
cuts = [float(x) for x in open('$OUT/cuts.txt') if x.strip()]
d = $DURATION
times = [0.0] + [c + 0.2 for c in cuts if c + 0.2 < d] + [max(d - 0.2, 0.0)]
for i, t in enumerate(times):
    print(f'{i:02d} {t:.2f}')
" > "$OUT/frame_times.txt"

while read -r idx t; do
  ffmpeg -y -ss "$t" -i "$VIDEO" -frames:v 1 -q:v 3 "$OUT/frames/f${idx}_t${t}.jpg" -loglevel error
done < "$OUT/frame_times.txt"
echo "$(ls "$OUT/frames" | wc -l | tr -d ' ') frames written to $OUT/frames/"

echo ""
echo "== Extracting audio =="
ffmpeg -y -i "$VIDEO" -ar 16000 -ac 1 -c:a pcm_s16le "$OUT/audio.wav" -loglevel error

echo ""
echo "== Transcribing locally =="
MODEL=""
for cand in "$MODEL_DIR/ggml-base.en.bin" "$HOME/.cache/whisper-cpp/ggml-base.en.bin" \
            "/opt/homebrew/share/whisper-cpp-models/ggml-base.en.bin"; do
  if [ -f "$cand" ]; then MODEL="$cand"; break; fi
done

if ! command -v whisper-cli >/dev/null 2>&1; then
  echo "NEEDS_SETUP: whisper-cli is not installed."
  echo "See references/setup-whisper.md before transcribing — do not skip the permission step for installs/downloads."
elif [ -z "$MODEL" ]; then
  echo "NEEDS_SETUP: whisper-cli is installed but no model file was found."
  echo "See references/setup-whisper.md to fetch one (ask the user first; cache it in $MODEL_DIR so this never has to happen again)."
else
  whisper-cli -m "$MODEL" -f "$OUT/audio.wav" -ml 1 -of "$OUT/transcript" -otxt -ovtt 2>&1 | tail -3
  echo "Transcript written to $OUT/transcript.vtt and $OUT/transcript.txt"
fi

echo ""
echo "== Done =="
echo "Next steps (do these yourself, this script can't do them):"
echo "1. Read the frames in $OUT/frames/ to classify each as ON-CAMERA or VOICEOVER-ONLY."
echo "2. Cross-reference $OUT/transcript.vtt timestamps against $OUT/frame_times.txt to build the timeline."
echo "3. Write the deliverable per SKILL.md's template."
