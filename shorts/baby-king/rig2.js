// Ink dragons, the Narrator's own face, helmets and crowns for the Inkorama engine.
// Any cast entry with `draw(g,c,p,t)` replaces the human puppet; `face:'ring'` gives a human round ringed eyes; `over(g,c,p,t)` paints on the head.
import {Studio} from '/studio/studio.js';
import {INK,clamp,lerp,shade,mix,rng,hash,noise} from '/studio/util.js';
export const LW=.8;
export const ol=(g,fill,lw=LW)=>{g.lineJoin='round';g.lineCap='round';g.strokeStyle=INK;g.lineWidth=lw*2;g.stroke();g.fillStyle=fill;g.fill();};
export const ell=(g,x,y,a,b,r=0)=>{g.beginPath();g.ellipse(x,y,a,b,r,0,7);};
const blinkAt=(t,sd)=>((t+sd*1.7)%(3.1+hash(sd)*1.4))<.12;
// round eye with a ring, used by the Narrator and by every dragon
export function ringEye(g,x,y,rx,ry,p,s,o={}){const look=p.look||[0,0],e=p._e||p.eyes,bl=o.blink&&e!=='arc';g.save();g.translate(x,y);g.lineCap='round';g.strokeStyle=INK;
  if(bl||e==='closed'){g.lineWidth=2;g.beginPath();g.moveTo(-rx*.85,0);g.quadraticCurveTo(0,ry*.55,rx*.85,0);g.stroke();}
  else if(e==='arc'){g.lineWidth=2.2;g.beginPath();g.moveTo(-rx*.8,ry*.25);g.quadraticCurveTo(0,-ry*.95,rx*.8,ry*.25);g.stroke();}
  else{const w=e==='wide'?1.08:1;ell(g,0,0,rx*w,ry*w);ol(g,o.white||'#fff',.95);g.save();ell(g,0,0,rx*w,ry*w);g.clip();const lx=look[0]*.8,ly=look[1]*.8+(e==='lid'?ry*.12:0);
    const k=e==='wide'?(p.tiny?.45:.9):1;if(o.slit){ell(g,lx,ly,rx*.62*k,ry*.68*k);g.fillStyle=o.iris;g.fill();ell(g,lx,ly,rx*.3*k,ry*.62*k);g.fillStyle=INK;g.fill();}
    else{ell(g,lx,ly,rx*.6*k,ry*.6*k);g.fillStyle=o.iris||'#4a3226';g.fill();ell(g,lx,ly,rx*.34*k,ry*.34*k);g.fillStyle='#150a10';g.fill();}
    g.fillStyle='#fff';ell(g,lx-rx*.22,ly-ry*.26,rx*.17,ry*.17);g.fill();
    if(p.shine){g.fillStyle='rgba(150,215,255,.85)';ell(g,0,ry*.8,rx*.85,ry*.3);g.fill();}
    if(e==='lid'){g.beginPath();g.rect(-rx*1.3,-ry*1.3,rx*2.6,ry*1.02);g.fillStyle=o.lid;g.fill();g.lineWidth=1.8;g.beginPath();g.moveTo(-rx*1.2,-ry*.28);g.lineTo(rx*1.2,-ry*.28);g.stroke();}
    g.restore();ell(g,0,0,rx*w,ry*w);g.lineWidth=1.5;g.stroke();
    if(o.lash){g.lineWidth=1.3;for(const a of[0,1,2]){g.beginPath();g.moveTo(s*rx*(.95-a*.2),-ry*(.35+a*.25));g.lineTo(s*rx*(1.55-a*.25),-ry*(.65+a*.4));g.stroke();}}}
  g.restore();}
