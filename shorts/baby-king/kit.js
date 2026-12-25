// Shot shorthand. Every shot starts on a spoken line (or a word in it), so the picture follows the voice.
import {spoon,sword} from '/project/rig2.js';
export const C=(px,py,pz,ax,ay,az,fov=38,roll=0)=>({pos:[px,py,pz],at:[ax,ay,az],fov,roll});
export const pu=(c,k=.05)=>[{t:0,...c},{ease:'lin',...c,pos:c.pos.map((v,i)=>v+(c.at[i]-v)*k)}];            // slow creep in (minus = out)
export const mv=(a,b,t0=0,t1,ease='io')=>[{t:t0,...a},{...(t1?{t:t1}:{}),ease,...b}];
export const punch=(c,t,k=.35,d=.14)=>{const e={...c,pos:c.pos.map((v,i)=>v+(c.at[i]-v)*k)};return[{t:0,...c},{t,...c},{t:t+d,ease:'out',...e}];};
import {POSES,FACES} from '/studio/rig.js';
const ok=q=>{if(q.face&&!FACES[q.face])throw Error('no face '+q.face);if(q.pose&&!POSES[q.pose])throw Error('no pose '+q.pose);return q;};
// a number that first appears in a later key starts from rest, so it moves there instead of jumping
const REST={jump:0,spin:0,tilt:0,lean:0,jaw:0,headX:0,headY:0,yaw:0,drop:0,lift:0,size:1};
const OPT=['y','move','dark','tint','noBlob','floor'];
export const A=(id,x,z,b={},...k)=>{const o={id,pos:[x,z]},f={t:0};for(const n in b)(OPT.includes(n)?o:f)[n]=b[n];for(const[,q]of k)for(const n in REST)if(n in q&&!(n in f))f[n]=REST[n];o.act=[ok(f),...k.map(([t,q])=>ok({t,...q}))];return o;};
export const P=(type,x=0,y=0,z=0,o={})=>({type,pos:[x,y,z],...o});
export const SP=(g,q)=>spoon(g,q.hR[0]+1,q.hR[1]+(q.drop||0),.2,1.35);        // the spoon in the right hand
export const SPup=(g,q)=>spoon(g,q.hR[0],q.hR[1]+(q.drop||0),0,1.5);
export const SPdn=(g,q)=>spoon(g,q.hR[0],q.hR[1]+(q.drop||0),2.7,1.35);
export const SW=(g,q)=>sword(g,q.hR[0]+1,q.hR[1]+(q.drop||0),.15,1.1);
export const march=(o,t)=>o.userData.march(t);
export const still=(o,t)=>o.userData.march(t,.012,5);
export {HOLD,bundle,bHead,must} from '/project/cast2.js';
export const shots=(vo)=>{const L=[];const at=w=>{if(!Array.isArray(w))return vo.lines[w].start-.05;const l=vo.lines[w[0]];if(typeof w[1]==='number')return l.start+w[1];const q=l.words.find(x=>x[0].toLowerCase().replace(/[^a-z']/g,'')===w[1]);if(!q)throw Error('no word '+w);return q[1]-.05;};
  const s=(when,id,set,cam,actors=[],o={})=>{const start=Math.max(0,when===0?0:at(when));L.push({id,start,set,cam,actors,...o});};s.at=at;s.list=L;return s;};
export const fx=(...a)=>a.map(([t,n,g=1])=>({t,n,g}));
