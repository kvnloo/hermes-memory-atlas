#!/usr/bin/env bash
# Run e2e/memory-atlas.desktop.spec.ts inside a Hermes desktop checkout, on a private X display.
# usage: scripts/desktop-e2e.sh [hermes-agent checkout] [profile dir to seed skills/memories from]
set -euo pipefail
PKG=$(cd "$(dirname "$0")/.." && pwd)
HA=${1:-$HOME/.hermes/hermes-agent}; SEED=${2:-}
DESK=$HA/apps/desktop; SPEC=$DESK/e2e/memory-atlas.desktop.spec.ts
(cd "$PKG" && npm run -s build)
cp "$PKG/e2e/memory-atlas.desktop.spec.ts" "$SPEC"; trap 'rm -f "$SPEC"; kill ${XPID:-0} 2>/dev/null || true' EXIT
XV=$HOME/.local/opt/cua-e2e-x11/root/usr
if [ -z "${DISPLAY_FOR_E2E:-}" ] && [ -x "$XV/bin/Xvfb" ]; then
  LD_LIBRARY_PATH=$XV/lib "$XV/bin/Xvfb" :97 -screen 0 1280x860x24 >/dev/null 2>&1 & XPID=$!; sleep 1; DISPLAY_FOR_E2E=:97
fi
cd "$DESK"
env -u WAYLAND_DISPLAY DISPLAY=${DISPLAY_FOR_E2E:-:97} TMPDIR=/tmp MEMORY_ATLAS_PKG="$PKG" MEMORY_ATLAS_SEED="$SEED" MEMORY_ATLAS_VIDEO="${MEMORY_ATLAS_VIDEO:-}" \
  pnpm exec playwright test e2e/memory-atlas.desktop.spec.ts --reporter=list
