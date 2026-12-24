// Sets for the dragon film: the treasure cave and the mountain meadow (more are added per chapter)
import * as T from 'three';
import {S,P,box,plane,mat,glow,grp,at,cyl,ball,tex,mesh,blob} from '/studio/sets.js';
import {rng,shade,noise,hash,lerp} from '/studio/util.js';
const D=new T.Object3D();
export function coins(n,place,seed=1){const m=new T.InstancedMesh(new T.CylinderGeometry(.1,.1,.03,14),new T.MeshLambertMaterial({color:'#fff'}),n),r=rng(seed),c=new T.Color();for(let i=0;i<n;i++){const q=place(r);D.position.set(...q);D.rotation.set((r()-.5)*1.5,r()*6,(r()-.5)*1.5);D.scale.setScalar(.8+r()*.9);D.updateMatrix();m.setMatrixAt(i,D.matrix);m.setColorAt(i,c.set(['#ffc42e','#ffb01f','#ffd95e','#f29a1c'][Math.floor(r()*4)]));}m.castShadow=m.receiveShadow=true;return m;}
export const pile=(w=3,h=1.6,n=900,seed=1)=>{const f=q=>h*(Math.cos(Math.min(1,q)*Math.PI)*.5+.5),g=new T.CylinderGeometry(.01,w,1,40,14,true),p=g.attributes.position;for(let i=0;i<p.count;i++){const q=Math.hypot(p.getX(i),p.getZ(i))/w;p.setY(i,f(q)+noise(p.getX(i)*2+p.getZ(i)*3,seed)*.05-.04);}g.computeVertexNormals();
  const o=grp(mesh(g,mat('#e8971c',{side:2})),coins(n,r=>{const a=r()*6.283,q=Math.sqrt(r())*1.06;return[Math.cos(a)*q*w,f(q)+.02,Math.sin(a)*q*w];},seed),blob(w*2.5,w*2.5,0,0,.6));const r=rng(seed+3);
  for(let i=0;i<7;i++){const a=r()*6.28,q=.25+r()*.5,x=Math.cos(a)*q*w,z=Math.sin(a)*q*w,y=f(q);if(i%3===0)o.add(at(grp(cyl(.12,.03,.18,'#ffd257',[0,.3,0]),cyl(.02,.02,.16,'#ffd257',[0,.14,0]),cyl(.1,.1,.03,'#ffd257',[0,.05,0])),x,y,z,0,1.3));else if(i%3===1)o.add(at(grp(...[...Array(9)].map((_,k)=>box(.045,.17,.02,'#ffd257',[Math.cos(k*.698)*.15,.1+(k%2)*.03,Math.sin(k*.698)*.15])),mesh(new T.TorusGeometry(.15,.028,8,24),'#ffb52e',[0,.04,0],{rot:[Math.PI/2,0,0]}),ball(.03,'#e0483a',[0,.06,.16])),x,y,z,r()*3,1.5));else o.add(ball(.09,mat(['#e0355a','#2f7fe0','#2fb06a'][i%3|0]),[x,y+.06,z]));}
  return o;};
