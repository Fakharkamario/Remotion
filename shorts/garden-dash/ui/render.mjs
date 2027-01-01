// node render.mjs <outdir> [f,f,f]   150 frames; shot 2 = 0..71, shot 3 = 72..149
import {createRequire} from 'module';const {chromium}=createRequire('/')('playwright');
import {fileURLToPath} from 'url';import path from 'path';import fs from 'fs';
const here=path.dirname(fileURLToPath(import.meta.url)),o=process.argv[2];fs.mkdirSync(o,{recursive:true});
const b=await chromium.launch(),p=await b.newPage({viewport:{width:1600,height:1000},deviceScaleFactor:1.25});await p.goto('file://'+here+'/sales.html');await p.evaluate(()=>document.fonts.ready);
const L=process.argv[3]?process.argv[3].split(',').map(Number):[...Array(150).keys()];
for(const f of L){await p.evaluate(f=>draw(f),f);await p.screenshot({path:`${o}/sales_${String(f).padStart(3,'0')}.png`})}
await b.close();
