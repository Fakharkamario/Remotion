#!/usr/bin/env bash
# Three programs, one hunt: a host, a guest that finds it, and one on a bad link that drops out.
cd "$(dirname "$0")/.."; G=${GODOT:-godot}; OUT=${1:-/tmp}; HUNT=${2:-duel}
run() { timeout 260 stdbuf -oL "$G" --headless res://tests/lan.tscn -- "$@"; echo "exit $?"; }
python3 -I tests/bad_link.py 47900 47811 30 12 5 & LINK=$!
run host 47811 2 "$HUNT" >"$OUT/lan_host.log" 2>&1 & H=$!
sleep 3
run guest find Ada >"$OUT/lan_ada.log" 2>&1 & A=$!
run guest 47900 Bo drop >"$OUT/lan_bo.log" 2>&1 & B=$!
wait $H $A $B; kill $LINK
grep -hE '  ok|FAIL|checks|table|exit|SCRIPT ERROR|^ERROR' "$OUT"/lan_{host,ada,bo}.log | awk '!s[$0]++'
