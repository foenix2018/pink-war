// node dec.mjs sortie "params" "x,y,z,tx,ty,tz,fov[,force]" ... : vues d'une zone cuite, une image par caméra
import {chromium} from '/opt/node22/lib/node_modules/playwright/index.mjs';
const [out,par,...V]=process.argv.slice(2);const b=await chromium.launch({args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--ignore-gpu-blocklist','--enable-unsafe-swiftshader']});
const u=new URLSearchParams(par),w=+(u.get('w')||1280),h=+(u.get('h')||720);const pg=await b.newPage({viewport:{width:w,height:h}});pg.on('console',m=>/error|warn/i.test(m.type())&&console.log(m.text().slice(0,300)));pg.on('pageerror',e=>console.log('ERR',String(e).slice(0,400)));
await pg.goto('http://127.0.0.1:4173/_tmp-dec.html?'+par);for(let i=0;i<120;i++){if(await pg.evaluate(()=>window.pret))break;await new Promise(r=>setTimeout(r,500));}
const cache=(u.get('cache')||'').split(',');let i=0;for(const v of V){const a=v.split(',').map(Number);console.log(v,JSON.stringify(await pg.evaluate(([a,c])=>window.vue(a,a[7]??1,c),[a,cache])));await pg.screenshot({path:`${out}-${i++}.png`});}
await b.close();
