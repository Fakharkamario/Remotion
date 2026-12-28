// ¿Y si despertaras dentro de 80 años? Joins the four parts of the film.
import {cast} from '/project/reparto.js';import {taller} from '/project/guion.js';
import {sets,props} from '/studio/mundos.js';import {inserts,overlays} from '/studio/cuadros.js';
import p1 from '/project/p1.js';import p2 from '/project/p2.js';import p3 from '/project/p3.js';import p4 from '/project/p4.js';
export default function(vo){
  const h=taller(vo),{A,P,cam}=h;
  h.dur=vo.dur;
  // the sleeper in the museum bed, and the glass beside it
  h.SL=(act,o={})=>A('tu',.1,-1.0,act,{y:.1,noBlob:true,...o});h.SC=(k,o={})=>cam('tu',.1,-1.0,k,{y:.1,...o});h.VA=P('vasoG',1.05,.77,-1.45);
  h.TREN={cielo:'#ffffff'};
  p1(vo,h);p2(vo,h);p3(vo,h);p4(vo,h);
  return{title:'¿Y si despertaras dentro de 80 años?',dur:vo.dur,lines:vo.lines,cast,sets,props,inserts,overlays,shots:h.shots};
}
