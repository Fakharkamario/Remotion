// ¿Y si tu tío te hubiera entrenado en secreto durante 15 años? Joins the four parts of the film.
import {cast} from '/project/reparto.js';import {taller} from '/project/guion.js';
import {sets,props} from '/studio/mundos.js';import {inserts,overlays} from '/studio/cuadros.js';
import p1 from '/project/p1.js';import p2 from '/project/p2.js';import p3 from '/project/p3.js';import p4 from '/project/p4.js';
export default function(vo){
  const h=taller(vo);h.dur=vo.dur;
  // night outdoors: bright enough to read the dark suits
  h.noche={mood:'night',light:{amb:3.1,pow:2.4,tint:'#dcd6fa',wash:'rgba(50,30,150,.1)',vig:.42,lamp:0}};
  // a thing in flight: from a to b between t0 and t1, spinning
  h.vuela=(type,a,b,t0,t1,o={})=>({type,pos:a,rot:o.r0||[0,0,0],...(o.args?{args:o.args}:{}),...(o.id?{id:o.id}:{}),size:o.size||1,act:[{t:t0,pos:a,rot:o.r0||[0,0,0]},{t:t1,pos:b,rot:o.r1||[6,0,9],pop:Math.max(.05,t1-t0),ease:'lin'},...(o.fin?[{t:t1+.02,hide:true,pop:.01}]:[])]});
  // big-headed uncles: past a quarter turn the far ear comes loose, so hold them there
  const suave=k=>typeof k==='string'?k.replace(/(^| )(-?)(0?\.[5-9]\d*)(?= |$)/g,'$1$2.42'):Array.isArray(k)?k.map(q=>Array.isArray(q)?[q[0],suave(q[1]),...q.slice(2)]:q):k,A0=h.A;
  h.A=(id,x,z,a,o)=>A0(id,x,z,/^tio/.test(id)?suave(a):a,o);
  for(const f of[p1,p2,p3,p4])f(vo,h);
  const mal=h.shots.map((q,i)=>[i,q.id,q.start,(h.shots[i+1]?.start??h.dur)-q.start]).filter(q=>q[3]<.35);if(mal.length)throw Error('too short: '+JSON.stringify(mal));
  return{title:'¿Y si tu tío te hubiera entrenado en secreto durante 15 años?',dur:vo.dur,lines:vo.lines,cast,sets,props,inserts,overlays,shots:h.shots};
}
