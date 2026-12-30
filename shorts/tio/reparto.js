// The cast. hy = height of the head's centre, hr = head radius, both in puppet units.
import {cast as A} from '/studio/reparto0.js';import {cast as B} from '/studio/reparto1.js';import {cast as D} from '/studio/reparto2.js';
const h=o=>({hy:76,hr:21,...o}),Y=A.tu,N={...A.peque,topCol:'#c9502a',seed:1};
const TI={hair:'short',hairCol:'#2f1d18',skin:'#d99a6c',top:'tee',topCol:'#e0407a',flores:1,pants:'#f0c24a',shoes:'#fffdf6',chanclas:1,build:1.28,bw:1.2,scale:1.06,seed:81,gear:'tio'},TG={...TI,hairCol:'#8d8794',gear:'tioG'};
const M={hair:'ponytail',hairCol:'#3a2018',skin:'#d99a6c',top:'cardigan',topCol:'#1f8fa3',trim:'#fff1d6',pants:'#5a3f7a',shoes:'#e0533a',lashes:true,seed:82};
const ME={hair:'curls',hairCol:'#3a2018',skin:'#c98a5e',top:'hoodie',topCol:'#4a9a3f',trim:'#fff1d6',glasses:'#1f4fa8',pants:'#4a3f6a',scale:.98,build:1.1,seed:84};
// the twelve men at the door
const traje=(i,o)=>h({top:'jacket',topCol:'#3a4078',trim:'#f4f7fb',pants:'#2a2f5c',shoes:'#0e0f20',build:1.22,scale:1.13,seed:100+i,voz:'hombre',...o});
const T=[{hair:'short',hairCol:'#1d1420',skin:'#c98a5e'},{hair:'bald',skin:'#a86f48',gear:'bigotazo'},{hair:'short',hairCol:'#c9a04a',skin:'#e2b48c'},{hair:'curls',hairCol:'#2a1a14',skin:'#8a5a3a'},{hair:'short',hairCol:'#5a2a1c',skin:'#dca57e'},{hair:'bald',skin:'#e2a47c'},{hair:'short',hairCol:'#8f3b1c',skin:'#f3cfae'},{hair:'curls',hairCol:'#17101e',skin:'#d99a6c'},{hair:'short',hairCol:'#3a2430',skin:'#a86f48'},{hair:'bald',skin:'#c98a5e'},{hair:'short',hairCol:'#e0762a',skin:'#f3cfae'},{hair:'short',hairCol:'#1f1a2e',skin:'#dca57e'}];
export const cast={
  tu:Y, tu15:{...Y,scale:.9,top:'hoodie',topCol:'#c9502a',trim:'#fff1d6',voz:'tu'}, tuG:{...Y,gear:'gafasN',voz:'tu'}, tuD:{...Y,gear:'halo',voz:'tu'},
  ninotu:{...N,scale:.7}, ninoV:{...N,scale:.7,gear:'venda',voz:'ninotu'}, nino12:{...N,scale:.78,voz:'ninotu'},
  tio:h(TI), tio2:h({...TG,voz:'tio'}), tioP:h({...TG,gear:'pepinos',voz:'tio'}), tioA:h({...TG,gear:'arbol',voz:'tio'}), tioB:h({...TI,topCol:'#24306a',flores:0,voz:'tio'}),
  mama:h(M), mama2:h({...M,hairCol:'#8f7f86',topCol:'#1f8fa3',voz:'mama'}),
  abuela:h({hair:'granny',hairCol:'#f4f0f8',skin:'#d99a6c',top:'dress',topCol:'#7a3fa8',trim:'#ffd98a',glasses:'#c8402c',lashes:true,scale:.86,seed:83}),
  memo:h(ME), memoT:h({...ME,top:'jacket',topCol:'#3a4078',trim:'#f4f7fb',pants:'#2a2f5c',voz:'memo'}),
  papa0:h({hair:'cowlick',hairCol:'#3a2018',skin:'#ffffff',top:'plaid',topCol:'#2f77c4',pants:'#6a7a3a',seed:85}),
  henry:h({hair:'short',hairCol:'#6a4a2a',skin:'#f3cfae',top:'shirt',topCol:'#9fc0d8',pants:'#4a4568',glasses:'#3a2a30',seed:86}),
  milner:h({hair:'bob',hairCol:'#a8703a',skin:'#f3cfae',top:'cardigan',topCol:'#f4f7fb',trim:'#7a5fd0',pants:'#4a3f6a',lashes:true,seed:87}),
  ladron:h({hair:'beanie',hat:'#2a2440',hairCol:'#2a2440',skin:'#e2b48c',top:'hoodie',topCol:'#3a3558',trim:'#fff',pants:'#24203a',gear:'antifaz',seed:88}),
  cajera:h({hair:'buns',hairCol:'#e0407a',skin:'#a86f48',top:'dungarees',topCol:'#fff1d6',trim:'#2f9a68',lashes:true,seed:89}),
  maestra:D.maestra, abril:h({hair:'curls',hairCol:'#8a3a1c',skin:'#dca57e',top:'jacket',topCol:'#2fa89a',trim:'#fff1d6',lashes:true,scale:.9,seed:66}),
  polgar:h({hair:'short',hairCol:'#8a7a70',skin:'#f3cfae',top:'cardigan',topCol:'#6a4a3a',trim:'#e9e2d2',beard:'#8a7a70',seed:90}),
  p1:h({hair:'long',hairCol:'#5a2a1c',top:'dress',topCol:'#2f62c9',lashes:true,scale:.72,seed:91,skin:'#f3cfae'}),p2:h({hair:'bob',hairCol:'#8a4a1c',top:'dress',topCol:'#e0a02e',lashes:true,scale:.64,seed:92,skin:'#f3cfae'}),p3:h({hair:'ponytail',hairCol:'#c0561c',top:'dress',topCol:'#c8202c',lashes:true,scale:.55,seed:93,skin:'#f3cfae'}),
  judit:h({hair:'ponytail',hairCol:'#c0561c',top:'jacket',topCol:'#c8202c',trim:'#fff',lashes:true,scale:.9,seed:93,skin:'#f3cfae'}),
  novia:h({hair:'bun',hairCol:'#3a2018',top:'dress',topCol:'#fffaf0',trim:'#ffd9e6',lashes:true,seed:94,skin:'#e2a47c'}),novio:h({hair:'short',hairCol:'#2a1a14',top:'jacket',topCol:'#8a8fa8',trim:'#fff',pants:'#6a6f88',seed:95,skin:'#c98a5e'}),
  velero:h({hair:'bald',skin:'#e2b48c',top:'dungarees',topCol:'#fff1d6',trim:'#7a3fa8',gear:'bigoteG',seed:96}),
  taxista:h({hair:'cap',hat:'#3a3f4a',hairCol:'#8a8296',skin:'#f3cfae',top:'cardigan',topCol:'#2a3a5a',trim:'#fff',gear:'bigoteG',seed:97}),
  suri:{animal:'suricata',col:'#c9955a',scale:.8,hy:62,hr:17,seed:3}, suriB:{animal:'suricata',col:'#d9a868',scale:.5,hy:62,hr:17,seed:7},
  hombre:{...traje(0,T[0])}, ...Object.fromEntries(T.map((o,i)=>['t'+(i+1),traje(i,o)])),
  f1:D.f1,f2:D.f2,f3:D.f3,f4:D.f4,f5:D.f5,f6:D.f6,j1:D.j1,j2:D.j2,j3:D.j3,k1:D.k1,k2:D.k2,k3:D.k3,k4:D.k4,k5:D.k5,senor:D.senor,chica:D.chica,vecina:D.vecina,gimnasio:D.gimnasio,
  perro:A.bruno, perro2:A.perro2, gato:A.gato
};
