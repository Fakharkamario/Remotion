// Film engine: window.draw(t,w,h) -> jpeg of the film at time t. Everything (acting, cameras, faces) comes from scene.js + cues.json
import * as T from 'three';import{buildCafe}from'./cafe.js';import{actor,load,HANDS}from'./actor.js';import{SEATS,SHOTS,ACT,GEST,STARE,propsAt}from'./scene.js';
const Q=new URLSearchParams(location.search),base=Q.get('base')||'/public/rizz3d/',only=Q.get('cast')?.split(',');
const ss=x=>{x=Math.min(1,Math.max(0,x));return x*x*(3-2*x)},mix=(a,b,k)=>a+(b-a)*k,mv=(a,b,k)=>a.map((v,i)=>mix(v,b[i]??0,k)),rad=Math.PI/180;
const nz=(t,s)=>Math.sin(t*1.13+s*7.1)*.5+Math.sin(t*2.31+s*3.7)*.3+Math.sin(t*.47+s*1.9)*.5;
const hnd=h=>{const a=Array.isArray(h)?h:HANDS[h||'relax'];return[...a,0,0,0,0,0,0].slice(0,6)};
const mh=(a,b,k)=>({to:mv(a.to,b.to,k),el:mv(a.el||[0,-1,-.3],b.el||[0,-1,-.3],k),dir:mv(a.dir,b.dir,k),palm:mv(a.palm,b.palm,k),hand:mv(hnd(a.hand),hnd(b.hand),k)});
export async function start(){
const{S,sun}=await buildCafe(base);const cues=await(await fetch(base+'cues.json')).json();
const A={};for(const n of Object.keys(SEATS)){if(only&&!only.includes(n))continue;const a=A[n]=await actor(n,base);const s=SEATS[n];a.root.position.set(...s.at);a.root.rotation.y=s.ry*rad;S.add(a.root);a.bank={};a.seed=Object.keys(A).length}
for(const n in A)for(const f of new Set(cues.face[n]||[]))try{A[n].bank[f]=await load(`${base}face/${n}/${f}.jpg`)}catch{}
const P=propsAt(S,T);const fill=new T.DirectionalLight('#ffffff',.75);S.add(fill,fill.target);const R=new T.WebGLRenderer({antialias:Q.get('aa')!=='0',preserveDrawingBuffer:true});R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;R.toneMapping=T.NoToneMapping;document.body.append(R.domElement);
const C=new T.PerspectiveCamera(),wp=o=>o.getWorldPosition(new T.Vector3());
const key=(n,t)=>{const K=ACT[n];let i=0;while(i+1<K.length&&K[i+1][0]<=t)i++;return[K[Math.max(0,i-1)],K[i]]};
const poseAt=(n,t)=>{const[a,b]=key(n,t),d=b[2]?.dur??.42,x=(t-b[0])/d,k=ss(x),over=1+.05*Math.sin(Math.min(1,Math.max(0,(x-.75)/1.1))*Math.PI);const ga=GEST[a[1]](t-a[0],t),gb=GEST[b[1]](t-b[0],t),o={};for(const p of['hips','spine','chest','neck','head'])o[p]=mv(ga[p]||[0,0,0],gb[p]||[0,0,0],k*over);o.L=mh(ga.L,gb.L,k);o.R=mh(ga.R,gb.R,k);o.sit=1;o.hips[1]+=.56-A[n].R.hips.y;
// arc: hands lift slightly mid-move instead of sliding in a line
const lift=.07*Math.sin(Math.PI*k);for(const s of['L','R']){const m=Math.hypot(...ga[s].to.map((v,i)=>v-gb[s].to[i]));o[s].to[1]+=lift*Math.min(1,m/.3);o[s].to[2]+=.4*lift*Math.min(1,m/.3)}return o};
const env=(n,t)=>{const e=cues.env[n];return e?(e[Math.round(t*30)]||0):0};
window.update=t=>{for(const n in A){const a=A[n],p=poseAt(n,t),s=a.seed,e=env(n,t),fr=STARE(n,t)?.freeze?0:1,br=Math.sin(t*1.9+s)*fr;
p.chest=[p.chest[0]-.9*br+1.2*e,p.chest[1]+1.2*nz(t*.6,s)*fr,p.chest[2]+.8*nz(t*.5,s+3)*fr];p.spine=[p.spine[0]+.5*br,p.spine[1],p.spine[2]+.9*nz(t*.45,s+5)*fr];
for(const h of['L','R']){p[h].to=p[h].to.map((v,i)=>v+.0045*nz(t*1.1,s+i*2+(h==='L'?0:9))*fr+(i===1?.016*e*(p[h].to[1]>.86?1:0):0))}
const base=p.head;p.head=[0,0,0];p.neck=[0,0,0];a.pose(p);
// eye-line: turn neck + head towards the current target, on top of the gesture's own head attitude
const g=STARE(n,t);let yaw=0,pit=0;const aim=q=>{const tg=q==null?null:Array.isArray(q)?new T.Vector3(...q):A[q]?wp(A[q].B.head).add(new T.Vector3(0,.1,0)):SEATS[q]?new T.Vector3(SEATS[q].at[0],1.2,SEATS[q].at[2]):null;if(!tg)return[0,0];const h=a.B.chest.worldToLocal(tg.clone()).sub(a.R.head.clone().sub(a.R.chest)).sub(new T.Vector3(0,.1,0));return[Math.max(-(n==='sophia'||n==='mia'?50:n==='felax'?60:78),Math.min(n==='sophia'||n==='mia'?50:n==='felax'?60:78,Math.atan2(h.x,h.z)/rad)),-Math.atan2(h.y,Math.hypot(h.x,h.z))/rad]};
const f0=aim(g.from),f1=aim(g.to);yaw=mix(f0[0],f1[0],ss(g.k));pit=mix(f0[1],f1[1],ss(g.k))+4*Math.sin(Math.PI*ss(g.k))*Math.min(1,Math.abs(f0[0]-f1[0])/40);
const nod=e*3.2*Math.sin(t*9.5+s);p.neck=[pit*.4+base[0]*.35,yaw*.4+base[1]*.35,base[2]*.4+.8*nz(t*.7,s+11)*fr];p.head=[pit*.6+base[0]*.65+nod-1.5*e,yaw*.6+base[1]*.65+1.4*nz(t*.55,s+13)*fr,base[2]*.6+1.2*nz(t*.8,s+17)*fr+e*1.5*Math.sin(t*6.1+s)];a.pose(p);
const fc=cues.face[n]?.[Math.min(cues.face[n].length-1,Math.floor(t*15))];if(fc&&a.bank[fc])a.face(a.bank[fc])}
P(t,A)};
window.draw=(t,w,h,cam)=>{const sh=cam?{cam}:SHOTS.filter(s=>s.a<=t+1e-4).pop();window.update(t);R.setPixelRatio(1);R.setSize(w,h,false);const x=sh.b?(t-sh.a)/(sh.b-sh.a):0,c=typeof sh.cam==='function'?sh.cam(x,t,A):sh.cam;C.fov=c.fov;C.aspect=w/h;C.near=.05;C.far=60;C.position.set(...c.pos);C.up.set(Math.sin((c.roll||0)*rad),Math.cos((c.roll||0)*rad),0);C.lookAt(...c.look);C.updateProjectionMatrix();{const d=new T.Vector3(...c.look).sub(C.position),r=new T.Vector3().crossVectors(d,C.up).normalize();fill.position.copy(C.position).addScaledVector(r,-.9).add(new T.Vector3(0,.7,0));fill.target.position.set(...c.look)}for(const n in A)A[n].root.visible=!(c.hide||[]).includes(n);R.render(S,C);return R.domElement.toDataURL('image/jpeg',.95)};
window.ready=1}
