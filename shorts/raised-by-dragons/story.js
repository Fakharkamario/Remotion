// What if you were raised by dragons? All original drawing, sets and shots, on top of the Inkorama engine.
import {cast} from '/project/rig2.js';import {props2D} from '/project/sprites.js';import {sets,props} from '/project/world.js';import {overlays} from '/project/overlays.js';
import s1 from '/project/s1.js';import s2 from '/project/s2.js';import s3 from '/project/s3.js';import s4 from '/project/s4.js';import s5 from '/project/s5.js';
// a start that lands a rounding error after a frame would give that frame a time below zero, which stops the render
// the engine holds a camera on its last key unless that key has a time, so the last key gets the end of its shot
const camEnds=(l,end)=>{l.forEach((s,i)=>{const k=s.cam,z=Array.isArray(k)&&k.length>1&&k[k.length-1];if(z&&z.t===undefined)s.cam=[...k.slice(0,-1),{...z,t:Math.round(((l[i+1]?l[i+1].start:end)-s.start)*1000)/1000}];});return l;};
const onFrame=l=>{for(const s of l){const f=Math.round(s.start*25)/25;if(s.start>f&&s.start-f<1e-6)s.start=f;}return l;};
export default vo=>({dur:vo.dur,lines:[...vo.lines,...vo.lines.filter(l=>l.who==='grandpa').map(l=>({...l,who:'gpahead'})),...vo.lines.filter(l=>l.who==='king').map(l=>({...l,who:'kingA'}))],cast:{...cast,...props2D},sets,props,overlays,shots:camEnds(onFrame([...s1(vo),...s2(vo),...s3(vo),...s4(vo),...s5(vo)]),vo.dur)});
