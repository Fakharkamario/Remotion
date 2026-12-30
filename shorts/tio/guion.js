// Shorthand for writing shots. Times: s(i) = start of line i, w(i,'word') = when a word is said, e(i) = end of line i.
import {POSES,FACES} from '/studio/rig.js';
import {cast} from '/project/reparto.js';
const U=.0162;
export function taller(vo){
  const shots=[],L=vo.lines,norm=q=>q.toLowerCase().normalize('NFD').replace(/[^a-z0-9]/g,'');
  const s=(i,d=0)=>L[i].start-.05+d,e=(i,d=0)=>L[i].end+d,w=(i,q,d=0)=>{const f=L[i].words.find(z=>norm(z[0])===norm(q))||L[i].words.find(z=>norm(z[0]).startsWith(norm(q)));if(!f)throw Error(`line ${i} has no word "${q}": ${L[i].text}`);return f[1]-.05+d;};
  // people behind a counter stand on a step so that the shoulders show
  const alza=(id,z,o)=>['camarero','banquero','funcionario'].includes(id)&&z<-1.4?{...o,y:.46}:o;
  const abs=t=>({abs:t});
  // 'pose face yaw' in one string
  const tok=q=>{const o={};for(const z of q.split(' ').filter(Boolean)){if(POSES[z])o.pose=z;else if(FACES[z])o.face=z;else if(!isNaN(+z))o.yaw=+z;else if(z==='anda')o.feet='walk';else if(z==='vuela')o.fly=true;else if(z==='lado')o.side=true;else if(z==='pata')o.paw=true;else if(z==='espalda')o.back=true;else throw Error('unknown word in act: '+z);}return o;};
  // A(who,x,z,'pose face yaw' | [[time,'..',{extra}],...],{actor options})
  const A=(id,x,z,act='',q={})=>{const o=alza(id,z,q);return({id,pos:[x,z],...o,act:o.act||(typeof act==='string'?[{t:0,...tok(act),...(o.k||{})}]:act.map(([t,q,ex])=>({t,...tok(q),...ex})))});};
  // framing on a head: F face fill, C close, M medium, L whole body. az = degrees around, up = camera height offset
  const cam=(id,x,z,k,q={})=>{const o=alza(id,z,q),c=cast[id],u=U*(c.scale||1)*(o.size||1),y0=o.y||0,az=(o.az||0)*Math.PI/180,fov=o.fov||36,hx=(c.hx||0)*(o.flip?-1:1),full=k==='L',span=(full?(c.hy+c.hr)*1.28:{F:3.1,C:5.1,M:8.6}[k]*c.hr)*(o.zoom||1),cy=full?(c.hy+c.hr)*.5:c.hy-({F:.05,C:.45,M:1.7}[k])*c.hr,d=span*u/(2*Math.tan(fov*Math.PI/360));
    const cx=x+(full?0:hx*u*Math.cos(az))+(o.dx||0)*span*u*1.78*Math.cos(az),cz=z-(full?0:hx*u*Math.sin(az))-(o.dx||0)*span*u*1.78*Math.sin(az),ty=y0+cy*u+(o.dy||0)*span*u,at=[cx,ty,cz],p=q=>[cx+Math.sin(az)*d*q,ty+(o.up||0)*d*q,cz+Math.cos(az)*d*q];
    const push=o.push??.05;if(o.golpe!==undefined)return[{t:0,pos:p(1.5),at,fov,roll:o.roll||0},{t:o.golpe,pos:p(1.5),at,fov,roll:o.roll||0},{t:o.golpe+.2,pos:p(1),at,fov,roll:o.roll||0,ease:'out'}];
    return[{t:0,pos:p(1),at,fov,roll:o.roll||0},{pos:p(1-push),at,fov,roll:o.roll||0,ease:'lin'}];};
  const W=(x,y,z,d,o={})=>{const az=(o.az||0)*Math.PI/180,p=q=>[x+Math.sin(az)*d*q,y+(o.up??.12)*d*q,z+Math.cos(az)*d*q],r={fov:o.fov||38,roll:o.roll||0,at:[x,y,z]};return[{t:0,...r,pos:p(1)},{...r,pos:p(1-(o.push??.05)),at:o.a||[x,y,z],ease:'lin'}];};
  const fix=(v,T)=>{if(v&&typeof v==='object'){if('abs'in v)return+Math.max(0,v.abs-T).toFixed(3);if(Array.isArray(v))return v.map(q=>fix(q,T));if(v.constructor===Object){const o={};for(const k in v)o[k]=fix(v[k],T);return o;}}return v;};
  const go=(t,set,o={})=>{const q={id:set,start:+t.toFixed(3),...fix(o,t)};if(!('insert'in q))q.set=set;if(q.fx){q.sfx=q.fx.map(([t,n,g])=>({t,n,g:g??1}));delete q.fx;}for(const a of q.actors||[])delete a.k;shots.push(q);return q;};
  const cua=(t,n,o={})=>go(t,n,{...o,insert:n});
  const P=(type,x,y,z,o={})=>({type,pos:[x,y,z],...o});
  return{shots,s,e,w,abs,A,cam,W,go,cua,P};
}