// `spin`: turn a whole flat puppet about its middle (tumbling, upside down) without cutting it at the feet
const spinCards=st=>{if(st.gl._spin)return;st.gl._spin=1;const r=st.gl.render.bind(st.gl);st.gl.render=(sc,cam)=>{for(const k in st._sp||{}){const c=st.cards.get(k);if(c&&c.o.parent)c.o.rotateZ(-st._sp[k]*Math.PI/180);}st._sp={};r(sc,cam);};};
const _pose=Studio.prototype.pose;
Studio.prototype.pose=function(a,t,abs){globalThis.NOW=abs;globalThis.BT=0;for(const l of this.s.lines)if(l.who==='baby'&&abs>=l.start&&abs<l.end)globalThis.BT=l.env[Math.min(l.env.length-1,Math.floor((abs-l.start)*25))];const p=_pose.call(this,a,t,abs),c=this.s.cast[a.id],sh=this.shotAt(abs);if(p.bob)p.jump=(p.jump||0)+Math.sin(abs*1.9)*p.bob;const i=(sh.actors||[]).indexOf(a),st=this;if(p.spin){spinCards(st);(st._sp||={})[a.id+'#'+i]=p.spin;}
  if(c.draw){const was=p.prop;p.prop=(g)=>{g.save();const m=g.getTransform();g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,g.canvas.width,g.canvas.height);g.setTransform(m);c.draw(g,c,p,abs);if(was)was(g,p,abs,t);g.restore();};}
  else if(c.face==='ring'||c.over){ // paint inside the head, at the moment the engine asks about tears, so that hands still go in front
    const tear=p.tear;if(c.face==='ring'){p._e=p.eyes;if(p.eyes==='wide'&&p.brow)p.brow=[p.brow[0]+2.6,p.brow[1],p.brow[2]+2.6,p.brow[3]];else if(p.brow)p.brow=[p.brow[0]+1.8,p.brow[1],p.brow[2]+1.8,p.brow[3]];p.eyes='ring';}
    if(c.over){const was=p.prop;p.prop=(g,q)=>{const hx=clamp(p.yaw||0,-1,1)*2.4+(p.headX||0),hy=q.shY-20.5+(p.headY||0)+Math.sin(t*2.3+(c.seed||1))*.25;g.save();g.translate(hx,hy);g.rotate((p.tilt||0)*Math.PI/180);c.over(g,c,p,abs);g.restore();if(was)was(g,q);};}
    if(c.face==='ring')Object.defineProperty(p,'tear',{get(){const g=st.cards.get(a.id+'#'+i)?.cv.getContext('2d');if(g&&!p.back){const yaw=clamp(p.yaw||0,-1,1),fx=yaw*21*.62,cs=1-Math.abs(yaw)*.32,sd=c.seed||1;
      for(const s of[-1,1])ringEye(g,fx+s*7.6*cs,.6,5*cs,5.5,p,s,{lid:c.skin,blink:blinkAt(abs,sd)});
      g.strokeStyle=INK;g.lineWidth=1.3;g.lineJoin='round';g.lineCap='round';const n=yaw<0?-1:1;g.beginPath();g.moveTo(fx-.2*n,4);g.lineTo(fx+1.8*n,6.6);g.lineTo(fx-.9*n,7.3);g.stroke();}return tear;}});}
  return p;};
// ---- dragons. Feet at 0,0; about 112 units tall with horns; looks at the camera like every puppet in this world
const tri=(g,a,b,c,f)=>{g.beginPath();g.moveTo(...a);g.lineTo(...b);g.lineTo(...c);g.closePath();ol(g,f);};
function tube(g,pts,w0,w1,col,n=22){const B=u=>{const[a,b,c,d]=pts,v=1-u;return[0,1].map(i=>v*v*v*a[i]+3*v*v*u*b[i]+3*v*u*u*c[i]+u*u*u*d[i]);};
  const L=[],Rr=[];for(let i=0;i<=n;i++){const u=i/n,p=B(u),q=B(Math.min(1,u+.02)),o=B(Math.max(0,u-.02)),a=Math.atan2(q[1]-o[1],q[0]-o[0]),w=lerp(w0,w1,u)/2;L.push([p[0]-Math.sin(a)*w,p[1]+Math.cos(a)*w]);Rr.push([p[0]+Math.sin(a)*w,p[1]-Math.cos(a)*w]);}
  g.beginPath();[...L,...Rr.reverse()].forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));g.closePath();ol(g,col);return B;}
