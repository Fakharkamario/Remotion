// node render.mjs <outdir>  -> light_000.png.. dark_000.png..
import {createRequire} from 'module';const {chromium}=createRequire('/')('playwright');
import {fileURLToPath} from 'url';import path from 'path';import fs from 'fs';
const here=path.dirname(fileURLToPath(import.meta.url)),o=process.argv[2];fs.mkdirSync(o,{recursive:true});
const b=await chromium.launch();
await Promise.all([['light',1600,1000,62],['dark',1600,900,92]].map(async([n,w,h,N])=>{
 const p=await b.newPage({viewport:{width:w,height:h},deviceScaleFactor:n=='dark'?1.5:1.25});await p.goto('file://'+here+'/'+n+'.html');await p.evaluate(()=>document.fonts.ready);
 for(let f=0;f<N;f++){await p.evaluate(f=>draw(f),f);await p.screenshot({path:`${o}/${n}_${String(f).padStart(3,'0')}.png`})}}));
await b.close();
