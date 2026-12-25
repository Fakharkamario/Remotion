cd /tmp/claude-0/s/943406918497/scratchpad
v3/bin/python build.py felax
for n in marlon sophia mia andrew; do
  until [ -e gen/${n}_body.lat ]; do sleep 3; done; sleep 2
  v3/bin/python -W ignore dec.py ${n}_head 26000 2 > d1.log 2>&1 & v3/bin/python -W ignore dec.py ${n}_body 30000 2 > d2.log 2>&1 & wait
  tail -qn1 d1.log d2.log; v3/bin/python build.py $n
done
for n in marlon sophia mia andrew; do ve/bin/python bank.py $n 0 2 2>&1 | tail -1 & ve/bin/python bank.py $n 1 2 2>&1 | tail -1 & wait; done
echo ALLDONE