function shadeIn(g,x,w,y0,y1){const l=g.createLinearGradient(x-w,0,x+w,0);l.addColorStop(0,'rgba(28,4,80,.36)');l.addColorStop(.42,'rgba(28,4,80,0)');l.addColorStop(1,'rgba(255,245,220,.16)');g.fillStyle=l;g.fillRect(x-w*1.5,y0,w*3,y1-y0);}
export function wing(g,s,c,k,f,t){ // k 0 folded, 1 spread; f = flap -1..1
  const P=(a,b)=>{const x=lerp(a[0],b[0],k),y=lerp(a[1],b[1],k);return[s*x,-58+(y+58)*(1-(1-f)*.6*k)];};
  const S=[s*11,-57],W=P([31,-93],[32,-108]),T=[P([45,-66],[57,-96]),P([41,-42],[56,-58]),P([30,-24],[43,-36])],E=P([12,-30],[14,-34]);
  g.beginPath();g.moveTo(...S);g.quadraticCurveTo(s*14,W[1]*.55-28,...W);g.quadraticCurveTo((W[0]+T[0][0])/2+s*3,(W[1]+T[0][1])/2-4,...T[0]);
  const dip=(a,b)=>g.quadraticCurveTo((a[0]+b[0])/2-s*7,(a[1]+b[1])/2-4,...b);dip(T[0],T[1]);dip(T[1],T[2]);dip(T[2],E);g.closePath();ol(g,c.wing);
  g.save();g.clip();const l=g.createLinearGradient(0,-100,0,-20);l.addColorStop(0,'rgba(28,4,80,.05)');l.addColorStop(1,'rgba(28,4,80,.36)');g.fillStyle=l;g.fillRect(-60,-130,120,130);g.restore();
  g.strokeStyle=INK;g.lineWidth=1;for(const q of[T[1],T[2]]){g.beginPath();g.moveTo(...W);g.quadraticCurveTo((W[0]+q[0])/2+s*2,(W[1]+q[1])/2,...q);g.stroke();}
  g.lineCap='round';g.beginPath();g.moveTo(...S);g.quadraticCurveTo(s*14,W[1]*.55-28,...W);g.strokeStyle=INK;g.lineWidth=6.4;g.stroke();g.strokeStyle=c.col;g.lineWidth=4.6;g.stroke();
  g.beginPath();g.moveTo(W[0]-s*2,W[1]);g.lineTo(W[0]+s*1,W[1]-7);g.lineTo(W[0]+s*3,W[1]+1);ol(g,c.horn);}
