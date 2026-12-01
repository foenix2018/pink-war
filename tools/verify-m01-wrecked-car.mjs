import {chromium} from 'playwright';
import {mkdir,writeFile} from 'node:fs/promises';
const out='m01-car-preview';await mkdir(out,{recursive:true});
const browser=await chromium.launch({headless:true,args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required']});
const results=[];
try{
 for(const quality of ['performance','ultra']){
  const page=await browser.newPage({viewport:{width:1140,height:705},deviceScaleFactor:1});
  const errors=[];page.on('pageerror',e=>errors.push(String(e)));
  try{
   const url=new URL('http://127.0.0.1:4173/vesper-level1-v7.html');
   for(const [k,v] of Object.entries({debug:'1',renderer:'webgl',quality,character:'ghju',view:'fps',source:'campaign',autostart:'1',prologue:'done'}))url.searchParams.set(k,v);
   await page.goto(url.href,{waitUntil:'domcontentloaded',timeout:90000});
   await page.waitForFunction(()=>window.__PINK_VESPER?.snapshot?.()?.ready===true,{},{timeout:180000});
   const start=page.locator('#start');if(await start.isVisible()&&await start.isEnabled())await start.click({timeout:5000});
   await page.waitForFunction(()=>window.__PINK_VESPER?.snapshot?.()?.extension?.art?.cc0Car==='loaded',{},{timeout:90000});
   await page.evaluate(()=>{const d=window.__PINK_VESPER.debug;d.god();d.clear();d.teleport(-91,46);d.face(0);});
   await page.waitForTimeout(1500);
   const s=await page.evaluate(()=>window.__PINK_VESPER.snapshot());
   await page.locator('canvas#view').screenshot({path:out+'/'+quality+'.png',timeout:30000});
   if(errors.length)throw Error(errors.join('; '));
   results.push({quality,backend:s.backend,car:s.extension.art.cc0Car,position:s.position,passed:true});
  }catch(e){results.push({quality,error:String(e),errors,passed:false});await page.screenshot({path:out+'/'+quality+'-error.png'}).catch(()=>{});}
  finally{await page.close();}
 }
}finally{await browser.close();await writeFile(out+'/manifest.json',JSON.stringify(results,null,2));}
if(results.some(r=>!r.passed))process.exitCode=1;
