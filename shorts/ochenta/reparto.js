// The cast. hy = height of the head's centre, hr = head radius, both in puppet units.
import {cast as A} from '/studio/reparto0.js';
const h=o=>({hy:76,hr:21,...o}),V={hair:'bob',hairCol:'#7a3f1c',top:'dress',topCol:'#ffb52e',lashes:true,gear:'mono'};
export const cast={
  tu:A.tu, ramiro:A.ramiro, paloma:{...A.ramiro}, paloma2:A.paloma2, paloma3:A.paloma3, perro:A.bruno, gato:A.gato, cleo:A.cleo, elefante:A.abuela,
  gente1:h({...A.gente1,gear:'visera'}),gente2:h({...A.gente2,top:'jacket',topCol:'#7a5fd0',trim:'#ffe08a'}),gente3:h({...A.gente3,gear:'visera'}),gente4:A.gente4,gente5:h({hair:'ponytail',hairCol:'#2fa8c0',top:'jacket',topCol:'#e05a8a',trim:'#fff1d6',lashes:true,seed:21}),gente6:h({hair:'short',hairCol:'#e9e2f0',skin:'#a86f48',top:'jacket',topCol:'#2f9a8a',trim:'#ffd23f',seed:22}),
  antiguo:h({hair:'short',hairCol:'#3a2430',top:'shirt',topCol:'#4d7ea8',seed:23}),
  pepa:{animal:'robot',col:'#1fa39a',hy:72,hr:20,scale:.95,seed:6,lashes:true},
  turista:h({hair:'ponytail',hairCol:'#ff7ab0',top:'dungarees',topCol:'#fff1d6',trim:'#3f7be0',scale:.66,lashes:true,seed:31}),
  doctora:h({hair:'bun',hairCol:'#b9b4c8',top:'cardigan',topCol:'#f4f7fb',trim:'#e0533a',pants:'#3c7f86',glasses:'#2b57c4',lashes:true,skin:'#dca57e',seed:4}),
  medico2:h({hair:'short',hairCol:'#1d1420',top:'cardigan',topCol:'#f4f7fb',trim:'#58b3a6',skin:'#f3cfae',seed:33}),medico3:h({hair:'curls',hairCol:'#4a2a1c',top:'cardigan',topCol:'#f4f7fb',trim:'#8a5fd0',skin:'#8a5a3a',lashes:true,seed:34}),
  abuelo:h({hair:'cap',hat:'#7a5a3a',hairCol:'#4a2f22',top:'plaid',topCol:'#a8563a',pants:'#5a4a3a',gear:'bigote',seed:35}),
  nino:h({hair:'curls',hairCol:'#2a1a14',skin:'#a86f48',top:'hoodie',topCol:'#ffb52e',scale:.66,seed:36}),
  nina:h({hair:'ponytail',hairCol:'#e0762a',top:'tee',topCol:'#2fa89a',scale:.66,lashes:true,seed:37}),
  alumna:h({hair:'bob',hairCol:'#1f1a2e',skin:'#dca57e',top:'dress',topCol:'#d9447a',scale:.62,lashes:true,seed:38}),
  peque1:h({hair:'short',hairCol:'#c9a04a',top:'tee',topCol:'#3f7be0',scale:.64,seed:39}),peque2:h({hair:'granny',hairCol:'#3a2430',skin:'#8a5a3a',top:'dungarees',topCol:'#fff1d6',trim:'#e0533a',scale:.63,lashes:true,seed:40}),
  joven:h({hair:'long',hairCol:'#39d0a0',top:'jacket',topCol:'#7a3fd0',trim:'#ffe45a',pants:'#1fa39a',sneakers:true,shoes:'#ff5a8a',seed:41}),
  camarero:h({hair:'short',hairCol:'#2c2a3a',skin:'#e2b48c',top:'dungarees',topCol:'#fff1d6',trim:'#a8442f',gear:'bigote',seed:42}),
  banquero:h({hair:'short',hairCol:'#c9b04a',top:'jacket',topCol:'#24306a',trim:'#ffd23f',pants:'#1c2450',glasses:'#ffc83d',seed:43}),
  funcionario:h({hair:'short',hairCol:'#a8a2b8',top:'cardigan',topCol:'#8a8f6a',trim:'#e9e2d2',glasses:'#3a2a4a',seed:44}),
  gimnasio:h({hair:'cap',hat:'#e0312c',hairCol:'#5b3218',skin:'#e2a47c',top:'tee',topCol:'#ff5a2b',trim:'#fff',pants:'#17132e',sneakers:true,badge:true,scale:1.08,seed:45,bw:1}),
  profesora:h({hair:'bun',hairCol:'#e9e2f0',top:'dress',topCol:'#4a3fb0',trim:'#ffe08a',glasses:'#e0533a',lashes:true,seed:46}),
  lal:h({hair:'short',hairCol:'#1d1420',skin:'#a86f48',top:'shirt',topCol:'#f4ead6',pants:'#c9b48a',seed:47}),
  repo2:h({hair:'long',hairCol:'#8f3b1c',top:'shirt',topCol:'#8a3fa8',lashes:true,seed:48}),gob3:h({hair:'short',hairCol:'#2a1a14',skin:'#a86f48',top:'jacket',topCol:'#7a5a3a',trim:'#ffc83d',gear:'bigote',seed:49}),
  nino15:h({hair:'curls',hairCol:'#2a1a14',skin:'#a86f48',top:'plaid',topCol:'#2f77c4',scale:.92,seed:55}),novio:h({hair:'short',hairCol:'#3a2430',top:'jacket',topCol:'#24306a',trim:'#fff',pants:'#1c2450',seed:56}),
  vera:h({...V,scale:.62,seed:51}),vera15:h({...V,hair:'long',top:'hoodie',topCol:'#3f9ad0',trim:'#fff',scale:.92,seed:51}),vera30:h({...V,hair:'long',top:'jacket',topCol:'#f4f7fb',trim:'#e0533a',pants:'#f4f7fb',seed:51}),vera50:h({...V,hair:'bun',hairCol:'#9a6a4a',top:'cardigan',topCol:'#2f8a6a',trim:'#fff1d6',seed:51}),
  astronauta:h({...V,hair:'bob',top:'jacket',topCol:'#f4f7fb',trim:'#ff8a2b',pants:'#e9edf5',shoes:'#c9cedd',gear:'casco',seed:51}),
  anciana:h({hair:'granny',hairCol:'#ffffff',top:'cardigan',topCol:'#c9452f',trim:'#ffe8c0',pants:'#5a4a7a',glasses:'#7a4a2c',lashes:true,gear:'mono',scale:.86,seed:51}),
  virus1:{animal:'virus',col:'#8fbf4a',scale:.6,hy:40,hr:22,seed:2},virus2:{animal:'virus',col:'#c86fd0',scale:.6,hy:40,hr:22,seed:5,gafas:1}
};
