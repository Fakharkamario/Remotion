#!/bin/bash
# Local, git-ignored working copy of the animation engine: the skill's files, then the animals film (…0.js), the 80-years film (…1.js), the god film (…2.js) and this one.
set -e
cd "$(dirname "$0")"
K=$(ls -d ~/.claude/plugins/synced/*/inkorama-animation/skills/inkorama-animation | head -1)
rm -rf kit; mkdir kit; cp -r "$K/scripts" "$K/studio" kit/
A=../../../animales;B=../../../ochenta
D=../../../dios
ln -sf "$A/reparto.js" kit/studio/reparto0.js;ln -sf "$B/reparto.js" kit/studio/reparto1.js;ln -sf "$D/reparto.js" kit/studio/reparto2.js
for f in puppets mundos cuadros; do ln -sf "$A/$f.js" "kit/studio/${f}0.js"; ln -sf "$B/$f.js" "kit/studio/${f}1.js"; ln -sf "$D/$f.js" "kit/studio/${f}2.js"; ln -sf "../../$f.js" "kit/studio/$f.js"; done
python3 ../animales/patch_kit.py
python3 ../ochenta/patch2.py
python3 ../dios/patch3.py
python3 patch4.py
bash kit/scripts/setup.sh