export const rock=(r,col,seed=1,s=[1,1,1])=>{const g=new T.IcosahedronGeometry(r,2),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),k=1+(noise(x*2.2/r+y*1.7/r,seed)+noise(z*2.1/r-y*1.3/r,seed+5))*.11;p.setXYZ(i,x*k,y*k,z*k);}g.computeVertexNormals();const m=mesh(g,mat(col,{flatShading:true}));m.scale.set(...s);return m;};
const spike=(h,r,col,up)=>{const m=mesh(new T.ConeGeometry(r,h,9,3),mat(col,{flatShading:true}));if(!up)m.rotation.x=Math.PI;m.position.y=up?h/2:-h/2;return grp(m);};
export const potOnFire=(lit=true)=>grp(...[0,1,2,3,4,5].map(i=>at(rock(.16,'#7a6480',i),Math.cos(i*1.047)*.5,.08,Math.sin(i*1.047)*.5)),...[0,1,2].map(i=>cyl(.05,.05,.8,'#8a5530',[0,.1,0],{rot:[Math.PI/2,0,i*1.05]})),ball(.42,mat('#3f3a56'),[0,.56,0],{s:[1,.86,1]}),mesh(new T.TorusGeometry(.38,.05,10,30),'#575070',[0,.86,0],{rot:[Math.PI/2,0,0]}),cyl(.36,.36,.02,'#e98a2b',[0,.86,0]),...(lit?[0,1,2,3,4].map(i=>mesh(new T.ConeGeometry(.09,.32,8),glow(i%2?'#ff8a1e':'#ffd34a'),[Math.cos(i*1.25)*.26,.2,Math.sin(i*1.25)*.26],{cast:false})):[]),blob(1.6,1.6,0,0,.6));
const peakTex=(a,b)=>tex(1024,512,(g,W,H)=>{const l=g.createLinearGradient(0,0,0,H);l.addColorStop(0,a);l.addColorStop(1,b);g.fillStyle=l;g.fillRect(0,0,W,H);g.fillStyle='rgba(255,255,255,.75)';for(const[x,y,s]of[[190,120,1],[720,90,1.3],[900,210,.8]])for(let i=0;i<5;i++){g.beginPath();g.ellipse(x+i*32*s,y-Math.sin(i*.8)*14*s,30*s,20*s,0,0,7);g.fill();}
  [['#8fa3d8',.52,90],['#6f7fc0',.66,70],['#58609e',.82,50]].forEach(([c,y,h],k)=>{g.fillStyle=c;g.beginPath();g.moveTo(0,H);for(let x=0;x<=W;x+=64)g.lineTo(x,H*y-((x/64+k)%2?h*(1+hash(x+k)*.8):0));g.lineTo(W,H);g.fill();});});
export const caveSet=()=>{const g=grp(),wall='#8d5a86';
  const geo=new T.SphereGeometry(9,64,40),p=geo.attributes.position;for(let i=0;i<p.count;i++){let x=p.getX(i),y=p.getY(i),z=p.getZ(i);const k=1+noise(x*.8+y*.6,2)*.07+noise(z*.8-y*.7,4)*.07+noise(x*2+z*2.3+y,7)*.025;p.setXYZ(i,x*k*1.08,y*k*.92,z*k*.86);}
  // a round mouth in the back wall lets the sky in
  const idx=[...geo.index.array],keep=[];for(let i=0;i<idx.length;i+=3){let x=0,y=0,z=0;for(let j=0;j<3;j++){x+=p.getX(idx[i+j])/3;y+=p.getY(idx[i+j])/3;z+=p.getZ(idx[i+j])/3;}if(z<0&&Math.hypot((x-3)/2.5,(y-3.3)/2.7)<1)continue;keep.push(idx[i],idx[i+1],idx[i+2]);}geo.setIndex(keep);geo.computeVertexNormals();
  const tx=tex(1024,1024,(q,W,H)=>{q.fillStyle=wall;q.fillRect(0,0,W,H);const r=rng(5);for(let i=0;i<420;i++){q.fillStyle=r()<.5?'rgba(255,205,190,.09)':'rgba(50,8,80,.12)';q.beginPath();q.ellipse(r()*W,r()*H,10+r()*46,5+r()*16,r()*.6,0,7);q.fill();}});
  const shell=mesh(geo,mat(tx,{side:1}),[0,0,0],{cast:false});g.add(shell);
  for(let i=0;i<22;i++){const a=i/22*6.283;const x=3+Math.cos(a)*2.6,y=3.3+Math.sin(a)*2.8;if(y<.2)continue;g.add(at(rock(.55+hash(i)*.4,shade(wall,(hash(i+4)-.6)*.25),i),x,y,-6.4));}
  g.add(plane(20,10,glow(peakTex('#ff9e6b','#ffe2a8')),[3,3.6,-10],{recv:false}));
  g.add(plane(22,18,mat(tex(1024,900,(q,W,H)=>{q.fillStyle='#b98074';q.fillRect(0,0,W,H);const r=rng(3);for(let i=0;i<300;i++){q.fillStyle=r()<.5?'rgba(255,220,190,.14)':'rgba(60,10,70,.12)';q.beginPath();q.ellipse(r()*W,r()*H,8+r()*40,5+r()*14,0,0,7);q.fill();}})),[0,0,0],{rot:[-Math.PI/2,0,0]}));
  const r=rng(8);for(let i=0;i<20;i++){const a=r()*6.28,q=1.5+r()*5.5;g.add(at(spike(1+r()*2,.2+r()*.3,shade(wall,-.12+r()*.16),false),Math.cos(a)*q,8.3-q*q*.055,Math.sin(a)*q*.8-1));}
  for(const[x,z,h]of[[-6.4,-4,1.8],[-5.6,-4.8,1.1],[6.8,-3.4,1.6],[7,1,1.2],[-7,.8,1.5]])g.add(at(spike(h,h*.3,shade(wall,.06),true),x,0,z));
  g.add(at(pile(3.6,2.1,1500,1),-2.6,0,-3.6),at(pile(1.8,.8,420,4),4.9,0,-3.2));
  g.add(at(rock(.7,'#a5708f',3),-5.6,.2,1.5),at(rock(.5,'#a5708f',6),5.8,.15,1));
  // banners and a stolen castle door, because she has burned down four castles
  g.add(at(grp(box(1.5,2.4,.14,'#9c5a2c',[0,1.2,0]),...[-1,1].map(s=>box(1.5,.12,.18,'#4c4660',[0,1.2+s*.75,0])),ball(.09,'#f0b334',[.5,1.2,.12])),-6.1,0,-2.2,.7));
  return{root:g,sun:{dir:[.42,.62,.75]},out:true};};
