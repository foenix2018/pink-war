// Browser fixture: actual shared production pause/menu/desktop-input modules,
// real DOM and controller polling. Only the unrelated music setting is inert
// (no audio files or 3D assets are loaded). A simulated standard gamepad
// supplies real button states to navigator.getGamepads, not direct callbacks.
const {chromium}=require('playwright');
const http=require('node:http'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.join(__dirname,'../dist');
const html='<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><body style="background:#111827;color:white"><div id="fixture-hud">HUD · GHJU/LYLU · Santé 100</div><script type="module">import {createPauseMenu} from "/fracture-menu.js";import {missionRestartURL} from "/mission-restart.js";window.calls={pause:0,resume:0,checkpoint:0,restart:[],view:0};localStorage.setItem("pink-wars-m19-citadel-v1-lylu",JSON.stringify({version:1,stage:4}));localStorage.setItem("fixture-suit","6");window.fixturePause=createPauseMenu({title:"19 · Débrancher un dieu",canOpen:()=>true,onPause:()=>calls.pause++,onResume:()=>calls.resume++,onCheckpoint:()=>calls.checkpoint++,onRestart:()=>calls.restart.push(missionRestartURL(location.href,"level")),view:{getView:()=>"fps",onSelect:()=>calls.view++,canChange:()=>true}});fixturePause.setVisible(true);fixturePause.show();window.fixtureReady=true;<\/script>';
const server=http.createServer((req,res)=>{
 let p=new URL(req.url,'http://localhost').pathname;
 if(p==='/niveau19.html'){res.setHeader('content-type','text/html');return res.end(html);}
 if(p==='/music-options.js'){res.setHeader('content-type','text/javascript');return res.end('export function createMusicControl(){return document.createElement("section");}');}
 if(!/^\/[A-Za-z0-9._-]+\.(?:js|css)$/.test(p)){res.statusCode=404;return res.end();}
 try{const b=fs.readFileSync(path.join(root,p.slice(1)));res.setHeader('content-type',p.endsWith('.css')?'text/css':'text/javascript');res.end(b);}catch{res.statusCode=404;res.end();}
});
(async()=>{
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));const port=server.address().port;
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
 let nativeDialogs=0;
 try{
  const page=await browser.newPage({viewport:{width:852,height:393},isMobile:true,hasTouch:true,deviceScaleFactor:1});
  page.on('dialog',d=>{nativeDialogs++;d.dismiss()});page.on('pageerror',e=>console.log('PAGE ERROR',e.message));
  await page.addInitScript(()=>{window.pad={id:'Wireless Controller',index:0,connected:true,mapping:'standard',axes:[0,0,0,0],buttons:Array.from({length:18},()=>({pressed:false,value:0,touched:false}))};Object.defineProperty(navigator,'getGamepads',{value:()=>[window.pad]});});
  await page.goto('http://127.0.0.1:'+port+'/niveau19.html?character=lylu&source=campaign&autostart=1&quality=high&creator=play&suit=6&renderer=webgl&resume=1');
  await page.waitForFunction(()=>window.fixtureReady&&window.__PW_MENU_PAD_NAV);await page.bringToFront();await page.waitForTimeout(150);
  const restart=page.locator('[data-pause-action=restart]'),prompt=page.locator('[data-pause-restart-confirm]'),cancel=page.locator('[data-pause-restart-cancel]'),accept=page.locator('[data-pause-restart-accept]');
  const state=()=>page.evaluate(()=>({calls:window.calls,open:document.querySelector('.fracture-pause').open,focused:document.activeElement?.textContent?.trim(),checkpoint:localStorage.getItem('pink-wars-m19-citadel-v1-lylu'),suit:localStorage.getItem('fixture-suit'),url:location.href}));
  const pad=async (i,pressed)=>page.evaluate(([i,pressed])=>{window.pad.buttons[i]={pressed,value:pressed?1:0,touched:pressed}},[i,pressed]);
  const press=async (i,hold=100)=>{await pad(i,true);await page.waitForTimeout(hold);await pad(i,false);await page.waitForTimeout(130)};
  const open=async()=>{await restart.focus();await press(5,350);await prompt.waitFor({state:'visible'});assert.equal((await state()).focused,'Annuler');};
  await open();assert.equal((await state()).calls.restart.length,0);assert.equal(nativeDialogs,0);console.log('R1 held: prompt opens once, Annuler focused',await state());
  await press(1);await prompt.waitFor({state:'hidden'});assert.equal((await state()).open,true);assert.equal((await state()).calls.resume,0);console.log('Rond cancels, pause remains open');
  await open();await press(9);await prompt.waitFor({state:'hidden'});assert.equal((await state()).open,true);console.log('Options cancels, pause remains open');
  await open();await page.keyboard.press('Escape');await prompt.waitFor({state:'hidden'});assert.equal((await state()).open,true);console.log('Escape cancels, pause remains open');
  await open();await press(3);assert.equal(await prompt.isVisible(),true);assert.equal((await state()).calls.view,0);console.log('Triangle does not change view during confirmation');
  await press(13);assert.equal((await state()).focused,'Recommencer le niveau');await press(5,350);await prompt.waitFor({state:'hidden'});let s=await state();
  assert.equal(s.calls.restart.length,1);const u=new URL(s.calls.restart[0]);assert.equal(u.searchParams.get('resume'),'0');assert.equal(u.searchParams.get('pause-restart'),'level');for(const k of ['character','quality','suit','renderer','source'])assert.equal(u.searchParams.get(k),new URL(s.url).searchParams.get(k));
  assert.equal(s.checkpoint,'{"version":1,"stage":4}');assert.equal(s.suit,'6');assert.equal(s.calls.resume,0);console.log('D-pad down + R1 held confirms exactly once; hero/gear/quality/checkpoint preserved',s);
  await restart.tap();await prompt.waitFor({state:'visible'});await cancel.tap();await prompt.waitFor({state:'hidden'});assert.equal((await state()).calls.restart.length,1);console.log('Touch restart + cancel works on iPhone landscape viewport');
  await restart.tap();await prompt.waitFor({state:'visible'});if(process.env.PW_SCREENSHOT)await page.screenshot({path:process.env.PW_SCREENSHOT});
  await accept.tap();await prompt.waitFor({state:'hidden'});assert.equal((await state()).calls.restart.length,2);
  await page.locator('[data-pause-action=checkpoint]').tap();s=await state();assert.equal(s.calls.checkpoint,1);assert.equal(s.open,false);assert.equal(nativeDialogs,0);console.log('Touch confirmation and direct checkpoint action succeeded; no browser confirmation, all tests passed');
 }finally{await browser.close();server.close();}
})().catch(error=>{console.error(error);server.close();process.exitCode=1;});
