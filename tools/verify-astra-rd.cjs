// Servir dist/ puis vérifier la console R&D et ses vitrines dans un contexte de test isolé.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const out=path.resolve(process.argv[2]||'../astra-rd');fs.mkdirSync(out,{recursive:true});
const base=process.env.ASTRA_ORIGIN||'http://127.0.0.1:4181';
(async()=>{const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',args:['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try{
 const p=await browser.newPage({viewport:{width:1040,height:780}});p.setDefaultTimeout(180000);const errors=[];p.on('pageerror',e=>{errors.push(e.message);console.log('PAGE',e.message)});
 await p.route('https://fonts.googleapis.com/**',r=>r.fulfill({contentType:'text/css',body:''}));
 await p.addInitScript(()=>{localStorage.setItem('rosee-settings',JSON.stringify({quality:'low',sound:false,music:false}));for(const id of ['ghju','lylu']){
 localStorage.setItem('pink-wars-nanoforge-v1-'+id,JSON.stringify({version:1,revision:1,suitVersion:1,suitStage:6,equippedSuit:1,discovered:['tenue-2','tenue-3','tenue-4','tenue-5','tenue-6'],balance:1200,totalCollected:4900}));
 localStorage.setItem('pink-wars-hideout-v1-'+id,JSON.stringify({version:1,completed:[16],lastChapter:16,health:100,shield:60}));}});
 await p.goto(base+'/planque.html?character=ghju&renderer=webgl&quality=low&debug=1');
 await p.waitForFunction(()=>window.__PINK_HIDEOUT?.snapshot().ready&&__PINK_HIDEOUT.snapshot().heroReady);console.log('refuge prêt');
 await p.evaluate(async()=>{const a=__PINK_HIDEOUT;const s=a.debug.art.layout.stations.find(s=>s.id==='rd-armures');if(!a.debug.teleport(s.x,s.z,s.y))throw Error('Station inaccessible');const target=(await import('./aegis-rd-layout.js?v=rd5-z2')).rdLabPoint(8.8,40.5,1.2);a.debug.look(-Math.atan2(target.x-s.x,-(target.z-s.z)),-.04);});
 await p.waitForFunction(()=>__PINK_HIDEOUT.snapshot().rd.research.slots.every(s=>s.loaded||s.error));
 const slots=await p.evaluate(()=>__PINK_HIDEOUT.snapshot().rd.research.slots);console.log(JSON.stringify(slots.map(s=>({stage:s.stage,loaded:s.loaded,error:s.error,finish:s.finish}))));assert.ok(slots.every(s=>s.loaded));
 await p.evaluate(()=>__PINK_HIDEOUT.debug.open('rd-armures'));
 await p.waitForSelector('[data-immersion-action="rd-astra-ghju-black"]');
 const saved=await p.evaluate(()=>['ghju','lylu'].map(id=>localStorage.getItem('pink-wars-nanoforge-v1-'+id)));
 const click=async selector=>p.locator(selector).evaluate(el=>el.click());
 const material=()=>p.evaluate(()=>{const o=__PINK_HIDEOUT.debug.rdArmorExport('rd-prototype-3');return{uuid:o.object.uuid,plate:o.materials.find(m=>m.name==='Astra / ivoire').color,roughness:o.materials.find(m=>m.name==='Astra / ivoire').roughness}});
 const ivory=await material();
 await click('[data-immersion-action="rd-astra-ghju-black"]');assert.equal(await p.getAttribute('[data-immersion-action="rd-astra-ghju-black"]','aria-pressed'),'true');
 const black=await material();assert.equal(black.uuid,ivory.uuid);assert.notEqual(black.plate,ivory.plate);assert.ok(black.roughness<.2);
 assert.equal(await p.evaluate(()=>localStorage.getItem('pink-wars-astra-finition-lylu')),null);
 assert.deepEqual(await p.evaluate(()=>['ghju','lylu'].map(id=>localStorage.getItem('pink-wars-nanoforge-v1-'+id))),saved);
 await p.waitForTimeout(1400);await p.screenshot({path:path.join(out,'console.png'),timeout:120000});
 await p.setViewportSize({width:393,height:852});await p.waitForTimeout(1800);await p.screenshot({path:path.join(out,'console-mobile.png'),timeout:120000});
 await click('[data-immersion-action="rd-astra-ghju-ivory"]');assert.equal((await material()).plate,ivory.plate);
 await p.evaluate(()=>__PINK_HIDEOUT.debug.close());await p.setViewportSize({width:1040,height:780});await p.waitForTimeout(1800);await p.screenshot({path:path.join(out,'en-jeu.png'),timeout:120000});
 assert.deepEqual(errors,[]);console.log('OK · station, modèle Astra natif, finitions, sauvegardes et format mobile');
 fs.writeFileSync(path.join(out,'planque-resultat.json'),JSON.stringify({slots,ivory,black,errors},null,2));
}finally{await browser.close()}})().catch(e=>{console.error(e.stack);process.exitCode=1});
