// jeu.mjs sortie "requête" nom:x,y,z,cap,tangage … : captures du vrai jeu
import {chromium} from '/opt/node22/lib/node_modules/playwright/index.mjs';
const [,,out,q,...V]=process.argv,t0=Date.now(),s=()=>((Date.now()-t0)/1000).toFixed(1);
const b=await chromium.launch({args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--ignore-gpu-blocklist','--enable-unsafe-swiftshader']});
const pg=await b.newPage({viewport:{width:960,height:540}});pg.setDefaultTimeout(80000);
pg.on('pageerror',e=>console.log('ERR',e.message.slice(0,300)));pg.on('console',m=>{if(/error|warning/.test(m.type())&&!/GL Driver|GPU stall/.test(m.text()))console.log('LOG',m.text().slice(0,300));});pg.on('response',r=>{if(r.status()>=400)console.log(r.status(),r.url());});
await pg.goto('http://localhost:4173/planque.html?avert=0&'+q,{waitUntil:'commit'});
for(let i=0;i<160;i++){await new Promise(r=>setTimeout(r,500));const v=await pg.evaluate(()=>window.__PINK_HIDEOUT?.snapshot?.().ready).catch(()=>0);if(v)break;}
console.log('prêt',s());
console.log(JSON.stringify(await pg.evaluate(()=>(window.__PINK_HIDEOUT.debug||window.__PINK_HIDEOUT.test||window.__PINK_HIDEOUT).decor?.())));
for(const v of V){const [n,a]=v.split(':'),A=a.split(','),[x,y,z,cap,tan]=A.map(Number);if(A[5])await pg.evaluate(v=>document.getElementById({plan:'overview-view',drone:'drone-view',bascule:'view'}[v]).click(),A[5]);
 const ok=await pg.evaluate(([x,y,z,cap,tan])=>{const H=window.__PINK_HIDEOUT.debug||window.__PINK_HIDEOUT.test||window.__PINK_HIDEOUT;const o=H.teleport(x,z,y);H.look(cap,tan);return o;},[x,y,z,cap,tan||0]);
 await new Promise(r=>setTimeout(r,1500));await pg.screenshot({path:`${out}/${n}.png`,timeout:60000});const i={n:[ok,await pg.evaluate(()=>(window.__PINK_HIDEOUT.debug||window.__PINK_HIDEOUT.test||window.__PINK_HIDEOUT).decor?.()?.visibles)]};console.log(n,s(),JSON.stringify(i.n));}
await b.close();
