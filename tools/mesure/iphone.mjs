// Mémoire graphique, programmes et appels de dessin d'une page du jeu, sur un iPhone 14 Pro émulé (rendu logiciel : des quantités, jamais des cadences).
// python3 -m http.server 4173 --directory dist &   puis
// node tools/mesure/iphone.mjs 'niveau1bis.html?official=1&debug=1&avert=0' 'window.__M01_BIS_TEST?.snapshot().ready'
import {readFileSync} from 'node:fs';
const {chromium,devices}=await import(process.env.PLAYWRIGHT||'/opt/node22/lib/node_modules/playwright/index.mjs');
const [,,page='niveau1bis.html?official=1&debug=1&avert=0',pret='window.__M01_BIS_TEST?.snapshot().ready',port='4173']=process.argv;
const b=await chromium.launch({args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--ignore-gpu-blocklist','--enable-unsafe-swiftshader']});
const c=await b.newContext({...devices['iPhone 14 Pro landscape'],defaultBrowserType:undefined}),p=await c.newPage();p.on('pageerror',e=>console.log('erreur :',e.message.slice(0,200)));
await p.addInitScript(readFileSync(new URL('./compteur-gpu.js',import.meta.url),'utf8'));
const t=Date.now(),etat=async nom=>console.log(nom.padEnd(8),((Date.now()-t)/1000).toFixed(1)+' s',JSON.stringify(await p.evaluate(()=>__gl.etat())));
await p.goto('http://127.0.0.1:'+port+'/'+page,{waitUntil:'domcontentloaded'});
await p.waitForFunction(x=>{try{return !!eval(x);}catch{return false;}},pret,{timeout:75000}).catch(()=>console.log('la page n’est pas prête'));
await etat('prêt');await p.waitForTimeout(3000);await etat('+3 s');await b.close();
