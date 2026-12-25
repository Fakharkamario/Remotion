// node plates.mjs outDir shots.json  -> one PNG per shot {name:{w,h,pos,look,fov,near,far,alpha}}
import {createServer} from 'http';import {readFileSync,writeFileSync} from 'fs';import {createRequire} from 'module';import {fileURLToPath} from 'url';import path from 'path';
const {chromium}=createRequire('/')('playwright');const here=path.dirname(fileURLToPath(import.meta.url)),root=path.resolve(here,'../../../..');
const s=createServer((q,r)=>{const p=path.join(root,decodeURIComponent(q.url.split('?')[0]));try{const b=readFileSync(p);r.setHeader('content-type',p.endsWith('.js')?'text/javascript':'text/html');r.end(b)}catch{r.statusCode=404;r.end()}}).listen(0,'127.0.0.1');
await new Promise(r=>s.once('listening',r));const b=await chromium.launch();const p=await b.newPage();p.on('pageerror',e=>console.log('ERR',e.message));
await p.goto(`http://127.0.0.1:${s.address().port}/shorts/skits/rizz/set/cafe.html`);await p.waitForFunction('window.ready',null,{timeout:30000});
for(const[n,o]of Object.entries(JSON.parse(readFileSync(process.argv[3])))){writeFileSync(path.join(process.argv[2],n+'.png'),Buffer.from((await p.evaluate(o=>window.shot(o),o)).split(',')[1],'base64'));console.log(n)}
await b.close();s.close();
