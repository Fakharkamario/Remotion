// ¿Y si pudieras hablar con los animales? Joins the three parts of the film.
import {cast} from '/project/reparto.js';import {taller} from '/project/guion.js';
import {sets,props} from '/studio/mundos.js';import {inserts,overlays} from '/studio/cuadros.js';
import p1 from '/project/p1.js';import p2 from '/project/p2.js';import p3 from '/project/p3.js';
export default function(vo){
  const h=taller(vo);
  h.AG={cielo:'#ffffff',sky:'#cfefff',gnd:'#5f9fa8',amb:2.1,sun:'#e8fbff',pow:3,tint:'#e4f5ff',wash:'rgba(20,120,190,.12)',vig:.3};
  h.HO={cielo:'#ffffff',sky:'#6a9be0',gnd:'#1a2a6a',amb:1.7,sun:'#bfe0ff',pow:1.6,tint:'#b4c8f0',wash:'rgba(10,30,110,.14)',vig:.5};
  const parte=new URLSearchParams(location.search).get('parte');
  p1(vo,h);p2(vo,h);p3(vo,h);
  // the diver and the ant column speak with the voices of "tu" and "hormigas"
  const as=(who,l)=>({...l,who}),lines=[];for(const l of vo.lines){lines.push(l);if(l.who==='tu')lines.push(as('buzo',l));if(l.who==='hormigas')lines.push(as('capataz',l),as('hormiga',l),as('hormiga2',l));}
  return{title:'¿Y si pudieras hablar con los animales?',dur:vo.dur,lines,cast,sets,props,inserts,overlays,shots:h.shots};
}
