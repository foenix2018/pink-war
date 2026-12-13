// Serve dist/ from the revision under inspection. This script instruments only
// the browser response, never the deployed entry point. Requires Playwright.
import {chromium} from 'playwright';
import {readFileSync,mkdirSync,writeFileSync} from 'node:fs';
import {join} from 'node:path';
import assert from 'node:assert/strict';

const views=JSON.parse(readFileSync(new URL('../docs/pink-wars/revue-refuge-objets/mesures.json',import.meta.url)));
const base=process.argv[2]||'http://127.0.0.1:4185/';
const output=process.argv[3]||'refuge-objects-check';
const only=process.argv[4]?.split(',');
mkdirSync(output,{recursive:true});
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try{
 const page=await browser.newPage({viewport:{width:960,height:540},deviceScaleFactor:1});
 const errors=[];
 page.on('pageerror',error=>errors.push(error.message));
 await page.route('**/planque.js*',async route=>{
  const response=await route.fetch();
  const driver=`
   window.readyToCapture=()=>ready;
   window.captureRoom=async({eye,target,deck,time})=>{
    setView('drone');
    drone.position.set(...eye);
    drone.lookAt(...target);
    drone.aspect=16/9;
    drone.updateProjectionMatrix();
    drone.updateMatrixWorld(true);
    camera=drone;
    clock=time;
    art.updateEnhancements(clock,{x:eye[0],z:eye[2],elevation:deck},profile.completed);
    renderer.frameBudget?.configure({adaptive:false});
    renderer.setPixelRatio(1);
    renderer.setSize(960,540,false);
    await renderRefuge();
    const {calls,triangles}=renderer.info.render;
    return {image:canvas.toDataURL(),calls,triangles,kit:art.enhancements()?.life};
   };
  `;
  const source=(await response.text()).replace('function frame(now){','function frame(now){return;')
    .replace('void boot()',driver+'void boot()');
  assert.ok(source.includes('window.captureRoom'));
  await route.fulfill({response,body:source});
 });
 await page.goto(new URL('/planque.html?renderer=webgl&quality=balanced&drone=1',base).href);
 await page.waitForFunction(()=>window.readyToCapture?.(),null,{timeout:300000});
 for(const view of [...views].sort((a,b)=>a.time-b.time)){
  if(only&&!only.includes(view.id))continue;
  const {image,...stats}=await page.evaluate(v=>window.captureRoom(v),view);
  assert.ok(stats.calls>0&&stats.triangles>0);
  writeFileSync(join(output,view.id+'.png'),Buffer.from(image.split(',')[1],'base64'));
  console.log(view.id,stats);
 }
 assert.deepEqual(errors,[]);
}finally{await browser.close();}
