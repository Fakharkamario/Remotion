#!/bin/bash
# Render the picture and add the sound -> out/tearhere/tear_here.mp4
# usage: REMOTION_CHROME=<chrome> shorts/tearhere/render.sh [bundle dir]
set -e; cd "$(dirname "$0")/../.."; O=out/tearhere; mkdir -p $O
npx remotion render ${1:-src/index.ts} TearHere $O/silent.mp4 --muted --codec h264 --crf 15 --gl=swangle --concurrency=4 --timeout=120000 --browser-executable=$REMOTION_CHROME --log=error
ffmpeg -v error -y -i $O/silent.mp4 -i shorts/tearhere/audio/mix.wav -map 0:v:0 -map 1:a:0 -vf "scale=in_range=full:out_range=tv,format=yuv420p" -c:v libx264 -preset medium -crf 18 -colorspace bt709 -color_primaries bt709 -color_trc bt709 -c:a aac -b:a 256k -movflags +faststart $O/tear_here.mp4
