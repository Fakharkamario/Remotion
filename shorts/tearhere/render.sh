#!/bin/bash
# Render each shot in its own process (shadows can go stale in a browser tab that crosses a cut), join, add sound.
# usage: REMOTION_CHROME=<chrome> shorts/tearhere/render.sh [bundle dir]
set -e; cd "$(dirname "$0")/../.."; O=out/tearhere; mkdir -p $O/shots; B=${1:-src/index.ts}
C=(0 69 138 222 309 393 435 477 582 639 711 810 900 1056 1170); : > $O/shots/list.txt
for i in $(seq 0 13); do
  npx remotion render $B TearHere $O/shots/$i.mp4 --muted --codec h264 --crf 15 --gl=swangle --concurrency=4 --frames=${C[$i]}-$((${C[$i+1]}-1)) --timeout=120000 --browser-executable=$REMOTION_CHROME --log=error
  echo "file $i.mp4" >> $O/shots/list.txt; echo "shot $i done"
done
ffmpeg -v error -y -f concat -i $O/shots/list.txt -i shorts/tearhere/audio/mix.wav -map 0:v:0 -map 1:a:0 -vf "scale=in_range=full:out_range=tv,format=yuv420p" -r 30 -c:v libx264 -preset medium -crf 18 -colorspace bt709 -color_primaries bt709 -color_trc bt709 -c:a aac -b:a 256k -movflags +faststart $O/tear_here.mp4
