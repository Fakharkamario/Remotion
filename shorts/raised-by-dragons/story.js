// What if you were raised by dragons? All original drawing, sets and shots, on top of the Inkorama engine.
import {cast} from '/project/rig2.js';import {props2D} from '/project/sprites.js';import {sets,props} from '/project/world.js';import {overlays} from '/project/overlays.js';
import s1 from '/project/s1.js';import s2 from '/project/s2.js';import s3 from '/project/s3.js';import s4 from '/project/s4.js';import s5 from '/project/s5.js';
export default vo=>({dur:vo.dur,lines:[...vo.lines,...vo.lines.filter(l=>l.who==='grandpa').map(l=>({...l,who:'gpahead'})),...vo.lines.filter(l=>l.who==='king').map(l=>({...l,who:'kingA'}))],cast:{...cast,...props2D},sets,props,overlays,shots:[...s1(vo),...s2(vo),...s3(vo),...s4(vo),...s5(vo)]});
