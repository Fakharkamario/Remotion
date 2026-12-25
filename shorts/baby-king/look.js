// look test
import {cast} from '/project/cast2.js';import {sets,props} from '/project/world2.js';import {A,P,C,HOLD,SW} from '/project/kit.js';
const s=(id,set,cam,actors,o={})=>({id,dur:1,set,cam,actors,...o});
export default()=>({dur:14,lines:[],cast,sets,props,shots:[
 s('hook','hall',C(0,1.35,3.4,0,1.18,0,40),[A('uncle',-.1,.2,{pose:'clasp',face:'smug',eyes:'lid',look:[0,3],mouth:'smirk',hL:[-15,-42],hR:[17,-42],prop:HOLD({eyes:'wide',look:[1,-2],mouth:'o'},0,-41,1.05)}),A('queen',-2.3,-1.4,{face:'happy',pose:'clasp'}),A('general',2.4,-1.3,{face:'smile'}),A('judge',1.4,-2,{face:'smug'})],{mood:'golden',dof:4}),
 s('head','head',C(0,1.7,4.6,0,1.95,-1,47),[A('uncle',0,-5.4,{size:6.4,face:'smug',mouth:'smirk',y:-5.2,look:[0,2],noBlob:1}),A('you',0,.2,{pose:'sit',face:'scared',y:.3,look:[0,1]})],{props:[P('view','',0,0,{pos:[0,0,0],args:['gold']}),P('armchair',0,0,.05),P('console',-0,0,-1.55)]}),
 s('kb','nursD',C(0,1.0,3.3,0,.62,0,38),[A('kb',-1.05,.3,{crownB:1,eyes:'wide',look:[2,0]}),A('goose',.75,.2,{}),A('kb',2,.2,{mode:'crawl',mouth:'o'}),A('kb',-2.2,0,{belt:1,mouth:'flat',eyes:'lid'})],{mood:'day',dof:2}),
 s('crib','nursery',C(1.0,1.2,3.4,1.1,.95,0,38),[A('cribB',1.2,-.3,{}),A('kb',1.2,-.1,{y:.5,size:.95,eyes:'wide',look:[2,0],yaw:.4}),A('crib',1.2,.1,{}),A('queenN',2.4,.3,{pose:'sit',face:'sad',yaw:-.5}),A('goose',-.3,.1,{})],{mood:'night',light:{amb:3.4,lamp:9}}),
 s('corr','corr',C(-1,1.5,5.2,-1.6,1.3,0,46),[A('uncleP',-1.8,.4,{pose:'walk',yaw:.5,face:'worried'}),A('basket',-1.0,.6,{baby:1,eyes:'lid',mouth:'flat',y:.55}),A('goose',-4.4,.3,{walk:1})],{mood:'night',light:{amb:3.4,lamp:9}}),
 s('corr2','corr',C(11.6,1.8,6.4,11.6,1.6,0,48),[A('uncleP',10.6,.4,{pose:'idle',face:'scared'}),A('basket',11.4,.6,{baby:1,cry:1,y:.5})],{mood:'night',light:{amb:3.4,lamp:9}}),
 s('barr','barr',C(0,1.9,5.4,0,1.2,0,48),[-3.4,-1.7,1.7,3.4].map((x,i)=>A(i%2?'knightA':'knightB',x,.0,{pose:'cheer',face:'scared',y:.3})),{mood:'night',light:{amb:3.4,lamp:9},props:[-3.4,-1.7,1.7,3.4].map((x,i)=>P('bed',x,0,.3,{id:'b'+i}))}),
 s('olaf','hill',C(0,1.5,5.2,0,1.5,0,44),[A('olaf',-.6,-.2,{pose:'hips',face:'angry',mouth:'shout'}),A('kb',1.3,.8,{crownB:1,look:[-3,-3],yaw:-.3}),A('goose',2.3,.6,{flipG:1}),A('moth',-2.4,.4,{}),A('general',-3.2,.2,{pose:'panic',face:'scared'})],{props:[P('army',0,0,-12)]}),
 s('study','study',C(0,1.5,4.2,0,1.15,0,44),[A('uncle',.2,-.9,{face:'smug',pose:'hips'}),A('box',-.55,-.2,{y:.84,open:1}),A('kb',1.6,1.2,{stuff:'shoe'})],{props:[P('desk',-.3,0,-.3)]}),
 s('bday','palace',C(0,2.0,8.5,0,2.1,0,48),[A('throne',0,-1,{}),A('kb',0,-.8,{y:1.02,crownB:1}),A('cake',-3.6,-2,{}),A('clockT',3.5,-1.6,{m:3}),A('uncle',1.4,.4,{face:'smug'}),A('father',-1.6,1,{face:'happy'}),A('girl',-2.7,1.4,{face:'happy'})],{}),
 s('wall','head',C(0,1.8,4.6,0,1.75,0,42),[A('string',0,-1.4,{}),A('you',2.2,.2,{pose:'pointL',face:'smug',yaw:-.4})],{props:[P('view','',0,0,{pos:[0,0,0],args:['day']})]}),
 s('isle','isle',C(1.6,2.1,6.4,.6,.9,0,44),[A('father',.2,.7,{pose:'wave',face:'sad',crn:1}),A('letter',2.6,.2,{size:.7})],{mood:'outdoor'}),
 s('beach','beach',C(0,1.7,7,0,1.9,0,46),[A('ship',2,-9,{}),A('queen',-1.6,.2,{pose:'cheer',face:'happy'}),A('kb',-.3,.8,{}),A('goose',.8,.7,{})],{}),
 s('people','lab',C(0,1.35,4.8,0,1.05,0,44),[A('cook',-2.6,0,{face:'worried'}),A('general',-1.5,0,{face:'sad'}),A('treas',-.4,0,{face:'worried'}),A('sci',.7,0,{face:'smile'}),A('kid',1.7,.2,{face:'smile'}),A('kingY',2.6,0,{pose:'hips',face:'smug'}),A('card',-.4,.9,{size:.6})],{})
]});
