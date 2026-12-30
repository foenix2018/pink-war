// Lancer après avoir servi dist/ sur le port 4181. Sauvegardes éphémères.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs');
const out=process.argv[2]||'../transport';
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
 await p.evaluate(async()=>{const a=__PINK_HIDEOUT;const {rdPoint}=await import('./aegis-rd-layout.js');const s=rdPoint(.9,40.5);if(!a.debug.teleport(s.x,s.z,s.y))throw Error('Station inaccessible');const target=rdPoint(-9.05,47.7,1.2);a.debug.look(-Math.atan2(target.x-s.x,-(target.z-s.z)),-.04);});
 await p.waitForTimeout(5000);
 await p.evaluate(()=>__PINK_HIDEOUT.debug.captureFrame());
 await p.screenshot({path:out+'/apres-jeu.png',timeout:240000});
 const result=await p.evaluate(async()=>{
  const a=window.__PINK_HIDEOUT,{rdPoint}=await import('./aegis-rd-layout.js');
  const front=a.snapshot().rd,debug=a.debug;
  const station=debug.art.layout.stations.find(s=>s.id==='rd-hangar-avant');
  const barriers=debug.art.layout.colliders.filter(c=>c.id?.startsWith('rd-goeland-'));
  const approach=rdPoint(1.95,53.8);
  if(!debug.teleport(approach.x,approach.z,approach.y))throw Error('Station bloquée');
  debug.open(station.id);
  for(let i=0;i<12;i++)debug.tickRDHangar(.2);
  const pos=rdPoint(-9.05,57.85),target=rdPoint(-9.05,52.95,1.3);
  if(!debug.teleport(pos.x,pos.z,pos.y))throw Error('Porte bloquée');
  debug.look(-Math.atan2(target.x-pos.x,-(target.z-pos.z)),-.09);
  await debug.captureFrame();
  const back=a.snapshot().rd;
  return {front:front.goeland,back:back.goeland,gate:back.hangar,colliders:barriers.length,truck:!!front.t01};
 });
 console.log(result);
 await p.screenshot({path:out+'/rampe-jeu.png',timeout:240000});
 assert.equal(result.gate.open,1);
 assert.equal(result.truck,true);assert.equal(result.front.rotors,4);assert.equal(result.back.hold,true);
 assert.ok(result.colliders>12);assert.deepEqual(errors,[]);
}finally{await browser.close()}})().catch(e=>{console.error(e.stack);process.exitCode=1});
