// Visite de toute la planque sur un iPhone 14 Pro émulé : mémoire graphique, triangles et appels de dessin à chaque étape (des quantités, jamais des cadences).
// python3 -m http.server 4173 --directory dist &   puis   node tools/mesure/planque-marche.mjs
import {readFileSync} from 'node:fs';
const {chromium,devices}=await import('/opt/node22/lib/node_modules/playwright/index.mjs');
const b=await chromium.launch({args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--ignore-gpu-blocklist','--enable-unsafe-swiftshader']});
const c=await b.newContext({...devices['iPhone 14 Pro landscape'],defaultBrowserType:undefined}),p=await c.newPage();p.setDefaultTimeout(60000);p.on('pageerror',e=>console.log('erreur :',e.message.slice(0,200)));p.on('response',r=>{if(r.status()>=400)console.log(r.status(),r.url());});
await p.addInitScript(readFileSync(new URL('./compteur-gpu.js',import.meta.url),'utf8'));
const E=async n=>{const e=await p.evaluate(()=>({g:__gl.etat(),v:(window.__PINK_HIDEOUT.debug||window.__PINK_HIDEOUT.test||window.__PINK_HIDEOUT).decor?.()?.visibles?.length,js:performance.memory?.usedJSHeapSize/1048576|0}));console.log(n.padEnd(12),((Date.now()-t)/1000).toFixed(0)+' s',JSON.stringify(e));};
const t=Date.now();await p.goto('http://127.0.0.1:4173/planque.html?avert=0&debug=1'+(process.env.Q||''),{waitUntil:'domcontentloaded'});
for(let i=0;i<120;i++){await p.waitForTimeout(500);if(await p.evaluate(()=>window.__PINK_HIDEOUT?.snapshot?.().ready).catch(()=>0))break;}
await E('prêt');await p.waitForTimeout(+(process.env.ATT||25000));await E('installé');
const V={salon:[0,1.6,9.6-9.6,3.14],salon2:[0,3,4.95*0,0],est:[8,5,0,-1.57],ouest:[-8,5,0,1.57],rue:[0,14.5,0,3.14],biblio:[18.5,19,0,3.14],clinique:[14,6,0,0],command:[-19,-3,0,0],belvedere:[0,9.7,4.95,3.14],depot:[22,20.8,6.95,1.57],terrasse:[-15,30,0,3.14],cour:[0,37,-4.6,0],cour2:[-14,33,-4.6,-1.2],refectoire:[18,20,-4.6,3.14],repos:[-20,32,-4.6,1],dortoir:[-8,2,-4.6,0],services:[8,5,-4.6,0],couloir:[0,37,-9.2,1.57],armes:[0,24,-9.2,0],quai:[23.5,28,-9.2,0],retour:[0,0,0,0]};
for(const [n,[x,z,y,cap]] of Object.entries(V)){const ok=await p.evaluate(([x,y,z,cap])=>{const H=window.__PINK_HIDEOUT.debug||window.__PINK_HIDEOUT.test||window.__PINK_HIDEOUT;const o=H.teleport(x,z,y);H.look(cap,0);return o;},[x,y,z,cap]).catch(e=>'x');await p.waitForTimeout(+(process.env.PAS||2500));await E(n+(ok===true?'':' ('+ok+')'));}
console.log(JSON.stringify(await p.evaluate(()=>__gl.parTaille())));if(process.env.IMG)await p.screenshot({path:process.env.IMG});await b.close();
