import {chromium} from 'playwright';
import {mkdir,writeFile} from 'node:fs/promises';
const [before,after,nArg,out='captures']=process.argv.slice(2),n=Number(nArg);
if(!before||!after||!n)throw Error('Usage: beforeURL afterURL chapter output');
const key=String(n).padStart(2,'0'),layout=n===5?'ligne9-layout.js':'m'+key+'-layout.js',pageName=n===5?'ligne9.html':'niveau'+n+'.html',hook=n===5?'__PINK_LIGNE9':'__PINK_M'+key;
const browser=await chromium.launch({headless:true,args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required']});
await mkdir(out,{recursive:true});
const entries=[];let views=[];
const preferred={4:'hangar',5:'halles',6:'coulee',7:'cour',8:'archives',9:'research',10:'laboratoires',11:'civils',12:'civils',13:'verite'};
try{
 // Discover actual candidate room and camera from the after-layout, not an invented reference image.
 const ctx=await browser.newContext({viewport:{width:1280,height:720},deviceScaleFactor:1});
 try{
  const p=await ctx.newPage();await p.goto(new URL(pageName,after).href,{waitUntil:'domcontentloaded',timeout:90000});
  views=await p.evaluate(async({layout,n,preferred})=>{
   const L=await import('./'+layout),P=n===13?L.chapterSpaces():L.midChapterSpaces();
   const rooms=[...P.shelters,...P.rooms].filter(s=>s.room===preferred);
   const target=n===13?rooms.at(-1):rooms[0];
   if(!target)throw Error('No verified room candidate in '+preferred);
   const door=P.doors.find(d=>d.id===target.id+'-door'),dx=target.x-door.x,dz=target.z-door.z,len=Math.hypot(dx,dz),ux=dx/len,uz=dz/len;
   const cols=L.buildCollisions({open:(L.DOORS||[]).map(d=>d.id)}),t=L.createTraversal();
   const free=(x,z)=>Math.abs(t.height(x,z,0,target.y+.6)-target.y)<.30&&!cols.some(c=>c.y<target.y+1.8&&c.y+c.height>target.y+.12&&Math.abs(c.x-x)<c.hx+.55&&Math.abs(c.z-z)<c.hz+.55);
   const d=[3.2,2.4,1.8,1.25].find(d=>free(door.x-ux*d,door.z-uz*d));
   if(d===undefined)throw Error('No camera clearance: '+target.id);
   return [{id:target.id,title:target.title,x:door.x-ux*d,z:door.z-uz*d,y:target.y,yaw:Math.atan2(-ux,-uz),pitch:0}];
  },{layout,n,preferred:preferred[n]});
 }finally{await ctx.close();}
 for(const [label,base] of [['avant',before],['apres',after]]){
  const ctx=await browser.newContext({viewport:{width:1280,height:720},deviceScaleFactor:1}),page=await ctx.newPage(),errors=[];
  page.on('pageerror',e=>errors.push(String(e)));
  try{
   const url=new URL(pageName,base);for(const [k,v] of Object.entries({debug:'1',renderer:'webgl',quality:'normal',character:'ghju',view:'fps',source:'campaign',autostart:'1'}))url.searchParams.set(k,v);
   await page.goto(url.href,{waitUntil:'domcontentloaded',timeout:90000});await page.waitForFunction(h=>!!window[h]?.debug,hook,{timeout:150000});
   const start=page.locator('#start');if(await start.isVisible()&&await start.isEnabled())await start.click({timeout:5000});
   await page.waitForFunction(h=>window[h]?.snapshot?.()?.running===true,hook,{timeout:150000});
   for(const v of views){
    await page.evaluate(({h,v})=>{const d=window[h].debug;d.god?.();d.clear?.();d.teleport(v.x,v.z);d.look(v.yaw,v.pitch);},{h:hook,v});
    await page.waitForTimeout(5000);
    const snap=await page.evaluate(h=>window[h].snapshot(),hook);
    if(!snap.running||Math.hypot((snap.position?.x??Infinity)-v.x,(snap.position?.z??Infinity)-v.z)>.65)throw Error('Game camera moved from paired position');
    if(!(snap.render?.calls>0||snap.render?.drawCalls>0||snap.render?.triangles>0))throw Error('No actual rendered game frame');
    if(errors.length)throw Error('Game runtime errors: '+errors.join('; '));
    const filename='m'+key+'-'+v.id+'-'+label+'.png';await page.locator('canvas').first().screenshot({path:out+'/'+filename,timeout:30000});
    entries.push({chapter:n,label,filename,camera:v,backend:snap.backend,render:snap.render,errors});
   }
  }catch(e){entries.push({chapter:n,label,error:String(e),errors});}
  finally{await ctx.close();}
 }
} catch(e){entries.push({chapter:n,error:String(e)});}
finally{await browser.close();await writeFile(out+'/manifest.json',JSON.stringify({chapter:n,base:process.env.PW_BEFORE_SHA,after:process.env.GITHUB_SHA,entries},null,2));}
if(entries.length!==2||entries.some(e=>e.error))process.exitCode=1;
