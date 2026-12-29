// The thumbnail: render.py . stills 1.5 --story miniatura.js
import {cast} from '/project/reparto.js';import {inserts} from '/studio/cuadros.js';import {INK} from '/studio/util.js';import {drawChar} from '/studio/rig.js';
export default function(){
  const mini=(g,W,H,t,sh,st)=>{const k=H/1080;
    const l=g.createRadialGradient(W*.42,H*.55,0,W*.42,H*.55,W*.75);l.addColorStop(0,'#ffe066');l.addColorStop(.55,'#ff9d2e');l.addColorStop(1,'#e8431f');g.fillStyle=l;g.fillRect(0,0,W,H);
    g.save();g.translate(W*.42,H*.6);g.fillStyle='rgba(255,255,255,.17)';for(let i=0;i<18;i++){g.beginPath();g.moveTo(0,0);const q=i/18*6.2832+.1;g.arc(0,0,W*1.3,q,q+.17);g.fill();}g.restore();
    const who=(id,x,y,s,act,halo=0,rot=0)=>{const c={...cast[id],scale:1},p=st.pose({id,act:[{t:0,...act}]},t,-1),z=s*H/100;
      if(halo){const o=document.createElement('canvas');o.width=W;o.height=H;const q=o.getContext('2d');q.translate(x*W,y*H);q.rotate(rot);q.scale(z,z);drawChar(q,c,p,t);const m=document.createElement('canvas');m.width=W;m.height=H;const n=m.getContext('2d');n.drawImage(o,0,0);n.globalCompositeOperation='source-in';n.fillStyle='#fff';n.fillRect(0,0,W,H);for(let i=0;i<40;i++){const a=i/40*6.2832;g.drawImage(m,Math.cos(a)*halo*k,Math.sin(a)*halo*k);}g.drawImage(o,0,0);}
      else{g.save();g.translate(x*W,y*H);g.rotate(rot);g.scale(z,z);drawChar(g,c,p,t);g.restore();}};
    // stars and planets on the gods' side
    g.save();g.beginPath();g.moveTo(W*.56,0);g.lineTo(W,0);g.lineTo(W,H);g.lineTo(W*.48,H);g.closePath();const n=g.createRadialGradient(W*.8,H*.5,0,W*.8,H*.5,W*.5);n.addColorStop(0,'#7a4be0');n.addColorStop(1,'#1a0f4a');g.fillStyle=n;g.fill();g.clip();for(let i=0;i<90;i++){g.fillStyle='rgba(255,255,255,'+(.4+(i%5)*.12)+')';g.beginPath();g.arc(W*(.48+((i*.6180339)%1)*.52),H*((i*.754877)%1),(2+i%4*1.6)*k,0,7);g.fill();}g.restore();
    g.beginPath();g.moveTo(W*.56,-20);g.lineTo(W*.48,H+20);g.lineWidth=18*k;g.strokeStyle='#fff';g.stroke();
    who('diosa',.79,1.50,1.10,{pose:'idle',face:'serio',yaw:-.2},13,.03);
    who('mama2',.135,1.31,.92,{pose:'idle',face:'angry',yaw:.3},13,-.05);
    who('tuD',.475,1.63,1.27,{pose:'idle',face:'panico',yaw:0},13,0);
    // speech bubble
    g.save();g.translate(W*.225,H*.12);g.rotate(-.03);g.scale(k*.84,k*.84);g.lineJoin='round';
    const b=()=>{g.beginPath();g.roundRect(-475,-105,950,210,70);};
    g.beginPath();g.moveTo(-250,90);g.lineTo(-215,205);g.lineTo(-110,90);g.closePath();g.strokeStyle=INK;g.lineWidth=26;g.stroke();b();g.stroke();g.fillStyle='#fff';b();g.fill();g.beginPath();g.moveTo(-250,90);g.lineTo(-215,205);g.lineTo(-110,90);g.closePath();g.fill();
    g.fillStyle='#e02a1f';g.font='800 116px Poppins';g.textAlign='center';g.textBaseline='middle';g.fillText(sh.texto,0,10);g.restore();};
  return{title:'miniatura',dur:3,lines:[],cast,sets:{},props:{},inserts:{...inserts,mini},overlays:{},shots:[{id:'mini',start:0,dur:3,insert:'mini',texto:'¿YA COMISTE?'}]};
}
