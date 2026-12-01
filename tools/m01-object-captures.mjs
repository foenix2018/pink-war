import {chromium} from 'playwright';
import {mkdir,writeFile} from 'node:fs/promises';
const [before,after,out='captures']=process.argv.slice(2);
await mkdir(out,{recursive:true});
const entries=[];
const views=[
  {
    "id": "ccrm",
    "x": -85.2,
    "z": 84.9,
    "tx": -90.5,
    "tz": 81,
    "ty": 1.5
  },
  {
    "id": "ambulance",
    "x": -85.2,
    "z": 86.9,
    "tx": -90,
    "tz": 90,
    "ty": 1.6
  },
  {
    "id": "tour",
    "x": -89.2,
    "z": 33.8,
    "tx": -94,
    "tz": 31,
    "ty": 5.3
  },
  {
    "id": "jardiniere",
    "x": 3.4,
    "z": -64.4,
    "tx": 0.4,
    "tz": -65,
    "ty": 0.85
  },
  {
    "id": "serre",
    "x": 25,
    "z": -87.5,
    "tx": 20,
    "tz": -91,
    "ty": 0.95
  },
  {
    "id": "bassin",
    "x": 25,
    "z": -83,
    "tx": 28,
    "tz": -83,
    "ty": 0.45
  }
];
const browser=await chromium.launch({headless:true,args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required']});
try {
 for(const [label,base] of [['avant',before],['apres',after]]){
  const ctx=await browser.newContext({viewport:{width:1280,height:720},deviceScaleFactor:1});
  const page=await ctx.newPage(),errors=[];const cdp=await ctx.newCDPSession(page);
  page.on('pageerror',e=>errors.push(String(e)));
  try {
   // Camera-only QA hook injected into BOTH unmodified game documents. No art substitution.
   await page.route('**/vesper-level1-v7.html*',async route=>{
    const response=await route.fetch(),html=await response.text();
    const marker='window.__PINK_VESPER={';
    if(!html.includes(marker))throw Error('Missing Vesper hook');
    await route.fulfill({response,body:html.replace(marker,"window.__PW_OBJECT_CAMERA=(v)=>{document.exitPointerLock?.();flashlight=true;combatWorld.setView('fps');combatWorld.debug.god();combatWorld.debug.clear();combatWorld.debug.teleport(v.x,v.z);yaw=Math.atan2(v.tx-v.x,-(v.tz-v.z));pitch=Math.atan2(v.ty-position.y,Math.hypot(v.tx-v.x,v.tz-v.z));};"+marker)});
   });
   const u=new URL('vesper-level1-v7.html',base);
   for(const [k,v] of Object.entries({debug:'1',renderer:'webgl',quality:'equilibre',character:'ghju',view:'fps',source:'campaign',autostart:'1',prologue:'done'}))u.searchParams.set(k,v);
   await page.goto(u.href,{waitUntil:'domcontentloaded',timeout:90000});
   await page.waitForFunction(()=>!!window.__PINK_VESPER?.debug,{timeout:150000});
   const start=page.locator('#start');if(await start.isVisible()&&await start.isEnabled())await start.click({timeout:5000});
   await page.waitForFunction(()=>window.__PINK_VESPER?.snapshot()?.state==='playing',{timeout:150000});
   for(const v of views){
    await page.evaluate(v=>window.__PW_OBJECT_CAMERA(v),v);
    await page.waitForTimeout(3000);
    const snap=await page.evaluate(()=>window.__PINK_VESPER.snapshot());
    if(snap.state!=='playing'||Math.hypot(snap.position.x-v.x,snap.position.z-v.z)>.65)throw Error('Camera mismatch '+v.id);
    if(errors.length)throw Error(errors.join('; '));
    const filename='m01-'+v.id+'-'+label+'.png';
    if(!(snap.render?.calls>0||snap.render?.drawCalls>0||snap.render?.triangles>0))throw Error('No rendered game frame');
    // Capture compositor directly: no scrollIntoView / element stability wait on a continuously animated canvas.
    const shot=await cdp.send('Page.captureScreenshot',{format:'png',fromSurface:true,captureBeyondViewport:false});
    const bytes=Buffer.from(shot.data,'base64');if(bytes.length<10000)throw Error('Unexpectedly small game capture');
    await writeFile(out+'/'+filename,bytes);
    entries.push({label,filename,camera:v,backend:snap.backend,revision:snap.revision,position:snap.position,render:snap.render,bytes:bytes.length});
   }
  }catch(e){entries.push({label,error:String(e),errors});}
  finally{await ctx.close();}
 }
}finally{await browser.close();await writeFile(out+'/manifest.json',JSON.stringify({before:process.env.PW_BEFORE_SHA,after:process.env.GITHUB_SHA,entries},null,2));}
if(entries.length!==views.length*2||entries.some(e=>e.error))process.exitCode=1;
