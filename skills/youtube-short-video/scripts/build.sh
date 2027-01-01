#!/usr/bin/env bash
# build.sh <slug>...: run inside a workspace. Voice -> music -> 2K render -> word check.
# Existing out/<slug>.mp4 is never overwritten; use a new slug for a new version.
set -euo pipefail
S=$(cd "$(dirname "$0")" && pwd)
VD=~/.claude/plugins/data/feature-guide-techcoop-claude-plugins/voice
P=$(ls -d ~/.claude/plugins/cache/techcoop-claude-plugins/feature-guide/*/ | sort -V | tail -1)
[ -x "$VD/.venv/bin/python" ] || bash "$P/shared/scripts/setup-voice.sh" "${P%/}" "$VD"
GPU=${GPU_DIR:-$HOME/Videos/kho-video/gpu}
PY="$VD/.venv/bin/python"
if [ -x "$GPU/.venv/bin/python" ] && [ -x "$GPU/omnivoice/src/build/omnivoice-tts" ] && nvidia-smi -L >/dev/null 2>&1; then PY="$GPU/.venv/bin/python"; fi
[ -x .stt/bin/python ] || { uv venv --quiet --python 3.12 .stt && uv pip install --quiet --python .stt/bin/python faster-whisper 'av<16'; }

# One process per video, so a failed one does not stop the rest of a batch.
if [ $# -gt 1 ]; then
  rc=0; for slug in "$@"; do bash "$S/build.sh" "$slug" || { echo "FAILED $slug"; rc=1; }; done; exit $rc
fi

for slug in "$@"; do
  [ -e "out/$slug.mp4" ] && { echo "skip $slug: out/$slug.mp4 exists"; continue; }
  echo "$(date +%T) voice $slug ($PY)"
  "$PY" "$P/shared/scripts/voice.py" generate "stories/$slug" --lead 0.05 --tail 0.2 | tail -1
  cp "stories/$slug/voice/voice.json" "stories/$slug/voice/script.json" "src/videos/$slug/"
  cp "stories/$slug/voice/narration.wav" "public/$slug.wav"
  "$VD/.venv/bin/python" "$S/music.py" "$slug"
  echo "$(date +%T) render $slug"
  npx remotion render "src/videos/$slug/index.tsx" Video "out/$slug.part.mp4" --scale=1.3333333333333333 --gl=angle \
    --browser-executable=/usr/bin/google-chrome --chrome-mode=chrome-for-testing --concurrency=4 --log=error
  mv "out/$slug.part.mp4" "out/$slug.mp4"
  .stt/bin/python "$S/check.py" "$slug"
  echo "$(date +%T) DONE out/$slug.mp4"
done
