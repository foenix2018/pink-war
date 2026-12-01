import {chromium} from 'playwright';
import {mkdir,writeFile} from 'node:fs/promises';
const out=process.env.PW_ARCH_OUT||'architecture-artifacts',base=process.env.PW_ARCH_URL||'http://127.0.0.1:4173/';
await mkdir(out,{recursive:true});
const browser=await chromium.launch({headless:true,args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required']});
const results=[];
try{
 for(const n of [13,14,15,16,17,18,19,20])for(const quality of n===15?['high','low']:['low']){
  const ctx=await browser.newContext({viewport:quality==='low'?{width:844,height:390}:{width:1280,height:720},deviceScaleFactor:1});
  const page=await ctx.newPage(),errors=[];page.on('pageerror',e=>errors.push(String(e)));
  const hook='__PINK_M'+n;
  try{
   const url=new URL('niveau'+n+'.html',base);for(const [k,v] of Object.entries({debug:'1',renderer:'webgl',quality,character:'ghju',view:'fps',source:'campaign',autostart:'1'}))url.searchParams.set(k,v);
   await page.goto(url.href,{waitUntil:'domcontentloaded',timeout:90000});
   await page.waitForFunction(h=>window[h]?.snapshot?.()?.running===true,hook,{timeout:150000});
   const initial=await page.evaluate(h=>({snapshot:window[h].snapshot(),audit:window[h].debug.architectureAudit()}),hook);
   if(!initial.audit?.passed)throw Error('Architecture audit: '+JSON.stringify(initial.audit));
   const views=await page.evaluate(async({n,h})=>{
    const L=await import('./m'+n+'-layout.js'),P=n===15?(await import('./m15-spaces.js')).spacePlan():L.chapterSpaces();
    const d=window[h].debug;d.god?.();d.clear?.();
    const sectors=L.FLOORS.map(f=>({id:f.id,x:f.x,z:f.z+Math.min(3,f.d/5),yaw:0}));
    // Every actual new room gets a view from its open entrance, aimed into its furnished interior.
    const rooms=[...P.rooms,...P.shelters].map(p=>{const door=P.doors.find(d=>d.id===p.id+'-door'),dx=p.x-door.x,dz=p.z-door.z,len=Math.hypot(dx,dz);return {id:p.id,x:door.x+dx/len*.7,z:door.z+dz/len*.7,yaw:Math.atan2(-dx,-dz)};});
    return [...sectors,...rooms];
   },{n,h:hook});
   const screenshots=[];
   for(const v of views){
    await page.evaluate(({h,v})=>{const d=window[h].debug;d.teleport(v.x,v.z);d.look(v.yaw,0);},{h:hook,v});
    await page.waitForTimeout(650);
    const snap=await page.evaluate(h=>window[h].snapshot(),hook);
    if(!snap.running||!(snap.render?.calls>0||snap.render?.drawCalls>0||snap.render?.triangles>0))throw Error('No active scene rendering in '+v.id);
    const name='m'+n+'-'+quality+'-'+v.id+'.png';await page.locator('canvas').first().screenshot({path:out+'/'+name,timeout:30000});screenshots.push({zone:v.id,file:name});
   }
   results.push({chapter:n,quality,audit:initial.audit,screenshots,errors,passed:errors.length===0});
  }catch(error){results.push({chapter:n,quality,error:String(error),errors,passed:false});}
  finally{await ctx.close();}
 }
}finally{await browser.close();await writeFile(out+'/manifest.json',JSON.stringify(results,null,2));}
if(results.some(r=>!r.passed))process.exitCode=1;
