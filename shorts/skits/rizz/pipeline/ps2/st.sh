# st.sh t1,t2,.. (up to 6) -> chk/x.jpg contact sheet from the 3D scene
S=/tmp/claude-0/s/943406918497/scratchpad; rm -f $S/chk/fr/*.jpg; cd /home/user/Remotion; node shorts/skits/rizz/set/frames.mjs $S/chk/fr 960 720 $1; cd $S/chk/fr; ffmpeg -v error -y -framerate 1 -i %05d.jpg -vf "tile=3x2" -frames:v 1 ../x.jpg
