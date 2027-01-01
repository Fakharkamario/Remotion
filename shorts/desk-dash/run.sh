#!/bin/bash
# run.sh <shot> <start> <end> [render.py flags]; needs WORK (scratch dir with as/, ui/, v/)
export DESK_ASSETS=$WORK/as DESK_TMP=$WORK/tx; mkdir -p $DESK_TMP
exec $WORK/v/bin/python "$(dirname "$0")/render.py" "$@" --ui $WORK/ui
