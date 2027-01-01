#!/bin/bash
# run.sh <shot> <start> <end> [render.py flags]; needs WORK (scratch dir with as2/, ui2/, v/)
export DESK_ASSETS=$WORK/as2 DESK_TMP=$WORK/tx2; mkdir -p $DESK_TMP
exec $WORK/v/bin/python "$(dirname "$0")/render.py" "$@" --ui $WORK/ui2
