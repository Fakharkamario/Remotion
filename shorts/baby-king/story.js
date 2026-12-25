// What if you were born a baby king, but understood everything? All original drawing, sets and shots, on top of the Inkorama engine.
import {cast} from '/project/cast2.js';import {sets,props} from '/project/world2.js';import {overlays} from '/project/overlays.js';
import s1 from '/project/s1.js';import s2 from '/project/s2.js';import s3 from '/project/s3.js';import s4 from '/project/s4.js';import s5 from '/project/s5.js';import s6 from '/project/s6.js';
// a start that lands a rounding error after a frame would give that frame a time below zero, which stops the render
// the engine jumps to the last camera key unless that key has a time, so the last key gets the end of its shot
export const camEnds=(l,end)=>{l.forEach((s,i)=>{const k=s.cam,z=Array.isArray(k)&&k.length>1&&k[k.length-1];if(z&&z.t===undefined)s.cam=[...k.slice(0,-1),{...z,t:Math.round(((l[i+1]?l[i+1].start:end)-s.start)*1000)/1000}];});return l;};
export const onFrame=l=>{for(const s of l){const f=Math.round(s.start*25)/25;if(s.start>f&&s.start-f<1e-6)s.start=f;}return l;};
const twin=(vo,a,b)=>vo.lines.filter(l=>l.who===a).map(l=>({...l,who:b}));
export default vo=>({dur:vo.dur,lines:[...vo.lines,...twin(vo,'uncle','uncleP'),...twin(vo,'queen','queenN')],cast,sets,props,overlays,shots:camEnds(onFrame([s1,s2,s3,s4,s5,s6].flatMap(f=>f(vo))),vo.dur)});
