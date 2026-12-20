#!/bin/bash
set -euo pipefail

# Cutline / UGC Video Factory — Full VPS Editing Framework Installer
# Installs: FFmpeg, Python 3 venv, Faster-Whisper, FastAPI/Uvicorn, Ollama + Qwen 4, Node.js 20+, @remotion/cli, hyperframes

echo "=== [1/5] Installing system dependencies (FFmpeg, Python3, curl, ca-certificates, gnupg) ==="
sudo apt-get update -y
sudo apt-get install -y ffmpeg python3 python3-venv python3-pip curl ca-certificates gnupg

echo "=== [2/5] Installing Node.js 20+ & Remotion / HyperFrames CLI ==="
if ! command -v node >/dev/null 2>&1 || [ "$(node -v | sed 's/v//' | cut -d. -f1)" -lt 20 ]; then
  curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
  sudo apt-get install -y nodejs
fi
sudo npm install -g @remotion/cli hyperframes || echo "Note: install @remotion/cli or hyperframes manually if needed"

echo "=== [3/5] Installing Ollama & pulling Qwen 4 (VPS Editing Director) ==="
if ! command -v ollama >/dev/null 2>&1; then
  curl -fsSL https://ollama.com/install.sh | sh
fi
sudo systemctl enable --now ollama || true
ollama pull qwen2.5:7b || echo "Note: pull qwen4/qwen2.5 manually if custom tag is used"

echo "=== [4/5] Setting up Python editing environment ==="
APP_DIR="/opt/ugc-vps-editor"
sudo mkdir -p "$APP_DIR"
sudo chown -R "$USER":"$USER" "$APP_DIR"
python3 -m venv "$APP_DIR/venv"
"$APP_DIR/venv/bin/pip" install --upgrade pip
"$APP_DIR/venv/bin/pip" install fastapi "uvicorn[standard]" faster-whisper boto3 requests pydantic crawl4ai auto-editor yt-dlp rembg playwright opencv-python-headless
"$APP_DIR/venv/bin/crawl4ai-setup" || true
"$APP_DIR/venv/bin/playwright" install chromium || true
"$APP_DIR/venv/bin/playwright" install-deps chromium || true

echo "=== [5/5] Done! ==="
echo "Copy infra/cloud_drive.py, infra/vps/edit_server.py, and infra/vps/editor_mode_b.py into $APP_DIR/"
echo "Set env vars (VPS_BEARER_TOKEN, CLOUD_DRIVE_*, OLLAMA_MODEL=qwen2.5:7b, WORKER_CALLBACK_URL)"
echo "Run: $APP_DIR/venv/bin/uvicorn edit_server:app --host 0.0.0.0 --port 8080"
