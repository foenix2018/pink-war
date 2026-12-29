import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createCampaignHeroPoseGate} from '../dist/campaign-hero-pose-gate.js';
const source=p=>readFileSync(new URL('../dist/'+p,import.meta.url),'utf8');
test('N14 suppresses only hidden nontracked first-person presentation, not XR or 3P',()=>{
 const gate=createCampaignHeroPoseGate();
 for(let i=0;i<120;i++)assert.equal(gate.sample({view:'fps',visible:false}).evaluate,false);
 assert.equal(gate.sample({view:'third',visible:true}).snap,true);
 assert.equal(gate.sample({view:'third',visible:true}).snap,false);
 assert.equal(gate.sample({view:'fps',visible:false,tracked:true}).evaluate,true);
 assert.equal(gate.sample({view:'fps',visible:true}).evaluate,true);
});
test('N14 preserves equipment, native movement and paused third-person reveal',()=>{
 const s=source('niveau14.js'),start=s.indexOf('function updateSoldier('),end=s.indexOf('function aimRay(',start),update=s.slice(start,end);
 assert.ok(update.indexOf('model.setLevel(')<update.indexOf('heroPoseGate.sample'));
 assert.ok(update.indexOf('model.gun.userData.setCombatState')<update.indexOf('heroPoseGate.sample'));
 assert.ok(update.indexOf('campaignHeroMotion(game')<update.indexOf('heroPoseGate.sample'));
 assert.match(update,/heroPoseGate\.sample\(\{view,tracked:!!xr\?\.active,visible:model\.root\.visible\}\)/);
 assert.ok(update.indexOf('if(!pose.evaluate)return;')<update.indexOf('model.animate('));
 assert.match(update,/presentationSnap:travel\.presentationSnap\|\|pose\.snap/);
 const view=s.slice(s.indexOf('function changeView('),s.indexOf('function toggleLamp('));
 assert.match(view,/snapCamera\(\);[\s\S]*if\(prior!==view&&view==='third'&&!running\)updateSoldier\(1\/60,false,false,false,false,true\)/);
 assert.match(s,/playerRig=model;heroPoseGate\.reset\(\)/);
 assert.match(source('niveau14.html'),/hero-pose-v36/);
 const tick=s.slice(s.indexOf('function gameTick('),s.indexOf('const armorTouch='));
 assert.match(tick,/game\.step\(/);assert.match(tick,/weapon\.userData\.setCombatState/);assert.match(tick,/weapon\.userData\.animateHands/);assert.match(tick,/updateHUD\(\)/);
});
