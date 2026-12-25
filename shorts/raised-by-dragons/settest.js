import {cast} from '/project/rig2.js';import {props2D} from '/project/sprites.js';import {sets,props} from '/project/world.js';
const C=(a,b,c,d,e,f,g)=>({pos:[a,b,c],at:[d,e,f],fov:g}),y={id:'you',pos:[0,.5],act:[{t:0,face:'smile',pose:'wave'}]};
const L=[
['hill',C(0,3.2,9,0,1.6,-4,48),[],[{type:'army',args:[9,24],pos:[0,0,2]}]],
['hill',C(0,2,12,0,3.4,-8,50),[{id:'gpahead',pos:[0,-1.6],act:[{t:0,face:'closed',headOnly:1,smoke:1,size:.8}]},{id:'cowS',pos:[2.6,-6],y:5.2,noBlob:1,act:[{t:0}]}],[{type:'bump',pos:[0,0,-8]}]],
['cliff',C(2.5,1.8,7.5,.6,.9,-1,46),[{id:'morga',pos:[-2.2,-1.5],act:[{t:0,face:'smile'}]},{...y,pos:[1,0]}]],
['sky',C(0,1.6,7,0,1.6,0,46),[{id:'toast',pos:[-2.6,-.5],noBlob:1,act:[{t:0,fly:1,face:'happy',size:1.3}]},{id:'glider',pos:[0,.45],y:.1,noBlob:1,act:[{t:0,v:4}]},{...y,noBlob:1},{id:'duchess',pos:[2.6,-.5],noBlob:1,act:[{t:0,fly:1,size:1.3}]}]],
['nursery',C(0,1.5,5.4,.4,1.5,0,46),[{id:'morga',pos:[1.2,-4.2],y:-1.3,act:[{t:0,face:'sweet',size:.6}]},{id:'cradle',pos:[1.2,-1],act:[{t:0,baby:1,shine:1}]}],[],'night'],
['hall',C(0,1.5,5.4,0,1.6,0,48),[y]],['palaceB',C(0,2.2,8,0,3.4,-6,50),[{id:'toast',pos:[4.6,-6.3],y:6.4,act:[{t:0,face:'closed'}]},y]],['palaceN',C(0,2,8,0,3.4,-6,50),[],[],'night'],
['village',C(0,1.6,6,0,1.4,0,50),[y,{id:'vA',pos:[-2,-.4],act:[{t:0}]},{id:'baker',pos:[3.6,-2.2],act:[{t:0}]},{id:'vB',pos:[1.6,-.2],act:[{t:0}]},{id:'vC',pos:[-1,-1],act:[{t:0}]},{id:'vD',pos:[2.6,.4],act:[{t:0}]}]],
['sauna',C(0,1.2,3.6,0,1,0,46),[{...y,pos:[0,-.2],act:[{t:0,sweat:1,face:'worried'}]}]],['mouth',C(0,1.3,3,0,.8,0,60),[{id:'baby',pos:[0,.6],y:.25,act:[{t:0,eyes:'closed'}]}]],['sand',C(0,1,3.6,0,.6,0,44),[{id:'egg',pos:[-.8,0],act:[{t:0,white:1,talkE:1,size:.5}]},{id:'croc',pos:[.8,-.5],act:[{t:0}]}]],
['hill',C(0,1.2,4,0,.8,0,46),[{id:'bird',pos:[0,.6],act:[{t:0,cap:1}]}],[{type:'caps',pos:[0,0,0]}]],
['hill',C(0,2.4,9,0,.6,-2,50),[{id:'cowS',pos:[2,-1],act:[{t:0}]}],[{type:'lake',pos:[0,0,-3]},{type:'tent',pos:[-4.5,0,1.5]}]],
['cave',C(0,1.7,5,0,.9,0,46),[{id:'egg',pos:[-.4,0],act:[{t:0}]},{id:'egg2',pos:[.6,0],act:[{t:0}]},{id:'king',pos:[-2.4,0],act:[{t:0}]},{id:'queen',pos:[2.4,0],act:[{t:0}]}],[{type:'nest'}],'golden']];
export default()=>({dur:L.length,lines:[],cast:{...cast,...props2D},sets,props,shots:L.map(([set,cam,actors,pr,mood],i)=>({id:set,dur:1,set,cam,actors,props:pr||[],mood}))});
