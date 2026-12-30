import {chromium} from '/opt/node22/lib/node_modules/playwright/index.mjs';import {readdirSync,writeFileSync,existsSync} from 'node:fs';
const L=[...readdirSync('ref/tevy').flatMap(s=>[1,2].map(l=>[`${s}@${l}`,`/ref/tevy/${s}/lod${l}.glb`])),...readdirSync('ref/ph').map(s=>[s,`/ref/ph/${s}/m.gltf`])].filter(([n])=>!existsSync(`src-mod/${n}.json`)),W=+process.argv[2],K=+process.argv[3];
const b=await chromium.launch({args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--ignore-gpu-blocklist','--enable-unsafe-swiftshader']}),p=await b.newPage();await p.goto('http://localhost:4174/conv.html');await p.waitForFunction('window.pret');
for(const [n,u] of L.filter((_,i)=>i%K===W))try{writeFileSync(`src-mod/${n}.json`,JSON.stringify(await p.evaluate(u=>conv(u),u)));}catch(e){console.log(n,String(e).slice(0,160));}
await b.close();
