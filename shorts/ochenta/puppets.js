// Puppets new to this film: the museum robot, viruses, and things worn on the head. Everything else comes from the animals film.
export * from './puppets0.js';
import {INK,clamp,shade,hash} from './util.js';
import {outline,ik} from './rig.js';
import {drawAnimal as antes,gear as antesG,shp,ell,flat,tube,face} from './puppets0.js';
const LW=.78;
const NUEVOS={
  robot(g,c,p,t){const yaw=clamp(p.yaw||0,-1,1),col=c.col,cr='#fff3dc',bob=Math.sin(t*2.6)*.8,x=yaw*5,roll=p.feet==='walk'?t*7:t*.4;
    for(const s of[-1,1]){g.beginPath();g.roundRect(s*7-2.4,-19,4.8,14,2);outline(g,'#8d95ad');}
    g.beginPath();g.arc(0,-8.6,8.6,0,7);outline(g,'#3a3558');g.beginPath();g.arc(0,-8.6,4.6,0,7);outline(g,'#ffc83d',LW*.8);g.strokeStyle=INK;g.lineWidth=1;for(let i=0;i<3;i++){const a=roll+i*2.094;g.beginPath();g.moveTo(0,-8.6);g.lineTo(Math.cos(a)*4.4,-8.6+Math.sin(a)*4.4);g.stroke();}
    g.save();g.translate(0,bob);const brazo=s=>{const h=p[s<0?'hL':'hR']||[s*18,-28],a=[s*14,-44],el=ik(a[0],a[1],h[0],h[1],13,13,s<0?1:-1);tube(g,[a,[el[0],el[1]],[h[0],h[1]]],4.6,'#c3c9da');g.beginPath();g.arc(h[0],h[1],4.6,0,7);outline(g,cr);const G=p[s<0?'gL':'gR'];if(G==='point'||G==='pointUp')tube(g,[h,[h[0]+(G==='point'?s*7:1),h[1]-(G==='point'?1:8)]],2.6,cr);else for(const k of[-1,1])tube(g,[h,[h[0]+k*2.6,h[1]+(h[1]<-40?-6:6)]],2.4,cr);};
    const alto=h=>h&&h[1]<-40;for(const s of[-1,1])if(!alto(p[s<0?'hL':'hR']))brazo(s);
    const b=()=>{g.beginPath();g.moveTo(-10,-48);g.bezierCurveTo(-17,-44,-19,-28,-16,-20);g.quadraticCurveTo(0,-14,16,-20);g.bezierCurveTo(19,-28,17,-44,10,-48);g.closePath();};shp(g,b,col,18);
    g.beginPath();g.roundRect(x-8.5,-39,17,14,4);outline(g,cr,LW*.8);g.fillStyle='#e0533a';g.font='800 8.4px Poppins';g.textAlign='center';g.textBaseline='middle';g.fillText('80+',x,-31.6);
    tube(g,[[0,-48],[0,-53]],7,'#8d95ad');g.beginPath();g.moveTo(-11,-50);g.quadraticCurveTo(0,-43,11,-50);g.lineTo(9,-45);g.quadraticCurveTo(0,-38,-9,-45);g.closePath();outline(g,'#e0533a');
    g.translate(0,-72);g.rotate((p.tilt||0)*Math.PI/180);
    g.strokeStyle=INK;g.lineWidth=2.4;g.beginPath();g.moveTo(0,-19);g.quadraticCurveTo(Math.sin(t*5)*2,-26,Math.sin(t*5)*3.4,-29);g.stroke();g.beginPath();g.arc(Math.sin(t*5)*3.4,-30.5,3.6,0,7);outline(g,'#e0533a');
    for(const s of[-1,1]){g.beginPath();g.ellipse(s*23-yaw*3,0,3.4,7,0,0,7);outline(g,'#ffc83d');}
    shp(g,()=>{g.beginPath();g.roundRect(-23,-19,46,37,15);},cr,24);g.beginPath();g.roundRect(-18.4+x*.8,-14.6,36.8,28.4,11);outline(g,'#a9efe0',LW*.9);g.fillStyle='rgba(255,255,255,.4)';g.beginPath();g.ellipse(-11+x*.8,-10,5,1.7,-.3,0,7);g.fill();
    face(g,c,p,t,{s:.84,ey:-1.5,my:10.5});g.translate(0,72);g.rotate(0);for(const s of[-1,1])if(alto(p[s<0?'hL':'hR']))brazo(s);g.restore();},
  virus(g,c,p,t){const col=c.col;g.save();g.translate(0,-40+Math.sin(t*3+(c.seed||1))*2);for(let i=0;i<11;i++){const a=i/11*6.283+Math.sin(t*1.4)*.12;tube(g,[[Math.cos(a)*18,Math.sin(a)*18],[Math.cos(a)*28,Math.sin(a)*28]],3,shade(col,-.12));g.beginPath();g.arc(Math.cos(a)*29,Math.sin(a)*29,3.6,0,7);outline(g,shade(col,.12));}
    shp(g,ell(g,0,0,22,22),col,22);for(let i=0;i<5;i++)flat(g,ell(g,(hash(i+c.seed)-.5)*30,(hash(i+9)-.5)*28,2.6,2),shade(col,-.16));face(g,c,p,t,{my:11});
    if(c.gafas){g.fillStyle=INK;for(const s of[-1,1]){g.beginPath();g.roundRect(s*8.6-7+(p.yaw||0)*7,-6,14,10,4);g.fill();}g.fillRect(-4+(p.yaw||0)*7,-4,8,2.4);g.strokeStyle='rgba(255,255,255,.7)';g.lineWidth=1.3;for(const s of[-1,1]){g.beginPath();g.moveTo(s*8.6-4+(p.yaw||0)*7,2);g.lineTo(s*8.6+(p.yaw||0)*7,-4);g.stroke();}}
    g.restore();}
};
export function drawAnimal(g,c,p,t){const k=NUEVOS[c.animal];if(!k)return antes(g,c,p,t);g.save();const sq=1+(p.squash||0);g.scale(1/Math.sqrt(sq),sq);k(g,c,p,t);g.restore();}
export function gear(g,k,yaw,back,t){const x=yaw*13;
  if(k==='mono'){g.save();g.translate(-x*.3,-20);g.rotate(-.08);for(const s of[-1,1]){g.beginPath();g.moveTo(0,0);g.bezierCurveTo(s*6,-10,s*17,-10,s*15,0);g.bezierCurveTo(s*17,8,s*6,7,0,0);g.closePath();outline(g,'#e0312c');g.strokeStyle='rgba(90,0,30,.45)';g.lineWidth=1;g.beginPath();g.moveTo(s*4,-.6);g.lineTo(s*10,-2);g.stroke();}g.beginPath();g.ellipse(0,0,3.6,4.2,0,0,7);outline(g,'#c0211f');g.restore();}
  else if(k==='visera'&&!back){g.beginPath();g.roundRect(x*.75-18,-9,36,13,6);g.fillStyle='rgba(120,240,255,.4)';g.fill();g.strokeStyle=INK;g.lineWidth=1.2;g.stroke();g.strokeStyle='rgba(255,255,255,.85)';g.lineWidth=1.4;g.beginPath();g.moveTo(x*.75-13,-5.6);g.lineTo(x*.75-3,-5.6);g.stroke();}
  else if(k==='cinta'){g.beginPath();g.moveTo(-20.6,-11);g.quadraticCurveTo(0,-7,20.6,-11);g.lineTo(19,-15.6);g.quadraticCurveTo(0,-12,-19,-15.6);g.closePath();outline(g,'#2fd0c0');}
  else if(k==='bigote'&&!back){g.beginPath();g.moveTo(x,6);g.quadraticCurveTo(x+7,2.6,x+12,8);g.quadraticCurveTo(x+5,9.4,x,8);g.quadraticCurveTo(x-5,9.4,x-12,8);g.quadraticCurveTo(x-7,2.6,x,6);outline(g,'#4a2f22',.6);}
  else if(k==='casco'){g.beginPath();g.arc(0,0,27,0,7);g.fillStyle='rgba(190,235,255,.22)';g.fill();g.strokeStyle=INK;g.lineWidth=5;g.stroke();g.strokeStyle='#fff';g.lineWidth=3;g.stroke();g.strokeStyle='rgba(255,255,255,.8)';g.lineWidth=2;g.beginPath();g.arc(0,0,21,3.6,4.4);g.stroke();}
  else antesG(g,k,yaw,back,t);}
