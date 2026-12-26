cd /tmp/claude-0/s/943406918497/scratchpad
ffmpeg -v error -y -framerate 30 -i film2/%05d.jpg -i mix.wav -vf "scale=1440:1080:flags=bicubic,eq=contrast=1.04:brightness=.015:gamma=1.08,ass=caps.ass,format=yuv420p" -af "loudnorm=I=-14:TP=-1.5:LRA=9,aresample=48000" -c:v libx264 -crf 18 -preset medium -c:a aac -b:a 192k -movflags +faststart -shortest zero_effort.mp4
