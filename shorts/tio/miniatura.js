// The thumbnail: render.py . stills 1.5 --story miniatura.js
import * as mm from '/project/manos.js';import {cast} from '/project/reparto.js';import {inserts} from '/studio/cuadros.js';import {INK} from '/studio/util.js';import {drawChar} from '/studio/rig.js';
export default function(){
  const mini=(g,W,H,t,sh,st)=>{const k=H/1080;
    const l=g.createRadialGradient(W*.42,H*.55,0,W*.42,H*.55,W*.75);l.addColorStop(0,'#ffe066');l.addColorStop(.55,'#ff9d2e');l.addColorStop(1,'#e8431f');g.fillStyle=l;g.fillRect(0,0,W,H);
    g.save();g.translate(W*.42,H*.6);g.fillStyle='rgba(255,255,255,.17)';for(let i=0;i<18;i++){g.beginPath();g.moveTo(0,0);const q=i/18*6.2832+.1;g.arc(0,0,W*1.3,q,q+.17);g.fill();}g.restore();
    const who=(id,x,y,s,act,halo=0,rot=0)=>{const c={...cast[id],scale:1},p=st.pose({id,act:[{t:0,...act}]},t,-1),z=s*H/100;
      if(halo){const o=document.createElement('canvas');o.width=W;o.height=H;const q=o.getContext('2d');q.translate(x*W,y*H);q.rotate(rot);q.scale(z,z);drawChar(q,c,p,t);const m=document.createElement('canvas');m.width=W;m.height=H;const n=m.getContext('2d');n.drawImage(o,0,0);n.globalCompositeOperation='source-in';n.fillStyle='#fff';n.fillRect(0,0,W,H);for(let i=0;i<40;i++){const a=i/40*6.2832;g.drawImage(m,Math.cos(a)*halo*k,Math.sin(a)*halo*k);}g.drawImage(o,0,0);}
      else{g.save();g.translate(x*W,y*H);g.rotate(rot);g.scale(z,z);drawChar(g,c,p,t);g.restore();}};
    // the garage side: dark wall, photos and red threads
    g.save();g.beginPath();g.moveTo(W*.56,0);g.lineTo(W,0);g.lineTo(W,H);g.lineTo(W*.46,H);g.closePath();const n=g.createRadialGradient(W*.78,H*.4,0,W*.78,H*.4,W*.5);n.addColorStop(0,'#c98742');n.addColorStop(1,'#4a2418');g.fillStyle=n;g.fill();g.clip();
    const pin=[];['#8fd0f5','#ffd98a','#b6dc9a','#ffb0a0','#c9b0ff'].concat(['#ffd98a','#8fd0f5','#ffb0a0','#b6dc9a','#c9b0ff']).forEach((c,i)=>{const x=W*(.60+(i%5)*.092),y=H*(.13+Math.floor(i/5)*.36);pin.push([x,y-62*k]);g.save();g.translate(x,y);g.rotate((i%3-1)*.09);g.fillStyle='#fffaf0';g.strokeStyle=INK;g.lineWidth=5*k;g.beginPath();g.rect(-78*k,-88*k,156*k,184*k);g.fill();g.stroke();g.fillStyle=c;g.fillRect(-62*k,-72*k,124*k,124*k);g.fillStyle='#fff';g.beginPath();g.arc(0,-14*k,33*k,0,7);g.fill();g.stroke();g.fillStyle='#c9501f';g.beginPath();g.roundRect(-34*k,20*k,68*k,32*k,8*k);g.fill();g.fillStyle=INK;for(const s of[-1,1]){g.beginPath();g.arc(s*12*k,-14*k,5*k,0,7);g.fill();}g.restore();});
    g.strokeStyle='#e0202a';g.lineWidth=7*k;for(const[a,b]of[[0,6],[1,8],[2,5],[3,7],[4,9],[0,3],[6,9]]){g.beginPath();g.moveTo(...pin[a]);g.lineTo(...pin[b]);g.stroke();}pin.forEach(([x,y])=>{g.fillStyle='#e0202a';g.beginPath();g.arc(x,y,11*k,0,7);g.fill();});g.restore();
    g.beginPath();g.moveTo(W*.56,-20);g.lineTo(W*.46,H+20);g.lineWidth=18*k;g.strokeStyle='#fff';g.stroke();
    who('tio',.775,1.60,1.24,{pose:'idle',face:'trama',yaw:-.3,hL:[-34,-56],gL:'fist',prop:mm.libreta('hL')},13,.02);
    who('tu',.315,1.58,1.2,{pose:'idle',face:'panico',yaw:.2,hL:[-31,-92],gL:'fist',prop:mm.chancla(-.4,'hL')},13,-.03);
    // speech bubble
    g.save();g.translate(W*.285,H*.13);g.rotate(-.03);g.scale(k*.84,k*.84);g.lineJoin='round';
    const b=()=>{g.beginPath();g.roundRect(-475,-105,950,210,70);};
    g.beginPath();g.moveTo(-250,90);g.lineTo(-215,205);g.lineTo(-110,90);g.closePath();g.strokeStyle=INK;g.lineWidth=26;g.stroke();b();g.stroke();g.fillStyle='#fff';b();g.fill();g.beginPath();g.moveTo(-250,90);g.lineTo(-215,205);g.lineTo(-110,90);g.closePath();g.fill();
    g.fillStyle='#e02a1f';g.font='800 150px Poppins';g.textAlign='center';g.textBaseline='middle';g.fillText(sh.texto,0,10);g.restore();};
  return{title:'miniatura',dur:3,lines:[],cast,sets:{},props:{},inserts:{...inserts,mini},overlays:{},shots:[{id:'mini',start:0,dur:3,insert:'mini',texto:'¿15 AÑOS?'}]};
}
