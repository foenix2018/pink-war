// HUD du jeu complet. Les déplacements de la campagne sont testés dans tests/m07-sources.test.mjs.
const fs=require('node:fs'),path=require('node:path');
const dir=process.argv[2]||'mobile';
fs.mkdirSync(dir,{recursive:true});
const {chromium,devices}=require('playwright');
(async()=>{
const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-sandbox']});
try {
const p=await browser.newPage({...devices['iPhone 13 landscape'],viewport:{width:844,height:390},isMobile:true,hasTouch:true,deviceScaleFactor:1});
p.on('requestfailed',r=>console.log('failed',r.url().slice(0,125)));
p.on('pageerror',console.error);p.on('console',m=>{if(['warning','error'].includes(m.type()))console.log(m.text().slice(0,320))});p.on('response',r=>{if(!r.ok())console.log(r.status(),r.url())});
await p.goto('http://127.0.0.1:4173/foret.html?character=ghju&renderer=webgl&debug=1&quality=low',{waitUntil:'domcontentloaded'});
await p.waitForFunction(()=>window.__PINK_M07?.snapshot().running&&__PINK_M07.snapshot().rig,{},{timeout:400000,polling:800});
console.log('running');
await p.evaluate(()=>{let d=__PINK_M07.debug;d.god();d.look(0,.04)});
for(const [id,x,z,y,pitch,toggleView] of [['porte',-84,94,0,.07,false],['bois',-80,55,-.37,.0,true],['moulin',-1,-10,-.58,.08,true],['centre',27,-44,-2.36,.15,true]]){ await p.evaluate(([x,z,y,pitch,toggleView])=>{let d=__PINK_M07.debug;d.teleport(x,z);d.look(y,pitch);if(toggleView)d.view()},[x,z,y,pitch,toggleView]);
 await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r()))));
 console.log(id,await p.evaluate(()=>{const s=__PINK_M07.snapshot();return {position:s.position,rig:s.rig,artist:s.art.sources,hud:!document.querySelector('#hud')?.hidden,stage:s.stage,render:s.render}}));
 await p.screenshot({path:path.join(dir,'mobile-'+id+'.jpg'),quality:94,timeout:180000})
}
}finally{await browser.close()}
})()
