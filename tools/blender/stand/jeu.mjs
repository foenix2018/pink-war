// node jeu.mjs <dossier> <paramètres> nom:x,y,z,cap,tangage[,hud] …   (ENV: TEL=1 iPhone, COURSE=1 exercice lancé)
import {chromium,devices} from '/opt/node22/lib/node_modules/playwright/index.mjs';
import {writeFileSync,mkdirSync} from 'node:fs';
const [out,params,...vues]=process.argv.slice(2);mkdirSync(out,{recursive:true});const t0=Date.now(),s=()=>((Date.now()-t0)/1000).toFixed(1);
const b=await chromium.launch({args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--ignore-gpu-blocklist','--enable-unsafe-swiftshader']});
const c=await b.newContext(process.env.TEL?{...devices['iPhone 14 Pro landscape'],defaultBrowserType:undefined}:{viewport:{width:960,height:540},deviceScaleFactor:1});
const p=await c.newPage();p.setDefaultTimeout(90000);p.on('pageerror',e=>console.log('ERR',e.message.slice(0,300)));p.on('console',m=>{if(m.type()==='error'||/AVERT|échec/i.test(m.text()))console.log('LOG',m.text().slice(0,200));});
p.on('response',r=>{if(r.status()>399)console.log('404',r.url());});
if(process.env.GPU){const {readFileSync}=await import('node:fs');await p.addInitScript(readFileSync(new URL('../../../',import.meta.url).pathname+'tools/mesure/compteur-gpu.js','utf8'));}
await p.addInitScript(q=>{try{localStorage.setItem('rosee-settings',JSON.stringify({quality:q,sound:false}));}catch{}},process.env.Q||'high');
await p.goto('http://localhost:4173/index.html?avert=0&labdebug=1'+(params?'&'+params:''));
await p.click('#pw-title-start').catch(()=>{});await p.waitForTimeout(700);
await p.evaluate(()=>document.querySelector('[data-mode="training"]').click());await p.waitForTimeout(500);
await p.evaluate(()=>document.querySelector('#play-button').click());
for(let i=0;i<160;i++){const ok=await p.evaluate(()=>{try{const g=window.__PINKWAR_LAB?.game();return g?.mode==='training'&&window.__PINKWAR.snapshot().phase==='playing';}catch{return false;}}).catch(()=>false);if(ok)break;await p.waitForTimeout(700);}
console.log('prêt',s(),await p.evaluate(()=>JSON.stringify({b:__PINKWAR_LAB.world().backend,d:__PINKWAR_LAB.world().rangeArt?.decor?.stats||null})));
await p.waitForTimeout(+(process.env.ATT||4000));
if(process.env.COURSE)await p.evaluate(()=>{const g=__PINKWAR_LAB.game();g.trainingActive=true;g.trainingElapsed=+0;});
if(process.env.COURSE)await p.waitForTimeout(6000);
for(const v of vues){
 const [n,r]=v.split(':'),[x,y,z,cap,tan,mode]=r.split(',').map((q,i)=>i<5?+q:q);
 const url=await p.evaluate(({x,y,z,cap,tan,mode})=>{const w=__PINKWAR_LAB.world(),g=__PINKWAR_LAB.game();g.player.x=x;g.player.z=Math.max(19.9,z);
  const k=w.camera;const av=[k.position.clone(),k.rotation.clone(),k.fov];w.rangeArt.update(g);if(w.rangeArt.decor)w.rangeArt.decor.suivre({x,y,z},g.time);
  k.position.set(x,y,z);k.rotation.set(tan,cap,0,'YXZ');k.fov=66;k.updateProjectionMatrix();k.updateMatrixWorld(true);const armes=k.children.map(o=>[o,o.visible]);if(mode!=='arme')for(const [o] of armes)o.visible=false;
  w.render();const cv=w.renderer.domElement,u=cv.toDataURL('image/png');for(const [o,q] of armes)o.visible=q;k.position.copy(av[0]);k.rotation.copy(av[1]);k.fov=av[2];k.updateProjectionMatrix();
  const i=w.renderer.info?.render;return {u,i:i&&{c:i.calls??i.drawCalls,t:i.triangles}};},{x,y,z,cap,tan,mode});
 writeFileSync(`${out}/${n}.png`,Buffer.from(url.u.split(',')[1],'base64'));console.log(n,s(),JSON.stringify(url.i));
}
if(process.env.PHOTO){await p.waitForTimeout(1500);await p.screenshot({path:`${out}/${process.env.PHOTO}.png`});}
if(process.env.GPU)console.log(JSON.stringify(await p.evaluate(()=>__gl.etat())));
await b.close();
