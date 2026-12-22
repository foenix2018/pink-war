// page du décor gardée ouverte ; commandes en HTTP sur 4190
import http from 'node:http';import {chromium} from '/opt/node22/lib/node_modules/playwright/index.mjs';
const b=await chromium.launch({args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--ignore-gpu-blocklist','--enable-unsafe-swiftshader']});
const p=await b.newPage({viewport:{width:960,height:540}});let errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text().slice(0,300))});
await p.route('**/*',r=>r.continue({headers:{...r.request().headers(),'cache-control':'no-cache'}}));
http.createServer(async(q,r)=>{let d='';for await(const c of q)d+=c;try{let o;
 if(q.url==='/recharge'){errs=[];await p.goto('http://localhost:4173/'+(d||'_tmp-n18.html'),{waitUntil:'domcontentloaded'});await p.waitForFunction(()=>window.pret,null,{timeout:80000,polling:300});o=await p.evaluate(()=>window.pret);}
 else if(q.url==='/vue'){const v=JSON.parse(d);o=await p.evaluate(v=>shot(v.p,v.l,v.f),v);await p.locator('canvas').screenshot({path:v.o,type:'jpeg',quality:92,timeout:60000});}
 else o=await p.evaluate(d);
 r.end(JSON.stringify(o)+'\n');}catch(e){r.end('ERR '+e.message.slice(0,300)+' | '+errs.slice(0,4).join(' | ')+'\n');}}).listen(4190);
