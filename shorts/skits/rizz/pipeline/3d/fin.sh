cd /tmp/claude-0/s/943406918497/scratchpad
ffmpeg -v error -y -framerate 30 -i film/%05d.jpg -i mix.wav -vf "eq=contrast=1.05:brightness=.02:saturation=1.06:gamma=1.14,unsharp=5:5:.45,vignette=PI/14,ass=caps.ass,format=yuv420p" -af "loudnorm=I=-14:TP=-1.5:LRA=9,aresample=48000" -c:v libx264 -crf 19 -preset medium -c:a aac -b:a 192k -movflags +faststart -shortest zero_effort.mp4
ffprobe -v error -show_entries stream=width,height,nb_frames,duration -of csv=p=0 zero_effort.mp4
ffmpeg -hide_banner -i zero_effort.mp4 -vf "blackdetect=d=0.1,freezedetect=n=-65dB:d=0.35" -af ebur128=peak=true -f null - 2>&1 | grep -E "black_start|freeze_|I:  |Peak:" | tail -8
