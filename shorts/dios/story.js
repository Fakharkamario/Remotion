// ¿Y si fueras un dios criado por humanos? Joins the four parts of the film.
import {cast} from '/project/reparto.js';import {taller} from '/project/guion.js';
import {sets,props} from '/studio/mundos.js';import {inserts,overlays} from '/studio/cuadros.js';
import p1 from '/project/p1.js';import p2 from '/project/p2.js';import p3 from '/project/p3.js';import p4 from '/project/p4.js';
export default function(vo){
  const h=taller(vo),{P,go,A}=h;h.dur=vo.dur;
  // the kitchen always has the blue tin on the fridge; the rules and the drawing appear when the story puts them there
  h.casa={reglas:0,dibujo:0,lata:1};
  h.co=(t,o={})=>{const c={...h.casa,...(o.casa||{})},q=[];if(c.lata)q.push(P('lata',-1.75,1.86,-1.75));if(c.reglas)q.push(P('reglas',-1.78,1.3,-1.48,{args:[c.reglas]}));if(c.dibujo)q.push(P('dibujoP',-1.74,1.68,-1.48));delete o.casa;return go(t,(o.actors||[]).some(a=>a.id==='diosa'||a.id==='dios')?'cocinaG':'cocina',{...o,props:[...q,...(o.props||[])]});};
  // people at the kitchen table
  h.mesa=(id,x,act,o={})=>A(id,x,-.32,act,o);
  p1(vo,h);p2(vo,h);p3(vo,h);p4(vo,h);
  const mal=h.shots.map((q,i)=>[i,q.id,q.start,(h.shots[i+1]?.start??h.dur)-q.start]).filter(q=>q[3]<.35);if(mal.length)throw Error('too short: '+JSON.stringify(mal));
  return{title:'¿Y si fueras un dios criado por humanos?',dur:vo.dur,lines:vo.lines,cast,sets,props,inserts,overlays,shots:h.shots};
}
