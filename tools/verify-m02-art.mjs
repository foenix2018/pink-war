import {chromium} from 'playwright';
import {mkdir,writeFile} from 'node:fs/promises';
const out='m02-comparison';await mkdir(out,{recursive:true});
const browser=await chromium.launch({headless:true,args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required']});
const results=[];
try{
 for(const [phase,port] of [['before',4174],['after',4173]]){
  const page=await browser.newPage({viewport:{width:1140,height:705},deviceScaleFactor:1});
  const errors=[];page.on('pageerror',e=>errors.push(String(e)));
  try{
   const url=new URL('http://127.0.0.1:'+port+'/level2-test.html');
   for(const [k,v] of Object.entries({debug:'1',renderer:'webgl',quality:'low',character:'ghju',view:'fps',source:'campaign',autostart:'1'}))url.searchParams.set(k,v);
   await page.goto(url.href,{waitUntil:'domcontentloaded',timeout:90000});
   await page.waitForFunction(()=>window.__PINK_M02?.snapshot?.()?.running===true,{},{timeout:180000});
   await page.waitForFunction(()=>{const s=window.__PINK_M02?.snapshot?.();return s?.cc0Assets&&s.cc0Assets.loaded+s.cc0Assets.failed===s.cc0Assets.requested&&s?.dressing?.cc0Interior&&s.dressing.cc0Interior.loaded+s.dressing.cc0Interior.failed===s.dressing.cc0Interior.requested;},{},{timeout:90000});
   const snapshot=await page.evaluate(()=>window.__PINK_M02.snapshot());
   if(snapshot.cc0Assets.failed||snapshot.dressing.cc0Interior.failed)throw Error('GLB load failed');
   if(phase==='after'&&!(snapshot.dressing.marketCanopies>=8&&snapshot.dressing.detailedMedicalCabinets>=1&&snapshot.dressing.detailedCargoContainers>=1))throw Error('Missing dressed geometry');
   for(const [name,x,z,yaw,pitch] of [['market',-21,88,Math.PI/2,-.02],['tent',-23,92.8,2.5,-.05],['clinic',24.5,85,-Math.PI/2,0],['dock',32,-85,-.45,0]]){
    await page.evaluate(({x,z,yaw,pitch})=>{const d=window.__PINK_M02.debug;d.god();d.clear();d.teleport(x,z);d.look(yaw,pitch);},{x,z,yaw,pitch});
    await page.waitForTimeout(1000);
    await page.screenshot({path:out+'/'+phase+'-'+name+'.png',timeout:30000});
   }
   if(errors.length)throw Error(errors.join('; '));
   results.push({phase,passed:true,backend:snapshot.backend,dressing:snapshot.dressing,cc0:snapshot.cc0Assets});
  }catch(e){results.push({phase,passed:false,error:String(e),errors});console.error(e);}
  finally{await page.close();}
 }
}finally{await browser.close();await writeFile(out+'/manifest.json',JSON.stringify(results,null,2));}
if(results.some(r=>!r.passed))process.exitCode=1;
