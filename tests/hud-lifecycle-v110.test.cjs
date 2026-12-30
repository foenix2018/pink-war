const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const {spawn}=require('node:child_process');
const {once}=require('node:events');
const path=require('node:path');
(async()=>{
const port=18510,server=spawn('python3',['-m','http.server',String(port),'--bind','127.0.0.1','--directory',path.join(__dirname,'..')],{stdio:'ignore'});let browser;
try{
 for(let i=0;i<50;i++){try{await fetch(`http://127.0.0.1:${port}/tests/fixtures/hud-lifecycle-v110.html`);break;}catch{await new Promise(r=>setTimeout(r,100));}}
 browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',headless:true,args:['--no-sandbox']});
 for (const viewport of [{width:852,height:393},{width:393,height:852}]){
  const page=await browser.newPage({viewport,deviceScaleFactor:3,isMobile:true,hasTouch:true});let errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('requestfailed',r=>console.log('request failed:',r.url(),r.failure()));
  await page.goto(`http://127.0.0.1:${port}/tests/fixtures/hud-lifecycle-v110.html`);await page.waitForFunction(()=>!!window.hudHarness,null,{timeout:20000});
  const result=await page.evaluate(()=>{
   const {mountCombatHud,getActiveCombatHud,WEAPONS,starterWeaponIndex,routeControllerEdges}=window.hudHarness;
   const checks=[];function check(v,label){if(!v)throw Error(label);checks.push(label);}
   for(let cycle=0;cycle<6;cycle++){
    const hero=cycle%2?'lylu':'ghju',weaponIndex=starterWeaponIndex(hero),calls=[];
    const game={state:'playing',characterId:hero,player:{hp:72,shield:31,x:0,z:0,crouched:false},shieldCapacity:60,charges:2,ammo:WEAPONS.map(w=>w.capacity),weaponIndex,ownedWeapons:new Set([0,1,6,7,8]),reloadRemaining:0,get weapon(){return WEAPONS[this.weaponIndex]},selectWeapon(i){this.weaponIndex=i;return true;}};
    const hud=mountCombatHud({characterId:hero,onAction:kind=>calls.push(kind)});
    check(getActiveCombatHud()===hud,'active HUD '+cycle);
    check(document.querySelectorAll('.pw-hud').length===1,'one HUD '+cycle);
    check(hud.root.contains(document.querySelector('#fire-button')),'engine fire docked '+cycle);
    const snapshot=hud.update(game);check(snapshot.hp===72&&snapshot.shield===31&&snapshot.ammo===game.ammo[weaponIndex],'vitals/ammo '+cycle);
    check(hud.root.dataset.hero===hero,'hero '+cycle);
    hud.setObjective({label:'MISSION 09',detail:'Test'});hud.setContext('Ouvrir');check(!hud.root.querySelector('.pw-hud-context').hidden,'interaction '+cycle);
    hud.root.querySelector('.pw-hud-context').click();check(calls.at(-1)==='interact','interaction handler '+cycle);
    hud.setGearOpen(true);check(hud.isOpen,'equipment '+cycle);hud.setGearOpen(false);
    check(routeControllerEdges(new Set(['journal']))===true,'journal '+cycle);
    hud.dispose();hud.dispose();
    check(getActiveCombatHud()===null,'active HUD cleared '+cycle);
    check(document.querySelectorAll('.pw-hud').length===0,'root removed '+cycle);
    check(!document.body.classList.contains('pw-unified-hud'),'legacy HUD restored '+cycle);
    check(document.querySelector('#engine-controls #fire-button').nextElementSibling.id==='sentinel','engine fire restored '+cycle);
    check(routeControllerEdges(new Set(['journal']))===false,'journal route released '+cycle);
    document.querySelector('#fire-button').click();check(window.hudHarness.fireClicks===cycle+1,'engine fire listener preserved '+cycle);
   }
   return checks;
  });
  assert.deepEqual(errors,[]);console.log(`${viewport.width}x${viewport.height}: ${result.length} checks passed`);await page.close();
 }
}finally{await browser?.close();server.kill();}
})().catch(err=>{console.error(err);process.exitCode=1;});
