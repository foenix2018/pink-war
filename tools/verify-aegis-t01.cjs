// Lancer après avoir servi dist/ sur le port 4181. Sauvegardes éphémères.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs');
const out=process.argv[2]||'../T01';
fs.mkdirSync(out,{recursive:true});
(async()=>{const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try{
 const p=await browser.newPage({viewport:{width:1280,height:800}});p.setDefaultTimeout(420000);const errors=[];p.on('pageerror',e=>{errors.push(e.message);console.log('PAGE',e.message)});
 await p.route('https://fonts.googleapis.com/**',r=>r.fulfill({contentType:'text/css',body:''}));
 await p.addInitScript(()=>{localStorage.setItem('rosee-settings',JSON.stringify({quality:'low',sound:false,music:false}));for(const id of ['ghju','lylu']){
 localStorage.setItem('pink-wars-nanoforge-v1-'+id,JSON.stringify({version:1,revision:1,suitVersion:1,suitStage:6,equippedSuit:1,discovered:['tenue-2','tenue-3','tenue-4','tenue-5','tenue-6'],balance:1200,totalCollected:4900}));
 localStorage.setItem('pink-wars-hideout-v1-'+id,JSON.stringify({version:1,completed:[4],lastChapter:4,health:100,shield:60}));}});
 await p.goto('http://127.0.0.1:4181/planque.html?character=ghju&renderer=webgl&quality=low&debug=1');
 await p.waitForFunction(()=>window.__PINK_HIDEOUT?.snapshot().ready&&__PINK_HIDEOUT.snapshot().heroReady);console.log('refuge prêt');
 await p.evaluate(async()=>{const a=__PINK_HIDEOUT;const {rdPoint}=await import('./aegis-rd-layout.js');const s=rdPoint(4.05,47.15);if(!a.debug.teleport(s.x,s.z,s.y))throw Error('Station inaccessible');const target=rdPoint(9,50.4,1.15);a.debug.look(-Math.atan2(target.x-s.x,-(target.z-s.z)),-.04);});
 await p.waitForTimeout(5000);
 await p.screenshot({path:out+'/apres-jeu.png',timeout:240000});
 const state=()=>p.evaluate(()=>__PINK_HIDEOUT.snapshot().rd.t01);
 assert.equal((await state()).visible,true);
 const start=await p.evaluate(()=>{
  const {debug}=__PINK_HIDEOUT,s=debug.art.layout.stations.find(s=>s.id==='rd-t01');
  if(!s||!debug.teleport(s.x,s.z,s.y))throw Error('Pupitre inaccessible');
  debug.look(.18,-.045);debug.open(s.id);
  return localStorage.getItem('pink-wars-nanoforge-v1-ghju');
 });
 const press=async id=>p.locator('[data-immersion-action="t01-'+id+'"]').evaluate(b=>b.click());
 await p.waitForSelector('[data-immersion-action="t01-test"]');
 await press('gaby');assert.equal((await state()).gaby,false);await press('gaby');
 await press('cara');assert.equal((await state()).cara,false);await press('cara');
 console.log('pupitre actif');
 await p.screenshot({path:out+'/console.png',timeout:240000});
 await p.setViewportSize({width:393,height:852});
 await p.screenshot({path:out+'/mobile.png',timeout:240000});
 await press('test');
 assert.equal((await state()).running,true);
 await p.waitForFunction(()=>__PINK_HIDEOUT.snapshot().rd.t01.shots===3);
 await p.waitForFunction(()=>!__PINK_HIDEOUT.snapshot().rd.t01.running);
 const result=await state();
 assert.equal(result.hits,3);assert.equal(result.blocked,3);
 assert.equal(await p.evaluate(()=>localStorage.getItem('pink-wars-nanoforge-v1-ghju')),start);
 assert.deepEqual(errors,[]);console.log(JSON.stringify({result,errors}));
 fs.writeFileSync(out+'/test-jeu.json',JSON.stringify({result,errors},null,2));
}finally{await browser.close()}})().catch(e=>{console.error(e.stack);process.exitCode=1});
