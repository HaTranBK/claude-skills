#!/usr/bin/env bash
# init.sh <workspace>: create (or refresh the scripts of) a video workspace. Never overwrites stories, src/videos or out.
set -euo pipefail
S=$(cd "$(dirname "$0")/.." && pwd); W=${1:?usage: init.sh <workspace>}
mkdir -p "$W"/{stories,src/videos,public,out}
for f in package.json package-lock.json stills.mjs src/art.ts src/kit.tsx src/thumb.tsx; do [ -e "$W/$f" ] || cp "$S/template/$f" "$W/$f"; done
[ -d "$W/node_modules" ] || (cd "$W" && npm ci --silent)
echo "workspace ready: $W"
