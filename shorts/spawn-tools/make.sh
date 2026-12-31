#!/bin/bash
# make.sh voice|sheet|stills <t,t>|mix|render <video_dir>   needs SKILL (skill copy) and KOKORO (model dir)
set -e; T=$(cd "$(dirname "$0")"; pwd); cmd=$1; cd "$2"; R=$SKILL/scripts; N=$(basename "$PWD"); O=$T/../../out/$N; mkdir -p "$O"
plan(){ python3 $R/render.py story.js --timing timing.json --plan; }
case $cmd in
 voice) python3 $T/make_voice.py $KOKORO . ; ffmpeg -v error -y -i raw.wav -af "highpass=f=65,equalizer=f=130:t=q:w=1:g=2.5,equalizer=f=3200:t=q:w=1.2:g=1.5,acompressor=threshold=-20dB:ratio=2.5:attack=8:release=120:makeup=2,alimiter=limit=0.9" -ar 44100 voice.wav; rm raw.wav;;
 sheet) python3 $R/render.py story.js --plan >/dev/null; python3 $R/align.py story.plan.json voice.wav timing.json 2>&1 | grep -E "match|WARN|No speech"; python3 $T/pad_timing.py; python3 $R/render.py story.js --timing timing.json --plan --sheet $O/sheet.jpg;;
 stills) python3 $R/render.py story.js $O/st --timing timing.json --stills $3 >/dev/null;;
 mix) plan | head -60 | grep -E "shots,|note"; python3 $R/sound.py story.plan.json mix.wav --voice voice.wav --timing timing.json;;
 render) python3 $R/render.py story.js -o $O/$N.mp4 --audio mix.wav --timing timing.json --workers 4 --crf 25;;
esac
