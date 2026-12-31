import {chromium} from '/opt/node22/lib/node_modules/playwright/index.mjs';import {writeFileSync} from 'node:fs';
const b=await chromium.launch({args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--ignore-gpu-blocklist','--enable-unsafe-swiftshader']});const p=await b.newPage({viewport:{width:960,height:540}});p.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,400));});
await p.goto('http://127.0.0.1:4173/_tmp-mt.html');await p.waitForFunction(()=>window.pret||window.err,null,{timeout:80000});
for(const [n,...a] of JSON.parse(process.argv[2])){const u=await p.evaluate(a=>plaque(...a),a);u.forEach((x,i)=>writeFileSync(`${n}${i}.png`,Buffer.from(x.split(',')[1],'base64')));}
await b.close();