function claw(g,x,y,s,c){for(const i of[-1,0,1]){g.beginPath();g.moveTo(x+i*3.4-1.5,y);g.lineTo(x+i*3.6,y+5);g.lineTo(x+i*3.4+1.5,y);ol(g,c.horn,.6);}ell(g,x,y-1,5.6,4.3);ol(g,c.col);}
function elbow(a,h,s){const mx=(a[0]+h[0])/2,my=(a[1]+h[1])/2,d=Math.hypot(h[0]-a[0],h[1]-a[1]),b=Math.sqrt(Math.max(0,15*15-d*d/4));const nx=-(h[1]-a[1])/(d||1),ny=(h[0]-a[0])/(d||1),k=(s*nx>0?1:-1);return[mx+nx*b*k,my+ny*b*k];}
const body=(g,w)=>{g.beginPath();g.moveTo(-9*w,-61);g.bezierCurveTo(-15*w,-54,-25*w,-34,-24*w,-17);g.bezierCurveTo(-23*w,-3,-10*w,-2,0,-2);g.bezierCurveTo(10*w,-2,23*w,-3,24*w,-17);g.bezierCurveTo(25*w,-34,15*w,-54,9*w,-61);g.closePath();};
export function drawDragon(g,c,p,t){
  const sd=c.seed||1,yaw=clamp(p.yaw||0,-1,1),br=Math.sin(t*1.9+sd),B=c.fat||1,H=c.head||1,fly=p.fly||0,drop=(p.drop||0)*.9;
  const f=fly?Math.sin(t*(p.beat||7)+sd):.92+br*.04,k=fly?1:(p.spread||0);
  g.translate(0,-5.2);if(c.k)g.scale(c.k,c.k);
  if(fly)g.translate(0,Math.sin(t*(p.beat||7)+sd+2)*2-3);
  if(p.headOnly){g.translate(0,p.hy??66);}
  if(!p.headOnly){
  // tail
  const ts=c.tailSide||1,wag=Math.sin(t*1.6+sd)*4*(p.wag||1);const tp=fly?[[0,-12],[ts*6,4],[ts*12,-2],[ts*22+wag,6]]:[[ts*10,-9],[ts*36,4],[ts*52+wag*.3,-4],[ts*46+wag,-30]];
  const e=tp[3],a=Math.atan2(e[1]-tp[2][1],e[0]-tp[2][0]);g.save();g.translate(...e);g.rotate(a);g.beginPath();g.moveTo(-1,0);g.quadraticCurveTo(-1,-8,3,-7);g.lineTo(12,0);g.lineTo(3,7);g.quadraticCurveTo(-1,8,-1,0);ol(g,c.wing);g.restore();
  tube(g,tp,13*B,3.6,shade(c.col,-.1));
  for(const s of[-1,1])wing(g,s,c,k,f,t);
  g.translate(0,drop);
  // body
  const w=B*(1-Math.abs(yaw)*.08),by=()=>body(g,w);
  if(!fly)for(const s of[-1,1]){ell(g,s*17*w,-11,11*w,12);ol(g,shade(c.col,-.12));}
  by();ol(g,c.col);g.save();by();g.clip();const bx=yaw*7;g.strokeStyle=shade(c.col,-.3);g.lineWidth=1.1;const r=rng(sd+4);for(let i=0;i<16;i++){const x=(i%2?1:-1)*(16+r()*7)*w,y=-48+r()*42;g.beginPath();g.arc(x,y,1.9,.3,2.8);g.stroke();}
  ell(g,bx,-24,15*w,34);g.fillStyle=c.belly;g.fill();g.strokeStyle=INK;g.lineWidth=1;g.stroke();g.save();ell(g,bx,-24,15*w,34);g.clip();g.strokeStyle=shade(c.belly,-.24);g.lineWidth=1.3;for(let i=0;i<8;i++){g.beginPath();g.moveTo(bx-18*w,-55+i*7.4);g.quadraticCurveTo(bx,-50+i*7.4+br*.3,bx+18*w,-55+i*7.4);g.stroke();}g.restore();
  shadeIn(g,0,24*w,-70,0);g.restore();
  for(const s of[-1,1]){const fy=fly?3:0,fx=s*(fly?11:18)*w;for(const i of[-1,0,1]){g.beginPath();g.moveTo(fx+i*4.6-2.2,-1+fy);g.lineTo(fx+i*5,4.4+fy);g.lineTo(fx+i*4.6+2.2,-1+fy);ol(g,c.horn,.6);}ell(g,fx,-3.4+fy,9.4,5.4);ol(g,c.col);}
  }
  const w=B*(1-Math.abs(yaw)*.08),bx=yaw*7,by=()=>body(g,w);
  // neck and head
  const hx=yaw*5+(p.headX||0),hy=-84+(p.headY||0)+br*.7;if(p.headOnly&&!p.noNeck){tube(g,[[hx*.2-yaw*16,-210],[hx*.4-yaw*16,-150],[hx,hy-46],[hx,hy]],26,17,shade(c.col,-.14));}
  const np=[[0,-50],[0,-62],[hx*.7,hy+20],[hx,hy+4]],nk=p.headOnly?()=>[0,0]:tube(g,np,21*w,16,c.col,14);
  if(!p.headOnly){  g.save();by();g.clip();g.fillStyle=c.col;g.fillRect(-16*w,-64,32*w,18.6);g.beginPath();g.rect(-40,-64,80,19);g.clip();ell(g,bx,-24,15*w,34);g.fillStyle=c.belly;g.fill();g.restore();
  g.save();g.beginPath();const st=[];for(let i=0;i<=10;i++)st.push(nk(i/10));const wd=u=>lerp(10.5*w,5.4,Math.min(1,u*1.7));st.forEach((q,i)=>{const x=q[0]+lerp(bx,yaw*3+hx*.0,i/10);i?g.lineTo(x-wd(i/10),q[1]):g.moveTo(x-wd(0),q[1]);});[...st].reverse().forEach((q,j)=>{const i=10-j;g.lineTo(q[0]+lerp(bx,yaw*3,i/10)+wd(i/10),q[1]);});
  g.fillStyle=c.belly;g.fill();g.clip();g.strokeStyle=shade(c.belly,-.24);g.lineWidth=1.3;for(let y=-44;y>hy;y-=6.6){g.beginPath();g.moveTo(-40,y-2);g.quadraticCurveTo(bx+hx*.4,y+2.4,40,y-2);g.stroke();}g.restore();
  if(c.shoulder)c.shoulder(g,w,t,p);}
  g.save();g.translate(hx,hy);g.rotate(((p.tilt||0)+Math.sin(t*1.1+sd*2)*1.1)*Math.PI/180);g.scale(H,H);
  const talk=p.talk||0,mo=p.mouth||'flat',open=clamp(Math.max(p.jaw||0,talk*.62,mo==='shout'?.75:mo==='open'?.42:mo==='o'?.35:0)),sx=yaw*7;
  for(const s of[-1,1]){ // ear fins and horns
    const q=1-yaw*s*.25,ef=(p.ears||0)*8;g.beginPath();g.moveTo(s*13*q,-8);g.quadraticCurveTo(s*22*q,-19-ef,s*31*q,-14-ef);g.quadraticCurveTo(s*27*q,-8-ef*.5,s*28*q,-3-ef*.3);g.quadraticCurveTo(s*21*q,-2,s*15*q,2);g.closePath();ol(g,c.wing);g.lineWidth=.9;g.strokeStyle=INK;g.beginPath();g.moveTo(s*16*q,-5);g.lineTo(s*26*q,-10-ef*.8);g.stroke();
    if(c.horns!==0){const l=(c.hornL||1)*(c.bent===s?.7:1);g.beginPath();g.moveTo(s*4.5+yaw*2,-15);g.bezierCurveTo(s*7,-26*l,s*14,-29*l,s*(c.bent===s?25:20),-37*l+(c.bent===s?14:0));g.bezierCurveTo(s*18,-26*l,s*17,-20,s*13+yaw*2,-11);g.closePath();ol(g,c.horn);g.save();g.clip();g.strokeStyle=shade(c.horn,-.3);g.lineWidth=1.1;for(let i=0;i<5;i++){g.beginPath();g.moveTo(s*2,-17-i*4.4);g.quadraticCurveTo(s*11,-14-i*4.6,s*22,-20-i*4.6);g.stroke();}g.restore();}}
  // open jaw sits behind the snout
  if(open>.04){const d=open*13;ell(g,sx,9+d*.95,13.6,8.6+d*.25);ol(g,shade(c.col,-.1));ell(g,sx,8+d*.8,11.4,6.6+d*.3);g.fillStyle='#3a0a34';g.fill();g.save();ell(g,sx,8+d*.8,11.4,6.6+d*.3);g.clip();ell(g,sx,16+d*1.1,7.5,6);g.fillStyle='#ef5f78';g.fill();if(p.ember){const l=g.createRadialGradient(sx,10+d*.6,0,sx,10+d*.6,11);l.addColorStop(0,'#fff2a0');l.addColorStop(.5,'#ff9a2a');l.addColorStop(1,'rgba(255,80,20,0)');g.globalAlpha=p.ember;g.fillStyle=l;g.fillRect(-30,-10,60,50);}g.restore();}
  const skull=()=>{g.beginPath();g.moveTo(-18,-2);g.bezierCurveTo(-19,-22,-8,-24,0,-24);g.bezierCurveTo(8,-24,19,-22,18,-2);g.bezierCurveTo(18,9,10,14,0,14);g.bezierCurveTo(-10,14,-18,9,-18,-2);g.closePath();};
  skull();ol(g,c.col);g.save();skull();g.clip();shadeIn(g,0,18,-30,20);g.restore();
  for(const i of[-1,0,1]){const x=yaw*6+i*5;tri(g,[x-2.8,-21+Math.abs(i)*1.6],[x+i*1.4,-29+Math.abs(i)*2.6],[x+2.8,-21+Math.abs(i)*1.6],c.wing);}
  const sn=()=>{g.beginPath();g.moveTo(sx-15.5,8);g.bezierCurveTo(sx-16,0,sx-8,-1,sx,-1);g.bezierCurveTo(sx+8,-1,sx+16,0,sx+15.5,8);g.bezierCurveTo(sx+15,16,sx+7,18,sx,18);g.bezierCurveTo(sx-7,18,sx-15,16,sx-15.5,8);g.closePath();};
  if(open>.04)for(const s of[-1,1])for(const q of[5,10])tri(g,[sx+s*q-1.8,15],[sx+s*q,21],[sx+s*q+1.8,15],'#fff8e6');
  sn();ol(g,shade(c.col,.12));g.save();sn();g.clip();shadeIn(g,sx,16,-4,20);if(c.soot){g.fillStyle='rgba(40,20,40,.26)';for(let i=0;i<9;i++){ell(g,sx+(hash(i+sd)-.5)*26,5+hash(i+9)*12,1+hash(i+3)*2.4,1+hash(i+5)*2);g.fill();}}g.restore();
  g.fillStyle=INK;for(const s of[-1,1]){ell(g,sx+s*5.6,4.4,2,1.4,s*.5);g.fill();}
  if(p.blush){g.fillStyle='rgba(255,110,130,.45)';for(const s of[-1,1]){ell(g,sx+s*12,8,3.2,2);g.fill();}}
  if(open<=.04){g.strokeStyle=INK;g.lineWidth=1.9;g.lineCap='round';g.beginPath();const m=mo==='smile'||mo==='smirk'?1:mo==='sad'?-1:mo==='grit'?-.4:.1;if(mo==='smirk'){g.moveTo(sx-8,12.5);g.quadraticCurveTo(sx+2,15.8,sx+10.5,9.6);}else{g.moveTo(sx-10.5,12.6-m*2.6);g.quadraticCurveTo(sx,12.6+m*3.4,sx+10.5,12.6-m*2.6);}g.stroke();
    for(const s of c.fangs===1?[1]:[-1,1])tri(g,[sx+s*7.4-1.7,12.4-m*.4],[sx+s*7.4,17],[sx+s*7.4+1.7,12.4-m*.4],'#fff8e6');}
  const cs=1-Math.abs(yaw)*.16,ex=yaw*6.4,ey=-7.5,ew=p.eyes==='wide';
  for(const s of[-1,1])ringEye(g,ex+s*8*cs,ey,6.1*cs,7,p,s,{slit:1,iris:c.iris||'#ffc42e',white:'#fffbe8',lid:shade(c.col,-.14),blink:blinkAt(t,sd),lash:c.lashes});
  const bb=p.brow||[0,0,0,0];for(const s of[-1,1]){const i=s<0?0:2;g.save();g.translate(ex+s*8.4*cs,ey-(ew?9.4:7.6)-bb[i]);g.rotate(-bb[i+1]*Math.PI/180*s);g.beginPath();g.moveTo(-6.4,1.4);g.quadraticCurveTo(0,-3.4,6.4,1.4);g.strokeStyle=INK;g.lineWidth=5.2;g.lineCap='round';g.stroke();g.strokeStyle=c.browC||shade(c.col,-.2);g.lineWidth=3;g.stroke();g.restore();}
  if(p.tear){for(const s of[-1,1]){const q=(t*.7+(s>0?.5:0))%1;ell(g,ex+s*11,-1+q*14,1.9,3);ol(g,'#9be0ff',.5);}}
  c.hat&&c.hat(g,c,p,t);
  if(p.smoke){for(const s of[-1,1])for(let i=0;i<3;i++){const q=(t*.5+i/3+(s>0?.17:0))%1;const z=Math.sin(.3+q*2.8)*p.smoke;ell(g,sx+s*(9+q*30),4-q*9-q*q*12,.3+z*3.8,.3+z*3.8);g.fillStyle='#efe6f4';g.fill();}g.globalAlpha=1;}
  g.restore();
  // arms
  if(!p.noArms&&!p.headOnly)for(const s of[-1,1]){const h0=p[s<0?'hL':'hR']||[s*17,-28],h=[h0[0]*w*.95,h0[1]+br*.5],a=[s*14*w,-47],el=elbow(a,h,s);if(p[s<0?'gL':'gR']==='none')continue;
    g.lineJoin='round';g.lineCap='round';g.beginPath();g.moveTo(...a);g.lineTo(...el);g.lineTo(...h);g.strokeStyle=INK;g.lineWidth=9.2;g.stroke();g.strokeStyle=c.col;g.lineWidth=7.6;g.stroke();claw(g,h[0],h[1],s,c);}
}
export const cow=(g,x,y,k,t=0)=>{g.save();g.translate(x,y);g.scale(k,k);for(const q of[-6,-2.6,3.4,6.6]){g.beginPath();g.roundRect(q-1.2,-6,2.4,7,1);ol(g,'#fff');}g.beginPath();g.roundRect(-9,-15,18,10.5,4.6);ol(g,'#fff');g.save();g.clip();g.fillStyle='#4a3a4e';ell(g,-4,-13,4,3);g.fill();ell(g,4.6,-8,3.4,2.6);g.fill();g.restore();
  g.translate(10,-15+Math.sin(t*1.7)*.8);for(const s of[-1,1]){ell(g,s*5.6,-2,2.6,1.4,s*.4);ol(g,'#fff');g.beginPath();g.moveTo(s*2.4,-4);g.lineTo(s*4.4,-8);g.lineTo(s*4.4,-3.6);ol(g,'#fff0cf',.6);}g.beginPath();g.roundRect(-4.6,-5.4,9.2,10,4);ol(g,'#fff');ell(g,0,3.4,4.2,2.7);ol(g,'#ff9ab8');g.fillStyle=INK;for(const s of[-1,1]){ell(g,s*2,-1.8,.9,1.2);g.fill();ell(g,s*1.4,3.4,.5,.7);g.fill();}g.restore();};
