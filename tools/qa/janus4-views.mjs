// Inspection only. Launch a local static server on the revision to capture.
// node tools/qa/janus4-views.mjs http://127.0.0.1:4173 /tmp/review webgl all desktop
// Set CHROMIUM_PATH or PLAYWRIGHT_MODULE for a non-default installation.
// The schedule stops after the first real render, before input and animation.
// Keep the camera, game clock, open leaves and graphics profile fixed for A/B.
import fs from 'node:fs';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
const [base='http://127.0.0.1:4173',out='janus-review',device='webgl',what='all',mode='desktop']=process.argv.slice(2);
fs.mkdirSync(out,{recursive:true});
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,headless:true,args:['--no-sandbox','--disable-dev-shm-usage','--enable-unsafe-swiftshader','--use-angle=swiftshader',...(device==='webgpu'?['--enable-unsafe-webgpu','--enable-features=Vulkan','--use-vulkan=swiftshader']:['--disable-webgpu'])]});
const page=await browser.newPage({viewport:{width:960,height:540},...(mode==='phone'?{userAgent:'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1',isMobile:true,hasTouch:true,deviceScaleFactor:1}:{})});
page.on('pageerror',e=>console.log('Error',e));page.on('console',m=>{if(['error','warning'].includes(m.type()))console.log(m.text().slice(0,250))});
page.on('requestfailed',r=>console.log('FAILED',r.url().slice(0,125)));page.on('response',r=>{if(r.status()>=400)console.log('HTTP',r.status(),r.url())});
await page.addInitScript(()=>{let seed=42;Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)});
await page.route('**/niveau4.js*',async route=>{
 const src=await (await route.fetch()).text();
 if(!src.includes('started=true;requestAnimationFrame(animation);'))throw Error('Missing capture hook');
 const patched=src.replace('await arrivalPresentation.prepare(renderer,camera);','').replace('started=true;requestAnimationFrame(animation);','started=true;window.snapReady=true;return;');
 return route.fulfill({contentType:'text/javascript',body:patched+`
window.capture=async(id)=>{
 const v=L.SEQUENCES.find(s=>s.id===id);
 const extra={train:[[15,1.77,85],[-7,2.4,97]],trolley:[[13,1.6,83.5],[14.75,.75,81]],courbis:[[16,2,53],[24,1.7,43]],hangarbis:[[-66,1.6,32],[-67,5.2,28]],couloir:[[41,1.6,28],[78,1.9,28]],pupitre:[[2.7,1.6,-73],[0,1.25,-78]],anneaubis:[[13,1.7,-52],[12,2,-62]],sasbis:[[0,1.7,67],[0,2,73]]}[id];
 const [eye,look]=v?[v.eye,v.target]:extra;
 window.__PINK_M04.debug.cam(...eye,...look,66);
 const p=game.player; p.x=eye[0]; p.z=eye[2];p.elevation=Math.max(0,eye[1]-1.67);
 for(const d of L.DOORS)art.setDoor(d.id,true);
 window.timeQA=(window.timeQA||0)+4; for(let i=0;i<32;i++)art.update(window.timeQA+i*.1,.1,camera,p);
 sunShadows?.update(window.timeQA+3.2,p,{force:true});
 renderer.setPixelRatio(1);renderer.setSize(960,540,false);
 renderer.info.autoReset=false;renderer.info.reset(); const now=performance.now();
 if(renderer.renderAsync) await renderer.renderAsync(scene,camera);else renderer.render(scene,camera);
 const image=canvas.toDataURL('image/jpeg',.965).split(',')[1];
 return {image,stats:{...renderer.info.render,msReadback: Math.round(performance.now()-now),heapMB:Math.round(performance.memory?.usedJSHeapSize/1048576)}};
};`});
});
try{
 await page.goto(base+'/niveau4.html?debug=1&quality=balanced&renderer='+device,{waitUntil:'domcontentloaded',timeout:150000});
 await page.waitForFunction(()=>window.snapReady,null,{timeout:360000});
 const snap=await page.evaluate(()=>window.__PINK_M04.snapshot());console.log(JSON.stringify({art:snap.art,backend:snap.backend,shadows:snap.shadows}));
 const list=what==='all'?(await page.evaluate(()=>window.__PINK_M04.debug.views.map(x=>x.id))).concat(['train','trolley','courbis','hangarbis','couloir','pupitre','anneaubis','sasbis']):what.split(',');
 for(const id of list){const {image,stats}=await page.evaluate(id=>window.capture(id),id);fs.writeFileSync(out+'/'+id+'.jpg',Buffer.from(image,'base64'));console.log(id,JSON.stringify(stats))}
}finally{await browser.close()}
