// Scene helpers of the baby king film
import {A,P,HOLD,C} from '/project/kit.js';
// the control room: what the windows show, plus the chair and the console
export const V=(k='day',lev=0,...x)=>[P('view',0,0,0,{args:[k]}),P('armchair',0,0,.05),P('console',0,0,-1.55,{args:[lev]}),...x];
export const V2=(k='day',lev=0,...x)=>[P('view',0,0,0,{args:[k]}),P('console',0,0,-1.55,{args:[lev]}),...x];
const SC={uncle:1.1,uncleP:1.1,olaf:1.5,general:1.16,treas:.94,father:1.14,goose:.72};
// a face as big as the world, outside the windows
export const BIG=(id,b={},...k)=>A(id,b.x||0,-5.4,{size:7/(SC[id]||1),y:-5.2,noBlob:1,...b},...k);
export const ME=(b={},...k)=>A('you',0,.2,{pose:'sit',y:.3,...b},...k);
// the baby in the crib: back board, baby, front bars
export const CRIB=(x=1.2,kb={},...k)=>[A('cribB',x,-.3,{}),A('kb',x,-.1,{y:.5,size:.95,eyes:'wide',...kb},...k),A('crib',x,.1,{})];
export const N={mood:'night',light:{amb:3.2,lamp:9}};
export const G={mood:'golden'};
export const H=(p,x,y,k)=>HOLD({eyes:'wide',...p},x??0,y??-41,k??1.05);
export const ARMS={hL:[-15,-42],hR:[17,-42]};
export const VW=(k='day')=>[P('view',0,0,0,{args:[k]})];
// the council table: high chair, table and the baby behind it
export const TB=()=>[P('table3',0,0,.2),P('high',0,0,-.85)];
export const KC=(b={},...k)=>A('kb',0,-.8,{y:1.17,crownB:1,eyes:'wide',...b},...k);
