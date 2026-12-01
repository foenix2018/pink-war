import {chromium} from 'playwright';
import {mkdir,writeFile} from 'node:fs/promises';
const out='m02-comparison';await mkdir(out,{recursive:true});
const browser=await chromium.launch({headless:true,args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required']});
const results=[];
try{
 for(const [phase,port] of [['before',4174],['after',4173]]){
  const page=await browser.newPage({viewport:{width:800,height:500},deviceScaleFactor:1});
  const errors=[];page.on('pageerror',e=>errors.push(String(e)));
  try{
   // Instrument identical baseline/current modules only in the QA browser. Render the real scene directly, not a compositor screenshot.
   await page.route('**/level2-test.js?*',async route=>{
    const response=await route.fetch(),source=await response.text();
    const hook=`\nwindow.__M02_QA_CAPTURE=async (pos,target)=>{const deadline=performance.now()+60000;while(framePending&&performance.now()<deadline)await new Promise(r=>setTimeout(r,25));if(framePending||!renderer.isWebGLRenderer)throw Error('WebGL renderer unavailable/busy');framePending=true;const p=camera.position.clone(),q=camera.quaternion.clone();try{camera.position.set(...pos);camera.lookAt(...target);camera.updateMatrixWorld(true);renderer.render(scene,camera);return renderer.domElement.toDataURL('image/png');}finally{camera.position.copy(p);camera.quaternion.copy(q);framePending=false;}};\n`;
    await route.fulfill({response,body:source+hook});
   });
   const url=new URL('http://127.0.0.1:'+port+'/level2-test.html');
   for(const [k,v] of Object.entries({debug:'1',renderer:'webgl',quality:'low',character:'ghju',view:'fps',source:'campaign',autostart:'1'}))url.searchParams.set(k,v);
   await page.goto(url.href,{waitUntil:'domcontentloaded',timeout:90000});
   await page.waitForFunction(()=>window.__PINK_M02?.snapshot?.()?.running===true,{},{timeout:180000});
   await page.waitForFunction(()=>{const s=window.__PINK_M02?.snapshot?.();return s?.cc0Assets&&s.cc0Assets.loaded+s.cc0Assets.failed===s.cc0Assets.requested&&s?.dressing?.cc0Interior&&s.dressing.cc0Interior.loaded+s.dressing.cc0Interior.failed===s.dressing.cc0Interior.requested;},{},{timeout:90000});
   const snapshot=await page.evaluate(()=>window.__PINK_M02.snapshot());
   if(snapshot.cc0Assets.failed||snapshot.dressing.cc0Interior.failed)throw Error('GLB load failed');
   if(phase==='after'&&!(snapshot.dressing.marketCanopies>=8&&snapshot.dressing.clinic?.cabinets>=1&&snapshot.dressing.detailedCargoContainers>=1&&snapshot.architecture?.shopShutters>=4))throw Error('Missing dressed geometry: '+JSON.stringify({dressing:snapshot.dressing,architecture:snapshot.architecture}));
   for(const [name,pos,target] of [['market',[-21,1.9,88],[-24,1.6,84]],['tent',[-23,1.8,92.8],[-26,1,95.4]],['clinic',[24.5,1.7,85],[27.4,1.2,85]],['dock',[32,1.9,-89],[35,1.4,-85]],['shutter',[-9,1.7,26.4],[-12.2,1.5,26.4]],['phone',[-5,1.7,60],[-8.8,1.5,60]]]){
    await page.evaluate(({pos})=>{const d=window.__PINK_M02.debug;d.god();d.clear();d.teleport(pos[0],pos[2]);},{pos});
    await page.waitForTimeout(700);
    const png=await page.evaluate(({pos,target})=>window.__M02_QA_CAPTURE(pos,target),{pos,target});
    if(!png.startsWith('data:image/png;base64,')||png.length<4000)throw Error('Invalid frame '+name);
    await writeFile(out+'/'+phase+'-'+name+'.png',Buffer.from(png.split(',')[1],'base64'));
   }
   if(errors.length)throw Error(errors.join('; '));
   results.push({phase,passed:true,backend:snapshot.backend,dressing:snapshot.dressing,cc0:snapshot.cc0Assets});
  }catch(e){results.push({phase,passed:false,error:String(e),errors});console.error(e);}
  finally{await page.close();}
 }
}finally{await browser.close();await writeFile(out+'/manifest.json',JSON.stringify(results,null,2));}
if(results.some(r=>!r.passed))process.exitCode=1;
