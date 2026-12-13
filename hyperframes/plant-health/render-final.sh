#!/usr/bin/env bash
# Final render with sampled motion blur, matching the reference's shutter blur.
#  1. HyperFrames renders the composition at 240fps (8 sub-frames per 30fps frame) with the
#     cheap gaussian velocity blur switched off (motionBlur = "sampled").
#  2. ffmpeg averages sub-frames 0-3 of every 8 (a 180° shutter) into one 30fps frame.
set -euo pipefail
cd "$(dirname "$0")"
mkdir -p renders
if [ "${SKIP_240:-0}" != "1" ]; then
  npx --yes hyperframes@0.8.114 render --fps 240 --crf 12 \
    --variables '{"motionBlur":"sampled"}' -o renders/plant-health-240.mp4
fi
ffmpeg -v error -y -i renders/plant-health-240.mp4 \
  -vf "tmix=frames=4:weights='1 1 1 1',select='eq(mod(n\,8)\,3)',setpts=N/(30*TB)" \
  -r 30 -c:v libx264 -crf 16 -preset slow -pix_fmt yuv420p -c:a copy -movflags +faststart \
  renders/plant-health.mp4
echo "wrote renders/plant-health.mp4"
