#!/usr/bin/env bash
# Local working copy of the installed Inkorama skill plus this film's own puppets, sets and pictures. The copy stays out of git (its licence).
set -e; cd "$(dirname "$0")"
S=$(ls -d "$HOME"/.claude/plugins/synced/*/inkorama-animation/skills/inkorama-animation | head -1)
mkdir -p kit; rm -rf kit/studio kit/scripts; cp -r "$S/studio" "$S/scripts" "$S/LICENSE" kit/
for f in puppets.js mundos.js cuadros.js; do ln -sf "../../$f" "kit/studio/$f"; done
python3 patch_kit.py; bash kit/scripts/setup.sh | tail -1