export const helmet=(g,c,p)=>{const y=clamp(p.yaw||0,-1,1)*8;if(p.bare)return;g.beginPath();g.moveTo(-22.6,4);g.bezierCurveTo(-24,-30,24,-30,22.6,4);g.lineTo(21.5,17);g.quadraticCurveTo(14,23,y+11,21);g.lineTo(y+11,-2);g.quadraticCurveTo(y,-8,y-11,-2);g.lineTo(y-11,21);g.quadraticCurveTo(-14,23,-21.5,17);g.closePath();ol(g,'#b9c2d6');
  g.save();g.clip();const l=g.createLinearGradient(-22,0,22,0);l.addColorStop(0,'rgba(28,4,80,.4)');l.addColorStop(.5,'rgba(28,4,80,0)');l.addColorStop(.8,'rgba(255,255,255,.5)');l.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=l;g.fillRect(-30,-40,60,70);g.restore();
  g.beginPath();g.roundRect(y-1.6,-7,3.2,17,1.6);ol(g,'#8e98b4',.6);g.fillStyle=INK;for(const s of[-1,1])for(let i=0;i<3;i++){ell(g,s*17.5,-2+i*6,.9,.9);g.fill();}
  g.beginPath();g.moveTo(-2,-21);g.bezierCurveTo(-6,-38,12,-42,20,-32);g.bezierCurveTo(12,-34,6,-28,4,-21);g.closePath();ol(g,c.plume||'#d8412f');};
