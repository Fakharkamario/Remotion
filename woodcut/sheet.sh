#!/bin/bash
# ./sheet.sh films/phone1975 <chapter> <step> <out.mp4>  contact sheet of one chapter
T=$(python3 -c "import json;print(','.join(s['name'] for s in json.load(open('$1/timing.json'))['shots'] if s['chapter']=='$2'))"); node engine/render.js $1/film.js --only $T --sheet $3 --out $4
