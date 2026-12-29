// Look check of cast and sets: one shot per second.
import {cast} from '/project/reparto.js';import {taller} from '/project/guion.js';import {sets,props} from '/studio/mundos.js';import {inserts,overlays} from '/studio/cuadros.js';
export default function(vo){const h=taller(vo),{A,W,go,cam,P}=h;let t=0;const q=(s,o)=>{go(t,s,o);t+=1;},L=P('lata',-1.75,1.86,-1.8),R=P('reglas',-1.75,1.35,-1.5,{args:[3]});
q('cocina',{props:[L,R,P('croquetas',0,.77,.4)],dof:2,cam:W(-.2,1.2,0,3.6),actors:[A('mama',-.55,-.3,'idle happy .3'),A('papa',.55,-.3,'idle hola -.3'),A('ninotu',-1.25,.9,'wave hola 0'),A('tu',1.3,.8,'idle hola -.2')]});
q('cocina',{props:[L,R],cam:cam('mama2',-1.1,-.6,'C'),actors:[A('mama2',-1.1,-.6,'idle sweet 0'),A('papa2',0,-.6,'idle sweet -.3')]});
q('lavadero',{cam:W(0,1,-.4,3.2),actors:[A('papa',-1.0,-.4,'pointR panico .5'),A('bebe',0,-1.0,'idle hola 0',{y:.9,noBlob:true}),A('mama',1.0,-.5,'idle curioso -.5')]});
q('umbral',{cam:W(0,1.4,-.4,4),dof:2,actors:[A('diosa',-.9,-.9,'idle serio .3'),A('dios',1.0,-.9,'crossed serio -.3'),A('mama2',-.3,.4,'idle worried 0 espalda'),A('tu',.5,.5,'idle curioso 0')]});
q('autobus',{cam:W(0,1.1,-.6,3.2),actors:[A('ninotu',.75,-.85,'sit curioso .4',{y:.42,noBlob:true}),A('f2',-.75,-.9,'sit happy .2',{y:.2,noBlob:true})]});
q('sala',{cam:W(.4,1.1,-.6,3.8),actors:[A('mama',.4,-.6,'hips flat .4'),A('papa',2.2,-.9,'think worried -.4')]});
q('street',{cam:W(0,1.3,-.6,4.6),props:[P('estatua',0,0,-1.2),P('puesto',2.6,0,-.6)],actors:[A('vecina',2.6,-1.1,'cheer alucina 0'),A('tuD',-1.6,.2,'idle flat .5')]});
q('bedroom',{cam:W(-.4,1,-.2,3.4),props:[P('cubo',.6,0,.3),P('bolsa',1.2,0,.4),P('sillaRota',-.3,0,.6),P('helado',.1,1,.6)],actors:[A('tu15',-.6,-.2,'crossed harto .3'),A('abril15',.4,-.4,'idle hola -.3'),A('nino10',1.6,.2,'idle hola 0'),A('abril',2.1,.3,'idle happy 0')]});
q('parque',{cam:W(0,1.1,0,4.4),actors:['vecina','medico','maestra','chica','senor','panadera','kumari','exkumari','duque'].map((c,i)=>A(c,-2.8+i*.7,(i%2)*.5-.2,'idle hola 0'))});
q('pupitres',{cam:W(0,1.1,0,3.8),actors:[A('maestra',-1.5,.2,'pointR serio .5'),A('ninotu',.2,1,'wave alucina 0'),A('abril',1.2,1,'idle hola 0')]});
q('tejados',{mood:'night',cam:W(0,.9,.8,3.2),actors:[A('tu',0,.9,'sit triste 0',{y:0}),A('mama2',.9,.9,'idle sweet -.4')]});
q('sala',{cam:cam('diosa',.3,-.4,'C'),actors:[A('diosa',.3,-.4,'pointL serio -.3')]});
return{title:'x',dur:t,lines:[],cast,sets,props,inserts,overlays,shots:h.shots};}
