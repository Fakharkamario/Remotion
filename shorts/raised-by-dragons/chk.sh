# chk.sh N : contact sheet of section N only
. /tmp/claude-0/s/643718226774/scratchpad/d.sh
cat > t$1.js <<E
import st from '/project/story.js';import x from '/project/s$1.js';
export default vo=>{const a=st(vo);a.shots=x(vo);const z=a.shots[0].start;a.shots.forEach(s=>s.start-=z);const nx=vo.lines.find(l=>l.start>a.shots.at(-1).start+z+.2);a.dur=a.shots.at(-1).start+2;a.lines=a.lines.map(l=>({...l,start:l.start-z,end:l.end-z}));return a;};
E
rm -f out/sheet_*; timeout 170 python3 $D/scripts/render.py . sheet --story t$1.js --size 1920x1080; rm t$1.js