export const hillSet=()=>{const g=grp(),grass='#7fb24a';
  const tx=tex(1024,1024,(q,W,H)=>{q.fillStyle=grass;q.fillRect(0,0,W,H);const r=rng(6);for(let i=0;i<900;i++){q.fillStyle=r()<.5?'rgba(220,240,120,.16)':'rgba(20,70,60,.12)';q.beginPath();q.ellipse(r()*W,r()*H,8+r()*34,4+r()*10,0,0,7);q.fill();}for(let i=0;i<260;i++){q.fillStyle=['#fff','#ffe06a','#ff9ab8'][i%3];q.beginPath();q.arc(r()*W,r()*H,2.2,0,7);q.fill();}});
  g.add(plane(70,50,mat(tx),[0,0,-8],{rot:[-Math.PI/2,0,0]}));
  const mt=(x,z,h,w,c,s)=>{const q=new T.ConeGeometry(w,h,9,5),p=q.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i);if(y<h*.49)p.setX(i,p.getX(i)*(1+noise(i*.7,s)*.16)),p.setZ(i,p.getZ(i)*(1+noise(i*.9,s+3)*.16));}q.computeVertexNormals();const snow=mesh(new T.ConeGeometry(w*.34,h*.33,9,1),mat('#fff6ee',{flatShading:true}),[0,h*.345,0]);g.add(at(grp(mesh(q,mat(c,{flatShading:true})),snow),x,h/2-.5,z));};
  mt(-17,-26,17,10,'#8b7bb8',1);mt(15,-28,20,12,'#7d74b4',2);mt(0,-32,14,12,'#9c8cc4',3);mt(27,-22,12,9,'#9384bc',4);mt(-29,-21,13,9,'#9384bc',5);
  for(const[x,z,s]of[[-7,-5,1.4],[-9,-3,1.1],[8.5,-5,1.5],[10,-2.6,1.2],[-12,-7,1.6],[12.5,-7,1.4]])g.add(at(P.tree(1,'#3f9a45',Math.round(s*10)),x,0,z,0,s));
  for(const[x,z,s,k]of[[-4.6,.6,.35,1],[5,1.4,.45,2],[4.2,-1.5,.3,4]])g.add(at(rock(s,'#a99bb8',k),x,s*.3,z));
  return{root:g,sky:['#2f8be4','#cfeafc'],sun:{dir:[.55,.8,.7]},out:true};};
export const sets={cave:caveSet,hill:hillSet};
export const props={pot:potOnFire,pile};