export const crown=(g,x=0,y=-20,s=1,j='#e0483a')=>{g.save();g.translate(x,y);g.scale(s,s);g.beginPath();g.moveTo(-13,2);g.lineTo(-15,-12);g.lineTo(-7.5,-5);g.lineTo(0,-15);g.lineTo(7.5,-5);g.lineTo(15,-12);g.lineTo(13,2);g.quadraticCurveTo(0,6,-13,2);g.closePath();ol(g,'#ffc83d');g.fillStyle='rgba(255,255,255,.45)';g.fillRect(-10,-3,3,5);for(const q of[-8,0,8]){ell(g,q,0,1.7,1.7);ol(g,q?'#3b8fd6':j,.5);}for(const q of[[-15,-12],[0,-15],[15,-12]]){ell(g,...q,2,2);ol(g,'#fff1c0',.5);}g.restore();};
export const spoon=(g,x,y,a,s=1)=>{g.save();g.translate(x,y);g.rotate(a);g.scale(s,s);g.beginPath();g.roundRect(-1.3,-22,2.6,26,1.3);ol(g,'#c98742');ell(g,0,-26,4.8,6.6);ol(g,'#d99a52');ell(g,0,-26,3,4.6);g.fillStyle='#a5622f';g.fill();g.restore();};
export const cast={
  you:{hair:'curls',hairCol:'#452c20',skin:'#f6dcc6',top:'hoodie',topCol:'#33333c',trim:'#d9dbe4',pants:'#6a6e78',shoes:'#2a2c34',face:'ring',seed:2},
  morga:{draw:drawDragon,scale:3.4,col:'#17988b',belly:'#f4dfa6',wing:'#c9365a',horn:'#fff0cf',iris:'#ffc42e',seed:3,fat:1.08,hornL:1.05},
  toast:{draw:drawDragon,scale:1.25,col:'#f0792b',belly:'#ffe3a0',wing:'#ffb52e',horn:'#fff0cf',iris:'#7ed957',seed:5,fat:1.32,head:1.12,hornL:.62,bent:1,soot:1,fangs:1,tailSide:1},
  duchess:{draw:drawDragon,scale:1.35,col:'#8a4fd0',belly:'#ffd3e2',wing:'#ff7fb0',horn:'#ffe9b0',iris:'#59d0ff',seed:8,fat:.84,head:.98,hornL:.9,lashes:1,tailSide:-1,hat:(g)=>crown(g,0,-23,.62)},
  grandpa:{draw:drawDragon,scale:10.6,k:.86,col:'#7c9a58',belly:'#d9cf9a',wing:'#5b7f4a',horn:'#d8cbb2',iris:'#ffb02e',browC:'#f4f0e4',seed:11,fat:1.3,head:1.1,hornL:1.15,
    shoulder:(g,w,t)=>{g.fillStyle='#8fc255';for(const[x,y,a]of[[-15,-52,8],[17,-51,9],[-20,-30,5],[21,-26,5]]){ell(g,x*w,y,a,a*.42,x>0?.5:-.5);ol(g,'#8fc255',.6);}cow(g,17*w,-55,.62,t);},
    hat:(g,c,p,t)=>{g.lineCap='round';for(const s of[-1,1])for(let i=0;i<3;i++){const q=Math.sin(t*1.3+i)*1.4;g.beginPath();g.moveTo(s*(15-i*2.2),13+i*1.2);g.quadraticCurveTo(s*(21-i*3),24+i*2,s*(15-i*3)+q,36+i*3);g.quadraticCurveTo(s*(12-i*2.4),22,s*(10-i*2),16);ol(g,'#f4f0e4',.7);}
      for(const[x,y,z]of[[-9,-22,1],[6,-24,1.25]]){g.save();g.translate(x,y);g.scale(z,z);g.beginPath();g.roundRect(-1,-6,2,8,1);ol(g,'#7b5136',.6);ell(g,0,-10,5.4,6);ol(g,'#3f9a35',.7);ell(g,1.4,-12,2,1.6);g.fillStyle='#6cc04a';g.fill();g.restore();}}},
  king:{hair:'short',hairCol:'#4a3226',skin:'#f0cfb4',top:'jacket',topCol:'#a62a3c',trim:'#ffd36b',pants:'#3a3d5e',shoes:'#3a2a34',beard:'#5b4032',face:'ring',seed:4,scale:1.12,build:1.15,over:(g,c,p)=>crown(g,(p.yaw||0)*6,-19,1.05)},
  knightA:{hair:'bald',skin:'#f3cfae',top:'jacket',topCol:'#9aa5bf',trim:'#d8412f',pants:'#6c7690',shoes:'#4a5068',seed:6,over:helmet,ears:false,build:1.1},
  knightB:{hair:'bald',skin:'#c98d64',top:'jacket',topCol:'#9aa5bf',trim:'#2f62c9',pants:'#6c7690',shoes:'#4a5068',seed:9,over:helmet,ears:false,plume:'#2f62c9'}
};

