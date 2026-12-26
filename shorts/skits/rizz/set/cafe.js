// Original cafe set as a module: buildCafe() -> THREE.Scene with a five-seat booth.
import * as T from 'three';
export async function buildCafe(base='/public/rizz3d/'){
// photo textures (small, like an early-2000s game disc)
const ph=async(n,rx=1,ry=1)=>{const t=await new T.TextureLoader().loadAsync(`${base}ps2/set/${n}.jpg`);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.MirroredRepeatWrapping;t.repeat.set(rx,ry);t.anisotropy=4;return t};
let sd=7;const rnd=()=>(sd=(sd*16807)%2147483647)/2147483647;
const tex=(w,h,f,rx=1,ry=1)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(rx,ry);t.anisotropy=8;return t};
const noise=(g,w,h,n,a)=>{for(let i=0;i<n;i++){g.fillStyle=rnd()>.5?`rgba(255,235,200,${a})`:`rgba(20,8,0,${a})`;g.fillRect(rnd()*w,rnd()*h,4+rnd()*26,2+rnd()*5)}};
const brick=await ph('brick',2.2,1.4),leather=await ph('leather',2.2,1),street=await ph('street'),woodT=await ph('wood'),floorT=await ph('floor',5,5),plaster=await ph('plaster',2,1),bar=await ph('bar'),pics=[await ph('pic1'),await ph('pic2'),await ph('pic3')];const wood=(c,rx,ry)=>{const t=woodT.clone();t.repeat.set(rx,ry);t.needsUpdate=true;return t};
const menu=tex(512,640,(g,w,h)=>{g.fillStyle='#22282a';g.fillRect(0,0,w,h);noise(g,w,h,200,.03);g.fillStyle='#f0e6cf';g.font='bold 62px Georgia';g.textAlign='center';g.fillText('MENU',w/2,90);g.font='34px Georgia';['Espresso','Latte','Mocha','Flat white','Iced tea','Croissant'].forEach((s,i)=>{g.textAlign='left';g.fillText(s,50,175+i*72);g.textAlign='right';g.fillText((2.5+i*.5).toFixed(2),w-50,175+i*72)})});
const S=new T.Scene();S.background=new T.Color('#b09a86');
const M=(o)=>new T.MeshLambertMaterial(o),box=(w,h,d,m,x,y,z,ry=0)=>{const b=new T.Mesh(new T.BoxGeometry(w,h,d),m);b.position.set(x,y,z);b.rotation.y=ry;b.castShadow=b.receiveShadow=true;S.add(b);return b};
const floor=box(14,.1,14,M({map:floorT}),2,-.05,0),dark=M({map:wood(0,1,.4),color:'#8d7768'}),mid=M({map:wood('#96613a',2,1,5)}),cream=M({map:plaster}),brass=new T.MeshPhongMaterial({color:'#8e9398',shininess:80});
const street1=new T.MeshBasicMaterial({map:street,color:'#ffffff'});
// back wall at z=-2.4: window (left) + brick (right). Left wall at x=-2.2: window
const pl=(w,h,x,y,z,ry)=>{const p=new T.Mesh(new T.PlaneGeometry(w,h),street1);p.position.set(x,y,z);p.rotation.y=ry;S.add(p)};
pl(15,10,-3,2.2,-9,0);pl(15,10,12,2.2,-9,0);pl(15,10,-9,2.2,0,Math.PI/2);pl(15,10,-9,2.2,15,Math.PI/2);
box(3.6,.75,.16,mid,-.4,.375,-2.4);box(3.6,.7,.16,cream,-.4,3.35,-2.4);
[-2.2,-1.02,.16,1.4].forEach(x=>box(.09,2.35,.13,dark,x,1.85,-2.4));box(3.6,.06,.1,dark,-.4,2.45,-2.4);box(3.7,.06,.3,dark,-.4,.78,-2.33);
box(7,3.7,.16,M({map:brick}),4.95,1.85,-2.4);
box(.16,.75,9,mid,-2.2,.375,2);box(.16,.7,9,cream,-2.2,3.35,2);for(let z=-2.2;z<6;z+=1.3)box(.13,2.35,.09,dark,-2.2,1.85,z);box(.1,.06,9,dark,-2.2,2.45,2);
box(14,.1,14,cream,2,3.72,0);box(.16,3.7,9,M({map:brick}),6.8,1.85,2);
const mb=new T.Mesh(new T.PlaneGeometry(1,1.25),M({map:menu}));mb.position.set(2.35,2.05,-2.3);S.add(mb);box(1.12,1.37,.05,dark,2.35,2.05,-2.34);
// counter + shelves on the right side
box(.7,1.05,4,dark,5.6,.525,1);box(.85,.06,4.1,cream,5.6,1.08,1);for(let s=0;s<3;s++){box(.3,.05,3.6,mid,6.55,1.5+s*.5,1);for(let k=0;k<14;k++){const c=new T.Mesh(new T.CylinderGeometry(.05,.045,.13,10),M({color:['#d9c7a8','#b5533f','#3f7a6e','#d8a24a'][k%4]}));c.position.set(6.55,1.6+s*.5,-.6+k*.25);S.add(c)}}
// booth: bench A faces +z, bench B faces -z, table between
const lea=M({map:leather});for(const[z,s]of[[-.3,-1],[1.2,1]]){box(2.7,.45,.5,lea,0,.235,z);box(2.7,.62,.14,lea,0,.75,z+s*.3);box(2.78,.06,.19,dark,0,1.09,z+s*.3)}
box(2.5,.05,.8,mid,0,.735,.45);box(2.52,.02,.82,dark,0,.705,.45);box(.12,.7,.12,dark,0,.35,.45);
// room behind bench B: second booth, wall, door, plants
for(const x of[-.2]){box(2.6,.45,.5,lea,x,.235,3.9);box(2.6,.62,.14,lea,x,.75,4.2);box(2.7,.06,.19,dark,x,1.09,4.2);box(2.2,.05,.7,mid,x,.735,3.2)}
box(9,3.7,.16,M({map:brick}),2.4,1.85,5.6);[-1.25,.15,1.55].forEach((x,i)=>{box(1.12,.88,.05,dark,x,1.98,5.5);box(1.0,.76,.06,M({map:pics[i]}),x,1.98,5.49)});
box(1.1,2.3,.1,mid,3.2,1.15,5.5);box(.75,1.2,.12,M({color:'#9db8bd'}),3.2,1.55,5.49);
const plant=(x,z,q)=>{const p=new T.Mesh(new T.CylinderGeometry(.17,.13,.34,16),M({color:'#b56a48'}));p.position.set(x,.17,z);p.castShadow=true;S.add(p);for(let i=0;i<34;i++){const l=new T.Mesh(new T.ConeGeometry(.05,.55*q,4),M({color:['#3f6b3a','#558246','#2f5631'][i%3],flatShading:true}));const a=rnd()*6.28,t=.25+rnd()*.7;l.position.set(x+Math.cos(a)*t*.24,.5+rnd()*.35*q,z+Math.sin(a)*t*.24);l.rotation.set(Math.sin(a)*t,0,-Math.cos(a)*t);l.castShadow=true;S.add(l)}};plant(-1.75,-1.7,1.3);plant(2.1,4.9,1.5);plant(-1.75,4.9,1.5);
const lamp=(x,y,z)=>{const c=new T.Mesh(new T.ConeGeometry(.2,.2,24,1,true),new T.MeshPhongMaterial({color:'#b2452f',side:2,emissive:'#3a0f06'}));c.position.set(x,y,z);S.add(c);const b=new T.Mesh(new T.SphereGeometry(.06,16,12),new T.MeshBasicMaterial({color:'#fff0c4'}));b.position.set(x,y-.09,z);S.add(b);box(.012,3.7-y,.012,dark,x,(3.7+y)/2,z);const l=new T.PointLight('#ffe0b8',.7,4,1.8);l.position.set(x,y-.2,z);S.add(l)};
lamp(-.9,2.2,-1.7);lamp(1.75,2.2,-1.6);lamp(4,2.3,.4);lamp(0,2.35,.45);lamp(-.2,2.2,3.2);
const cup=(x,z,c)=>{const m=new T.MeshPhongMaterial({color:c,shininess:50});const a=new T.Mesh(new T.CylinderGeometry(.045,.034,.085,20),m);a.position.set(x,.815,z);a.castShadow=true;S.add(a);const k=new T.Mesh(new T.CylinderGeometry(.04,.04,.004,20),M({color:'#4a2512'}));k.position.set(x,.858,z);S.add(k);const p=new T.Mesh(new T.CylinderGeometry(.08,.06,.012,24),m);p.position.set(x,.772,z);S.add(p);const h=new T.Mesh(new T.TorusGeometry(.024,.007,8,16),m);h.position.set(x+.052,.817,z);S.add(h)};
cup(-.42,.3,'#f2ead9');cup(.32,.28,'#f2ead9');cup(-.3,.68,'#b5533f');cup(.95,.3,'#3f7a6e');box(.09,.11,.07,brass,.05,.815,.47);
S.add(new T.HemisphereLight('#ffffff','#9a938c',2.35));const sun=new T.DirectionalLight('#fff4e4',1.7);sun.position.set(-6,4.2,1.5);sun.target.position.set(0,.8,0);S.add(sun,sun.target);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-6,right:6,top:6,bottom:-6});sun.shadow.bias=-.001;sun.shadow.normalBias=.03;
return{S,sun,street}}
