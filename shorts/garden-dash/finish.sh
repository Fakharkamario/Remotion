#!/bin/bash
# finish.sh <out.mp4>: soft highlight bloom, vignette, fine grain, sound. Needs WORK/gfinal/*.png
set -e; cd "$(dirname "$0")"; $WORK/v/bin/python mix.py $WORK/gmix.wav; L=$WORK/glist.txt; : > $L
for f in $WORK/gfinal/s*.png; do printf "file '%s'\nduration 0.0333333\n" $f >> $L; done
ffmpeg -v error -y -r 30 -f concat -safe 0 -i $L -i $WORK/gmix.wav -filter_complex "[0:v]setpts=N/30/TB,format=gbrp,split[a][b];[b]curves=all='0/0 0.72/0 0.95/0.75 1/1',gblur=sigma=26[g];[a][g]blend=all_mode=screen:all_opacity=0.28,vignette=angle=0.34,noise=alls=3:allf=t,scale=out_color_matrix=bt709:out_range=tv,format=yuv420p[v]" -map "[v]" -map 1:a -r 30 -c:v libx264 -crf 15 -preset slow -colorspace bt709 -color_primaries bt709 -color_trc bt709 -c:a aac -b:a 256k -movflags +faststart -shortest "$1"
