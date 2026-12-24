// node film.mjs sortie "acte:t acte:t …" [largeur] [hauteur] [params]
import {chromium} from '/opt/node22/lib/node_modules/playwright/index.mjs';
const [out,L,w='960',h='540',par='']=process.argv.slice(2),t0=Date.now();
const b=await chromium.launch({args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--ignore-gpu-blocklist','--enable-unsafe-swiftshader']}),p=await b.newPage({viewport:{width:+w,height:+h}});
const vus=new Set();p.on('console',m=>{const s=m.text().slice(0,300);if(/error|warn/i.test(m.type())&&!/GL Driver|Multiple inst/.test(s)&&!vus.has(s)){vus.add(s);console.log(s);}});p.on('pageerror',e=>console.log('ERR',String(e.stack||e).slice(0,700)));p.on('requestfailed',r=>console.log('ÉCHEC',r.url().slice(-70),r.failure()?.errorText));p.on('response',r=>r.status()>=400&&console.log(r.status(),r.url().slice(-80)));
await p.goto(`http://127.0.0.1:4173/_tmp-film.html?${par}`);let e;for(let i=0;i<160;i++){e=await p.evaluate(()=>window.erreur||window.pret);if(e)break;await new Promise(r=>setTimeout(r,250));}
console.log(e===1?'prêt':e,Date.now()-t0,'ms');let i=0;for(const k of L.split(' ')){const [a,t]=k.split(':');console.log(k,JSON.stringify(await p.evaluate(([a,t])=>window.va(a,t),[a,+t]).catch(e=>String(e).slice(0,500))),Math.round((Date.now()-t0)/1000)+'s');await p.screenshot({path:`${out}-${i++}.png`});}
await b.close();
