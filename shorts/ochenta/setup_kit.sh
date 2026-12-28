#!/bin/bash
# Local, git-ignored working copy of the animation engine: the skill's files plus this film's additions on top of the animals film.
set -e
cd "$(dirname "$0")"
K=$(ls -d ~/.claude/plugins/synced/*/inkorama-animation/skills/inkorama-animation | head -1)
rm -rf kit; mkdir kit; cp -r "$K/scripts" "$K/studio" kit/
A=../../../animales
ln -sf "$A/reparto.js" kit/studio/reparto0.js
for f in puppets mundos cuadros; do ln -sf "$A/$f.js" "kit/studio/${f}0.js"; ln -sf "../../$f.js" "kit/studio/$f.js"; done
python3 ../animales/patch_kit.py
python3 patch2.py
bash kit/scripts/setup.sh
