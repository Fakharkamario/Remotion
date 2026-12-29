// The cast. hy = height of the head's centre, hr = head radius, both in puppet units.
import {cast as A} from '/studio/reparto0.js';import {cast as B} from '/studio/reparto1.js';
const h=o=>({hy:76,hr:21,...o}),Y=A.tu,N={...A.peque,topCol:'#c9502a',seed:1};
const R={hair:'bun',hairCol:'#5a2a1c',skin:'#e2a47c',top:'cardigan',topCol:'#2f8a6a',trim:'#ffe8c0',pants:'#a8443a',shoes:'#e9b52c',lashes:true,seed:61};
const T={hair:'short',hairCol:'#2a1a14',skin:'#c98a5e',top:'plaid',topCol:'#3a6fc0',pants:'#5a4a3a',shoes:'#4a2f22',glasses:'#3a2a4a',gear:'bigote',scale:1.04,seed:62};
export const cast={
  tu:Y, tuD:{...Y,gear:'halo',voz:'tu'}, tu15:{...Y,scale:.9,top:'hoodie',topCol:'#c9502a',trim:'#fff1d6',voz:'tu'},
  ninotu:{...N,scale:.6}, ninoD:{...N,scale:.6,gear:'halo',voz:'ninotu'}, nino10:{...N,scale:.72,voz:'ninotu'}, nino10D:{...N,scale:.72,gear:'halo',voz:'ninotu'},
  bebe:{animal:'bebe',col:'#c9502a',scale:.62,hy:36,hr:19,seed:1}, bebeD:{animal:'bebe',col:'#c9502a',scale:.62,hy:36,hr:19,seed:1,halo:1},
  mama:h(R), papa:h(T), mama2:h({...R,hairCol:'#a08a86',voz:'mama'}), papa2:h({...T,hairCol:'#a49aa0',voz:'papa',gear:'bigoteG'}),
  vecina:h({hair:'granny',hairCol:'#d9a0c8',skin:'#f3cfae',top:'dress',topCol:'#7a5fd0',trim:'#ffe08a',glasses:'#e0533a',lashes:true,scale:.94,seed:63}),
  medico:h({skin:'#e2b48c',hair:'short',hairCol:'#c9a04a',top:'cardigan',topCol:'#f4f7fb',trim:'#2f8fc0',pants:'#3c7f86',glasses:'#2b57c4',seed:64}),
  maestra:h({hair:'bob',hairCol:'#1f1a2e',skin:'#a86f48',top:'dress',topCol:'#e0a02e',trim:'#c8402c',glasses:'#c8402c',lashes:true,seed:65}),
  abril:h({hair:'curls',hairCol:'#8a3a1c',skin:'#dca57e',top:'dungarees',topCol:'#fff1d6',trim:'#2fa89a',lashes:true,scale:.61,seed:66}),
  abril15:h({hair:'curls',hairCol:'#8a3a1c',skin:'#dca57e',top:'jacket',topCol:'#2fa89a',trim:'#fff1d6',lashes:true,scale:.89,seed:66,voz:'abril'}),
  chica:h({skin:'#f3cfae',hair:'long',hairCol:'#ffc83d',top:'hoodie',topCol:'#d9447a',lashes:true,seed:67}), senor:h({skin:'#dca57e',hair:'cap',hat:'#6a7a3a',hairCol:'#8a8296',top:'shirt',topCol:'#e9b45a',pants:'#4a3f6a',gear:'bigoteG',seed:68}),
  gimnasio:B.gimnasio, panadera:h({skin:'#e2a47c',hair:'beanie',hat:'#fff6ea',hairCol:'#5a2a1c',top:'dungarees',topCol:'#fff1d6',trim:'#c8402c',lashes:true,seed:69}),
  diosa:{animal:'deidad',col:'#5a3fd0',col2:'#ff7ab8',skin:'#8f7bf0',pelo:'#ffd98a',lashes:true,scale:1.42,hy:80,hr:19,seed:3}, dios:{animal:'deidad',col:'#123f8f',col2:'#3fd0e0',skin:'#5f9df0',pelo:'#dff4ff',barba:1,scale:1.5,hy:80,hr:19,seed:8},
  pez:{...A.pez,scale:.24}, pezG:{...A.pez,scale:1,voz:'pez'},
  kumari:h({hair:'bun',hairCol:'#17101e',skin:'#c98a5e',top:'dress',topCol:'#c8202c',trim:'#ffc83d',lashes:true,gear:'kumari',seed:70}), exkumari:h({hair:'ponytail',hairCol:'#17101e',skin:'#c98a5e',top:'dress',topCol:'#d9447a',trim:'#ffc83d',lashes:true,seed:70}),
  duque:h({skin:'#f3cfae',hair:'short',hairCol:'#c9c2d0',top:'jacket',topCol:'#24306a',trim:'#fff',pants:'#1c2450',seed:71}), nieta:B.peque2, abu:B.anciana,
  f1:B.gente1,f2:B.gente2,f3:B.gente3,f4:B.gente4,f5:B.gente5,f6:B.gente6,j1:B.joven,j2:B.vera30,j3:B.camarero,k1:B.nino,k2:B.nina,k3:B.peque1,k4:B.peque2,k5:B.alumna,
  gob:A.gob, repo:A.repo, gob3:B.gob3, perro:A.bruno, perro2:A.perro2, gallina:A.gallina, gato:A.gato, cabra:A.gacela, astronauta:B.astronauta
};
for(const k of['f1','f3'])cast[k]={...cast[k],gear:undefined};
['f1','f2','f3','f4','f5','f6','j1','j2','j3','k3','gob','repo'].forEach((k,i)=>{if(!cast[k].skin)cast[k]={...cast[k],skin:['#e2b48c','#dca57e','#a86f48','#f3cfae'][i%4]};});