Object.assign(cast,{
  queen:{hair:'bun',hairCol:'#6b3a20',skin:'#f3cdb0',top:'dress',topCol:'#2f77c4',trim:'#ffd36b',pants:'#3a3d5e',shoes:'#3a2a54',face:'ring',lashes:1,seed:7,scale:1.04,over:(g,c,p)=>crown(g,(p.yaw||0)*6,-24,.8,'#3b8fd6')},
  baker:{hair:'cap',hat:'#fff6ea',hairCol:'#c8602c',skin:'#f3c9a6',top:'dungarees',topCol:'#e8a552',trim:'#fff6ea',pants:'#7a4a34',shoes:'#4a2c24',moustache:'#c8602c',seed:12,build:1.3},
  vA:{hair:'ponytail',hairCol:'#8a3f1e',skin:'#c98d64',top:'dress',topCol:'#2f9a68',trim:'#ffe08a',seed:13,lashes:1},
  vB:{hair:'bald',skin:'#f0c8a4',top:'cardigan',topCol:'#7a5a9c',trim:'#f4ead6',pants:'#4a4a5e',moustache:'#d9d2de',seed:14},
  vC:{hair:'long',hairCol:'#e0a83a',skin:'#fadcc4',top:'tee',topCol:'#d8502c',pants:'#3f6fa8',seed:15,freckles:1},
  vD:{hair:'beanie',hat:'#a62a3c',hairCol:'#2c1c18',skin:'#8a5a3c',top:'plaid',topCol:'#c98742',seed:16},
  knight:{hair:'bald',skin:'#f3cfae',top:'jacket',topCol:'#aeb8d0',trim:'#ffc83d',pants:'#6c7690',shoes:'#4a5068',seed:20,over:helmet,ears:false,plume:'#ffc83d',build:1.15,scale:1.06},
  ambas:{hair:'granny',hairCol:'#e8e2ea',skin:'#f6d6c0',top:'jacket',topCol:'#2f6f5c',trim:'#ffe08a',moustache:'#b8aec0',seed:22}
});
cast.gpahead={...cast.grandpa};
// the king marched here dressed as one of his own knights: first helmet on, then off
cast.kingA={...cast.king,topCol:cast.knight.topCol,trim:'#ffc83d',pants:cast.knight.pants,shoes:cast.knight.shoes};cast.kingH={...cast.kingA,over:helmet,ears:false,plume:'#ffc83d'};


export const sword=(g,x,y,a,k=1)=>{g.save();g.translate(x,y);g.rotate(a);g.scale(k,k);g.beginPath();g.moveTo(-2.4,0);g.lineTo(-2.4,-38);g.lineTo(0,-44);g.lineTo(2.4,-38);g.lineTo(2.4,0);g.closePath();ol(g,'#e8ecf6');g.beginPath();g.roundRect(-7.5,-2,15,4,2);ol(g,'#ffc83d');g.beginPath();g.roundRect(-1.6,2,3.2,8,1.4);ol(g,'#8a5530');g.restore();};
