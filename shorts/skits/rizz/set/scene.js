// "Zero Effort": who sits where, what everyone does, where they look, and every camera. Times in seconds.
export const SEATS={felax:{at:[-.8,0,-.2],ry:0},sophia:{at:[-.04,0,-.2],ry:0},mia:{at:[.66,0,-.2],ry:0},marlon:{at:[-.28,0,1.12],ry:180},andrew:{at:[.6,0,1.14],ry:180}};
const S=Math.sin;
// hands in the sitter's own space: +x = their left, +z = forward (table edge .25), table top y = .76
const h=(to,dir,palm,hand,el)=>({to,dir,palm,hand,el}),mir=o=>({...o,to:[-o.to[0],...o.to.slice(1)],dir:[-o.dir[0],...o.dir.slice(1)],palm:[-o.palm[0],...o.palm.slice(1)],el:o.el&&[-o.el[0],...o.el.slice(1)]});
const T_=h([.17,.815,.37],[-.62,-.08,.78],[0,-1,0],'relax',[.8,-.9,-.2]),TR=mir(T_),both=o=>({L:o,R:mir(o)}),chinR=h([-.125,1.045,.185],[.12,1,-.12],[.5,0,-1],'fist',[-.55,-1,.25]);
const up=h([.36,1.1,.3],[.35,.75,.55],[-.2,.55,1],'open',[.7,-1,-.2]);
export const GEST={
rest:()=>({L:T_,R:TR}),
lean:()=>({spine:[9,0,0],chest:[4,0,0],L:h([.13,.815,.46],[-.8,-.05,.6],[0,-1,0],'relax'),R:mir(h([.13,.83,.45],[-.8,-.05,.6],[0,-1,0],'relax'))}),
flirt:t=>({spine:[11,0,-3],chest:[4,-5,0],head:[-3,0,7],L:h([.2,.815,.44],[-.8,-.05,.6],[0,-1,0],'relax'),R:h([-.17+.05*S(t*7),1.0+.015*S(t*14),.47],[.25*S(t*7),.12,1],[1,-.15,0],'point',[-.8,-.6,0])}),
off:t=>({spine:[-3,0,0],chest:[-2,8,0],head:[2,0,-6],L:T_,R:h([-.2,1.02+.02*S(t*8),.36],[-.25-.18*S(t*8),1,.2],[0,.15,1],'open',[-.5,-1,-.1])}),
heart:()=>({spine:[-4,0,0],chest:[3,0,0],head:[6,0,6],L:T_,R:h([-.05,.98,.28],[.92,.28,-.05],[0,.1,-1],'flat',[-.8,-.8,.1])}),
throwup:t=>({spine:[-5,0,0],chest:[-4,0,0],head:[-6,0,0],L:{...up,to:[.4,1.12+.02*S(t*11),.27]},R:mir({...up,to:[.4,1.12+.02*S(t*11),.27]})}),
atFelax:t=>({spine:[4,8,0],chest:[2,12,0],head:[0,0,3],L:h([.42,1.06,.38+.02*S(t*9)],[.62,.02,.8],[-.3,-1,0],'point',[.7,-.7,-.2]),R:TR}),
chin:()=>({spine:[8,-8,-2],chest:[3,-6,-2],head:[3,0,-5],L:h([.16,.815,.42],[-.7,-.05,.7],[0,-1,0],'relax'),R:chinR}),
cool:()=>({spine:[-5,-4,0],chest:[-2,-6,1],head:[-1,0,-4],L:h([.22,.815,.38],[-.35,-.05,.95],[0,-1,0],'relax'),R:h([-.27,.815,.3],[.5,-.05,.85],[0,-1,0],'relax')}),
soft:t=>({spine:[3,-4,0],chest:[1,-4,0],head:[2,0,-6],L:h([.16,.86,.38],[-.5,.3,.8],[-.3,1,.1],'open'),R:h([-.27,.815,.3],[.5,-.05,.85],[0,-1,0],'relax')}),
melt:t=>({spine:[4,0,2],chest:[2,0,0],head:[4,0,9+3*S(t*1.6)],...both(h([.07,.9,.25],[-.3,1,-.08],[-.6,.1,-.8],'relax',[.7,-1,.1]))}),
chest2:()=>({spine:[5,0,0],chest:[4,0,0],head:[2,0,5],...both(h([.13,.96,.24],[-.85,.45,-.05],[0,.1,-1],'flat',[.8,-.7,.1]))}),
grab:t=>({spine:[12,0,0],chest:[6,0,0],head:[-6,0,2*S(t*20)],...both(h([.24,1.13,.27],[-.35,1,-.1],[-.8,0,-.3],'spread',[.7,-1,.1]))}),
write:t=>({spine:[15,0,0],chest:[9,0,0],head:[10,0,4],L:h([.15,.80,.38],[-.8,-.05,.5],[0,-1,0],'flat'),R:h([-.02+.045*S(t*2.1)+.008*S(t*23),.835+.007*S(t*29),.42],[.35,-.38,.85],[.5,-.8,-.2],'pinch',[-.8,-.8,0])}),
ask:t=>({spine:[7,0,0],chest:[4,0,0],head:[-2,0,-4],...both(h([.25,.98+.015*S(t*10),.36],[.25,.25,.95],[-.1,1,.15],'open',[.7,-1,-.2]))}),
sass:t=>({spine:[-4,0,0],chest:[-2,-6,3],head:[-2,5*S(t*7),-7],L:h([.3,1.0,.3],[.5,.5,.7],[0,.8,.6],'open',[.8,-1,-.2]),R:h([-.09,.95,.25],[.95,.2,0],[0,0,-1],'flat',[-.8,-.8,.1])}),
raise:t=>({spine:[-2,0,4],chest:[-5,0,4],head:[-5,0,-3],L:T_,R:h([-.23+.02*S(t*12),1.26,.16],[-.05+.12*S(t*12),1,.05],[0,0,1],'open',[-1,-.3,.2])}),
two:t=>({spine:[4,0,-3],chest:[-3,0,-4],head:[-4,0,4],L:T_,R:h([-.2,1.13+.015*S(t*13),.32],[-.05,1,.12],[0,0,1],'two',[-1,-.8,0])}),
wipe:t=>({spine:[8,0,0],chest:[6,0,0],head:[8,0,7],L:T_,R:h([-.085,1.17,.21],[.45,1,-.35],[.6,0,-.8],'point',[-.7,-1,.2])}),
tuck:()=>({spine:[1,6,0],chest:[0,8,0],head:[0,8,-7],L:h([.25,1.15,.09],[-.42,1,-.12],[-1,-.3,0],'pinch',[1,-.7,.2]),R:TR}),
bud:t=>({spine:[4,3,0],chest:[2,3,0],head:[-1,0,-3],L:h([.27,.97,.27],[-.1,.9,.35],[-.4,.3,-.8],'pinch',[.8,-1,0]),R:TR}),
slam:()=>({spine:[17,0,0],chest:[8,0,0],head:[-14,0,0],...both(h([.24,.80,.44],[-.15,-.05,1],[0,-1,0],'spread',[.9,-.4,-.4]))}),
clasp:t=>({spine:[3,0,2],chest:[2,0,0],head:[2,0,8],...both(h([.055,.89+.01*S(t*6),.29],[-.22,.95,.2],[-1,0,0],'flat',[.8,-1,0]))}),
dial:t=>({spine:[8,0,0],chest:[5,0,0],head:[12,0,0],L:h([.03,.99+.012*S(t*17),.37],[-.7,.2,.3],[0,-.6,-.7],'point',[.8,-.8,0]),R:h([-.1,.97,.36],[.25,.75,.5],[.2,.4,-.9],'cup',[-.7,-1,0])}),
phone:t=>({spine:[-2,0,0],chest:[-3,0,0],head:[-3,0,-9],L:h([.27,1.0,.33],[.2,.5,.8],[-.2,.8,.5],'open'),R:h([-.18,1.17,.13],[.18,1,-.02],[1,0,.1],'cup',[-1,-.8,.2])}),
lower:()=>({spine:[9,0,0],chest:[7,0,0],head:[9,0,-4],L:T_,R:h([-.13,.85,.37],[.35,.35,.85],[.3,.8,-.3],'cup',[-.8,-1,0])}),
pat:t=>({spine:[2,-12,0],chest:[2,-14,0],head:[2,0,5],L:h([.44,1.0+.02*Math.abs(S(t*6)),.02],[.85,-.2,.3],[0,-1,0],'flat',[.7,-.8,-.3]),R:TR}),
};
const W=[-2.6,1.32,.55];// the window: Felax's favourite place to look
export const ACT={
felax:[[0,'cool'],[6.35,'chin',{dur:.7}],[8.9,'cool'],[11.8,'soft',{dur:.6}],[14.5,'cool'],[22.2,'soft',{dur:.5}],[24.5,'cool'],[26.2,'chin',{dur:.7}],[29.0,'cool'],[31.95,'tuck',{dur:.5}],[32.5,'bud',{dur:.4}],[37.0,'cool']],
sophia:[[0,'rest'],[2.35,'off',{dur:.35}],[4.2,'rest'],[8.55,'melt',{dur:.5}],[10.9,'clasp'],[14.6,'rest'],[17,'lean'],[21,'rest'],[23.8,'raise',{dur:.3}],[25.6,'clasp'],[28.5,'chest2',{dur:.25}],[31,'rest'],[34.45,'slam',{dur:.22}],[37,'rest'],[38.75,'grab',{dur:.35}],[40.6,'clasp']],
mia:[[0,'rest'],[5,'lean'],[9.5,'rest'],[13.6,'chest2',{dur:.35}],[15.4,'clasp'],[18.3,'rest'],[20.3,'sass',{dur:.3}],[22.6,'rest'],[24.7,'two',{dur:.3}],[26.4,'clasp'],[28.55,'grab',{dur:.25}],[31,'rest'],[37.45,'clasp',{dur:.45}],[41,'rest']],
marlon:[[0,'flirt'],[2.35,'lean'],[3.6,'rest'],[5.05,'throwup',{dur:.3}],[5.62,'atFelax',{dur:.3}],[7.2,'rest'],[10.85,'grab',{dur:.24}],[12.3,'rest'],[15.1,'atFelax',{dur:.28}],[16.8,'rest'],[18.55,'chin',{dur:.5}],[20.6,'throwup',{dur:.35}],[22,'rest'],[25,'ask',{dur:.35}],[27.6,'lean'],[28.55,'grab',{dur:.25}],[31.4,'rest'],[39.55,'dial',{dur:.35}],[40.2,'phone',{dur:.32}],[42.45,'lower',{dur:.6}]],
andrew:[[0,'rest'],[3.6,'heart',{dur:.35}],[5.4,'rest'],[9.8,'lean'],[13.2,'write',{dur:.5}],[19.0,'rest'],[21.2,'heart'],[23,'write'],[26.8,'chest2',{dur:.5}],[30.35,'wipe',{dur:.45}],[32,'heart',{dur:.6}],[36,'rest'],[43.0,'pat',{dur:.5}]]};
const LOOK={
felax:[[0,W],[32.45,'andrew'],[33.9,'sophia'],[35.9,'andrew'],[36.95,W]],
sophia:[[0,'marlon'],[3.1,'mia'],[4.6,'marlon'],[6.2,'felax'],[8.6,[-.75,1.2,.85]],[9.9,'marlon'],[11.4,'felax'],[17,'andrew'],[20.4,'mia'],[22.4,'felax'],[24.4,'mia'],[26.4,'felax'],[37.6,'mia'],[40.2,'marlon']],
mia:[[0,'marlon'],[2.4,'sophia'],[3.6,'andrew'],[5.2,'marlon'],[6.4,'felax'],[9.0,'sophia'],[11.2,'felax'],[15.4,'marlon'],[19,'marlon'],[22.4,'felax'],[24.1,'sophia'],[26.4,'felax'],[37.9,'sophia'],[40.2,'marlon']],
marlon:[[0,'sophia'],[3.8,'andrew'],[5.0,'sophia'],[5.5,'felax'],[9.0,'sophia'],[11.8,'felax'],[13.8,'mia'],[15.2,'mia'],[15.75,'felax'],[17,'andrew'],[18.6,W],[19.0,'mia'],[22.5,'felax'],[24.1,'sophia'],[25.1,'mia'],[26.6,'felax'],[37.7,'mia'],[39.0,'sophia'],[39.5,[-.25,.95,.7]],[40.25,'sophia'],[42.5,[-.2,.85,.65]],[43.3,'andrew']],
andrew:[[0,'marlon'],[2.4,'sophia'],[3.7,'marlon'],[5.4,'felax'],[9,'sophia'],[12,'felax'],[13.4,[.56,.98,.5]],[14.9,'mia'],[15.9,[.56,.98,.5]],[17.05,'marlon'],[17.7,[.56,.98,.5]],[19,'marlon'],[20.6,'mia'],[23.1,[.56,.98,.5]],[26.4,'felax'],[37.5,'mia'],[40,'marlon']]};
export const STARE=(n,t)=>{const L=LOOK[n];let i=0;while(i+1<L.length&&L[i+1][0]<=t)i++;return{from:L[Math.max(0,i-1)][1],to:L[i][1],k:(t-L[i][0])/.36,freeze:n!=='felax'&&t>28.85&&t<30.25}};
const e=x=>x*x*(3-2*x),l3=(a,b,k)=>a.map((v,i)=>v+(b[i]-v)*k),cam=(p0,l0,f0,p1=p0,l1=l0,f1=f0,o={})=>x=>({pos:l3(p0,p1,o.lin?x:e(x)),look:l3(l0,l1,o.lin?x:e(x)),fov:f0+(f1-f0)*e(x),...o});
const A_=['felax','sophia','mia'],B_=['marlon','andrew'];
export const SHOTS=[
{a:0,b:2.4,cam:cam([.62,1.46,-1.0],[-.3,1.12,1.0],35,[.5,1.42,-.9],[-.3,1.13,1.0],32,{hide:['mia']})},
{a:2.4,b:3.65,cam:cam([.5,1.38,1.3],[.18,1.13,-.2],35,[.44,1.36,1.18],[.14,1.14,-.2],33,{hide:B_})},
{a:3.65,b:5.0,cam:cam([.32,1.3,-.35],[.58,1.17,1.1],31,[.36,1.3,-.25],[.58,1.18,1.1],30,{hide:A_})},
{a:5.0,b:6.3,cam:cam([-.1,1.34,-.62],[-.3,1.1,1.1],36,[-.14,1.34,-.52],[-.34,1.12,1.1],35,{hide:['sophia','mia']})},
{a:6.3,b:8.75,cam:cam([-.95,1.28,1.05],[-.78,1.14,-.2],33,[-1.02,1.26,.74],[-.8,1.19,-.2],28,{hide:B_})},
{a:8.75,b:10.75,cam:cam([.22,1.2,1.0],[-.04,1.12,-.2],27,[.16,1.2,.86],[-.04,1.14,-.2],25,{hide:B_})},
{a:10.75,b:11.7,cam:cam([-.2,1.28,.0],[-.28,1.21,1.12],34,[-.21,1.28,.12],[-.28,1.23,1.12],31,{hide:A_})},
{a:11.7,b:13.6,cam:cam([-1.2,1.24,.95],[-.72,1.13,-.2],32,[-1.12,1.24,.7],[-.77,1.18,-.2],28,{hide:B_})},
{a:13.6,b:15.1,cam:cam([.56,1.32,1.1],[.5,1.17,-.2],31,[.58,1.3,1.0],[.54,1.18,-.2],29,{hide:B_})},
{a:15.1,b:16.6,cam:cam([.75,1.5,-1.02],[-.36,1.1,.9],37,[.66,1.48,-.98],[-.38,1.1,.9],35,{hide:['mia']})},
{a:16.6,b:18.75,cam:cam([.84,1.34,-.42],[.58,1.13,1.0],36,[.78,1.32,-.32],[.58,1.15,1.0],34,{hide:A_})},
{a:18.75,b:20.25,cam:cam([.12,1.3,-.3],[-.26,1.12,1.1],31,[.06,1.3,-.2],[-.27,1.14,1.1],29,{hide:A_})},
{a:20.25,b:22.2,cam:cam([.42,1.28,1.05],[.66,1.15,-.2],31,[.46,1.27,.95],[.66,1.16,-.2],30,{hide:B_})},
{a:22.2,b:23.85,cam:cam([-.8,1.26,1.0],[-.78,1.15,-.2],31,[-.88,1.24,.74],[-.79,1.19,-.2],28,{hide:B_})},
{a:23.85,b:24.85,cam:cam([.05,1.3,1.12],[-.07,1.24,-.2],33,[.05,1.3,1.05],[-.07,1.24,-.2],31,{hide:B_})},
{a:24.85,b:26.15,cam:cam([.2,1.33,1.3],[.34,1.17,-.2],31,[.24,1.32,1.2],[.36,1.18,-.2],30,{hide:B_})},
{a:26.15,b:28.6,cam:cam([-1.2,1.27,.9],[-.77,1.17,-.2],30,[-1.1,1.24,.6],[-.79,1.215,-.2],25,{hide:B_})},
{a:28.6,b:30.3,cam:cam([2.25,1.72,.5],[-.3,.98,.45],37,[2.2,1.7,.5],[-.3,.98,.45],36.5)},
{a:30.3,b:31.85,cam:cam([.5,1.3,-.1],[.6,1.2,1.12],30,[.52,1.3,.08],[.6,1.23,1.12],28,{hide:A_})},
{a:31.85,b:34.4,cam:cam([-.1,1.3,1.0],[-.77,1.15,-.2],30,[-.2,1.28,.82],[-.78,1.17,-.2],27.5,{hide:B_})},
{a:34.4,b:35.7,cam:cam([-.02,1.2,.82],[-.04,1.13,-.1],31,[-.03,1.19,.66],[-.04,1.14,-.1],29,{hide:B_})},
{a:35.7,b:37.4,cam:cam([-.4,1.28,.95],[-.8,1.17,-.2],29,[-.46,1.27,.85],[-.8,1.18,-.2],28,{hide:B_})},
{a:37.4,b:38.7,cam:cam([.86,1.22,.95],[.64,1.12,-.2],29,[.83,1.21,.86],[.64,1.13,-.2],28,{hide:B_})},
{a:38.7,b:39.8,cam:cam([.32,1.25,1.2],[.24,1.1,-.2],33,[.3,1.24,1.1],[.2,1.11,-.2],31,{hide:B_})},
{a:39.8,b:42.5,cam:cam([-.05,1.32,-.45],[-.28,1.13,1.1],33,[-.1,1.31,-.2],[-.28,1.17,1.1],30,{hide:A_})},
{a:42.5,b:44.6,cam:cam([.02,1.36,-.75],[.06,1.08,1.1],36,[.02,1.34,-.62],[.02,1.1,1.1],34,{hide:A_})}];
// props: phone, earbud, pen + napkin, the spoon
export const propsAt=(S,T)=>{const M=(c,o={})=>new T.MeshPhongMaterial({color:c,shininess:60,...o}),mk=(g,m)=>{const x=new T.Mesh(g,m);x.castShadow=true;S.add(x);return x};
const phone=mk(new T.BoxGeometry(.074,.15,.009),M('#17181c')),scr=new T.Mesh(new T.PlaneGeometry(.066,.138),new T.MeshBasicMaterial({color:'#9fd0ff'}));scr.position.z=.0051;phone.add(scr);
const bud=mk(new T.SphereGeometry(.009,14,10),M('#ffffff')),st=new T.Mesh(new T.CylinderGeometry(.0042,.0036,.028,10),M('#ffffff'));st.position.set(0,-.015,.003);bud.add(st);
const pen=mk(new T.CylinderGeometry(.0045,.003,.15,8),M('#2a4d9b')),nap=mk(new T.BoxGeometry(.17,.002,.13),M('#fbf6ea')),spoon=new T.Group();S.add(spoon);const b1=new T.Mesh(new T.SphereGeometry(.018,14,10),M('#cfd3d8'));b1.scale.set(1.25,.3,.85);const b2=new T.Mesh(new T.CylinderGeometry(.0032,.0045,.11,8),M('#cfd3d8'));b2.rotation.z=Math.PI/2;b2.position.x=.068;spoon.add(b1,b2);
nap.position.set(.6,.762,.68);const v=new T.Vector3(),q=new T.Quaternion();
return(t,A)=>{const hold=(o,a,s,off,rot)=>{const w=a.H[s].b.wrist;w.updateWorldMatrix(true,false);o.position.copy(w.localToWorld(v.set(...off)));o.quaternion.copy(w.getWorldQuaternion(q)).multiply(new T.Quaternion().setFromEuler(new T.Euler(...rot)))};
phone.visible=!!A.marlon&&t>39.5;if(phone.visible)hold(phone,A.marlon,'R',[-.115,-.034,.005],[Math.PI/2,0,Math.PI/2]);
pen.visible=!!A.andrew;const wr=(t>13.3&&t<19.05)||(t>23.1&&t<26.85);if(pen.visible){if(wr)hold(pen,A.andrew,'R',[-.105,-.045,.045],[.5,0,-.55]);else{pen.position.set(.52,.768,.66);pen.rotation.set(0,.6,Math.PI/2)}}
bud.visible=!!A.felax&&t>32.35;if(bud.visible){if(t>32.5)hold(bud,A.felax,'L',[.125,-.055,.035],[0,0,-.6]);else{const H=A.felax.B.head;bud.position.copy(H.localToWorld(v.set(.094,.1,.016)));bud.quaternion.copy(H.getWorldQuaternion(q))}}
const f=t-29.15,y=f<0?.99:Math.max(.772,.99-4.9*f*f),bn=f>.21?.035*Math.exp(-(f-.21)*9)*Math.abs(Math.sin((f-.21)*17)):0;spoon.visible=t>28.4;spoon.position.set(.38,y+bn,.36);spoon.rotation.set(f<0?0:Math.min(f*9,2)*Math.exp(-f*3),.5+f*.8*Math.exp(-Math.max(0,f)*4),f<.21?-.5:Math.sin(f*30)*.25*Math.exp(-(f-.21)*8))}};
