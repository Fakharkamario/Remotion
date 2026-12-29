// Puppets new to this film: the baby, the two sky parents, and things worn on the head. Everything else comes from the two earlier films.
export * from './puppets1.js';
import {INK,clamp,shade,hash,mix} from './util.js';
import {outline,ik} from './rig.js';
import {drawAnimal as antes,gear as antesG,shp,ell,flat,tube,face} from './puppets1.js';
const LW=.78,TAU=6.2832;
const halo=(g,y,t)=>{g.save();g.translate(0,y+Math.sin(t*2.4)*1.2);for(const[w,c]of[[7,'rgba(255,214,90,.28)'],[4.6,INK],[3,'#ffd23f'],[1.1,'#fff6c9']]){g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.ellipse(0,0,14,4.4,0,0,7);g.stroke();}g.restore();};
const NUEVOS={
  bebe(g,c,p,t){const yaw=clamp(p.yaw||0,-1,1),col=c.col,w='#ffffff',gat=p.feet==='walk',q=gat?Math.sin(t*9)*2.4:Math.sin(t*2.2)*.6;
    for(const s of[-1,1])tube(g,[[s*6,-6],[s*12,-3+(s>0?q:-q)*.5],[s*16,-3.4-(s>0?q:-q)*.6]],6,col);for(const s of[-1,1]){g.beginPath();g.ellipse(s*17,-4-(s>0?q:-q)*.6,3.4,3.8,0,0,7);outline(g,w);}
    shp(g,ell(g,0,-11,12,11.4),col,13);flat(g,ell(g,yaw*3,-9,6.6,7),shade(col,.22));
    for(const s of[-1,1]){const h=p[s<0?'hL':'hR'],a=[s*9,-16],up=h&&h[1]<-60,o=h&&Math.abs(h[0])>27,e=up?[s*17,-36]:o?[s*22,-20]:[s*13.5,-9+(s>0?q:-q)*.5];tube(g,[a,[(a[0]+e[0])/2+s*2,(a[1]+e[1])/2],e],5,col);g.beginPath();g.arc(e[0],e[1],3.2,0,7);outline(g,w);}
    g.save();g.translate(yaw*1.6,-36);g.rotate((p.tilt||0)*Math.PI/180);shp(g,ell(g,0,0,19.6,18.4),w,20);if(p.mouth!=='shout'){g.fillStyle='rgba(255,120,120,.35)';for(const s of[-1,1]){g.beginPath();g.ellipse(s*12+yaw*6,7,3.4,2.2,0,0,7);g.fill();}}
    g.strokeStyle=INK;g.lineWidth=1.3;g.lineCap='round';g.beginPath();g.moveTo(0,-18);g.bezierCurveTo(-1,-25,6,-26,4,-21.6);g.stroke();
    face(g,c,p,t,{s:1.02,gap:8,ey:-.5,my:10,mc:.82});if(c.halo)halo(g,-27,t);g.restore();},
  deidad(g,c,p,t){const yaw=clamp(p.yaw||0,-1,1),x=yaw*4,sd=c.seed,fl=Math.sin(t*1.5+sd)*1.6,sk=c.skin;g.save();g.translate(0,fl-2);
    // hair or mane of light behind the head
    const pelo=()=>{g.beginPath();g.moveTo(-19,-86);if(c.barba){g.bezierCurveTo(-24,-112,24,-112,19,-86);g.lineTo(23,-70);g.lineTo(-23,-70);}else{g.bezierCurveTo(-26,-112,26,-112,22,-84);for(let i=0;i<=5;i++)g.quadraticCurveTo(31+Math.sin(t*2+i)*2.6+(i%2)*4,-82+i*9,27+Math.sin(t*2+i+1)*2.4,-78+i*9);g.lineTo(-27,-33);for(let i=5;i>=0;i--)g.quadraticCurveTo(-31-Math.sin(t*2+i)*2.6-(i%2)*4,-78+i*9,-25-Math.sin(t*2+i+1)*2.4,-82+i*9);}g.closePath();};shp(g,pelo,c.pelo,30);
    const orb=front=>{for(let i=0;i<4;i++){const a=t*.9+i*TAU/4+sd,z=Math.sin(a);if((z>0)!==front)continue;g.beginPath();g.arc(Math.cos(a)*30,-101+z*5-i%2*2,[3.6,2.6,4.2,2.4][i],0,7);outline(g,['#ff8a4a','#8fe0c0','#ffd23f','#ff7ab8'][i],.7);if(i===2){g.strokeStyle=INK;g.lineWidth=2;g.beginPath();g.ellipse(Math.cos(a)*30,-101+z*5,7,1.8,-.3,0,7);g.stroke();g.strokeStyle='#fff1c9';g.lineWidth=1;g.stroke();}}};orb(false);
    const bz=s=>{const h=p[s<0?'hL':'hR']||[s*18,-30],a=[s*14,-52],el=ik(a[0],a[1],h[0],h[1],17,17,s<0?1:-1);tube(g,[a,[el[0],el[1]],[h[0],h[1]]],6.4,sk);const m=[a[0]+(el[0]-a[0])*.95,a[1]+(el[1]-a[1])*.95];tube(g,[[a[0]-s*2,a[1]],[(a[0]+m[0])/2,(a[1]+m[1])/2],m],10,c.col);g.beginPath();g.arc(h[0],h[1],4.6,0,7);outline(g,sk);const G=p[s<0?'gL':'gR'];if(G==='point'||G==='pointUp')tube(g,[h,[h[0]+(G==='point'?s*8:1),h[1]-(G==='point'?1:9)]],2.8,sk);};
    const alto=h=>h&&(h[1]<-48||Math.abs(h[0])<10);for(const s of[-1,1])if(!alto(p[s<0?'hL':'hR']))bz(s);
    const ropa=()=>{g.beginPath();g.moveTo(-8,-61);g.bezierCurveTo(-18,-59,-19,-46,-17,-38);g.bezierCurveTo(-19,-24,-26,-12,-30,-3+Math.sin(t*2)*1.4);for(let i=0;i<6;i++)g.quadraticCurveTo(-25+i*10,3+Math.sin(t*2.4+i)*2.6,-20+i*10,-3+Math.sin(t*2+i+1)*1.4);g.bezierCurveTo(26,-12,19,-24,17,-38);g.bezierCurveTo(19,-46,18,-59,8,-61);g.closePath();};
    shp(g,ropa,c.col,30);g.save();ropa();g.clip();const l=g.createLinearGradient(0,-60,0,2);l.addColorStop(0,'rgba(255,255,255,0)');l.addColorStop(.55,'rgba(255,255,255,0)');l.addColorStop(1,c.col2);g.fillStyle=l;g.fillRect(-40,-64,80,72);for(let i=0;i<34;i++){const r=.4+hash(i+sd)*1;g.globalAlpha=.4+.6*Math.abs(Math.sin(t*2+i));g.fillStyle='#fff';g.beginPath();g.arc((hash(i*3+sd)-.5)*58,-60+hash(i*5+sd)*60,r,0,7);g.fill();}g.globalAlpha=1;g.restore();
    g.beginPath();g.moveTo(-9,-61);g.quadraticCurveTo(0,-50,9,-61);g.lineTo(12,-57);g.quadraticCurveTo(0,-43,-12,-57);g.closePath();outline(g,'#ffd23f');
    tube(g,[[0,-58],[0,-64]],8,sk);g.save();g.translate(x*.3,-80);g.rotate((p.tilt||0)*Math.PI/180);
    if(c.barba){g.beginPath();g.moveTo(-19,-2);g.bezierCurveTo(-24,20,-10,30+Math.sin(t*2)*1.4,x*.5,38+Math.sin(t*2)*1.6);g.bezierCurveTo(12,30,24,20,19,-2);g.closePath();outline(g,c.pelo);}
    shp(g,()=>{g.beginPath();g.ellipse(0,-1,18.4,c.barba?16.6:18.6,0,0,7);},sk,20);g.save();g.beginPath();g.ellipse(0,-1,18.4,18,0,0,7);g.clip();for(let i=0;i<13;i++){g.globalAlpha=.45+.5*Math.abs(Math.sin(t*2.4+i*2));g.fillStyle='#fff';g.beginPath();g.arc((hash(i+40+sd)-.5)*36,(hash(i+80+sd)-.5)*34,.5+hash(i)*.55,0,7);g.fill();}g.globalAlpha=1;g.restore();
    if(!c.barba){g.beginPath();g.moveTo(-18,-6);g.bezierCurveTo(-19,-25,19,-25,18,-6);g.quadraticCurveTo(8,-9,3+x*.4,-15);g.quadraticCurveTo(-5,-7,-18,-6);outline(g,c.pelo);}
    face(g,c,p,t,{s:.96,ey:0,my:c.barba?9.6:10.4,gap:8,pale:'#fff6dc'});g.restore();orb(true);for(const s of[-1,1])if(alto(p[s<0?'hL':'hR']))bz(s);g.restore();}
};
export function drawAnimal(g,c,p,t){const k=NUEVOS[c.animal];if(!k)return antes(g,c,p,t);g.save();const sq=1+(p.squash||0);g.scale(1/Math.sqrt(sq),sq);k(g,c,p,t);g.restore();}
export function gear(g,k,yaw,back,t){const x=yaw*13;
  if(k==='halo')halo(g,-28,t);
  else if(k==='bigoteG'&&!back){g.beginPath();g.moveTo(x,6);g.quadraticCurveTo(x+7,2.6,x+12,8);g.quadraticCurveTo(x+5,9.4,x,8);g.quadraticCurveTo(x-5,9.4,x-12,8);g.quadraticCurveTo(x-7,2.6,x,6);outline(g,'#a49aa0',.6);}
  else if(k==='kumari'){g.beginPath();g.moveTo(-19,-13);g.quadraticCurveTo(0,-20,19,-13);g.lineTo(22,-24);g.quadraticCurveTo(12,-25,9,-31);g.quadraticCurveTo(4,-32,0,-40);g.quadraticCurveTo(-4,-32,-9,-31);g.quadraticCurveTo(-12,-25,-22,-24);g.closePath();outline(g,'#ffc83d');for(const q of[-11,0,11]){g.beginPath();g.arc(q,-21-(q?0:3),2.4,0,7);outline(g,q?'#2fa89a':'#d3202c',.6);}g.beginPath();g.ellipse(x*.8,-9.5,3.4,2.4,0,0,7);outline(g,'#d3202c',.6);g.beginPath();g.arc(x*.8,-9.5,.9,0,7);g.fillStyle='#ffd23f';g.fill();for(const s of[-1,1]){g.beginPath();g.arc(s*21,9,3,0,7);outline(g,'#ffc83d',.6);}}
  else antesG(g,k,yaw,back,t);}
