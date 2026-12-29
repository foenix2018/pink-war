import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createCampaignHeroPoseGate} from '../dist/campaign-hero-pose-gate.js';
import {createN17HeroPoseGate} from '../dist/n17-performance-budget.js';
const source=p=>readFileSync(new URL('../dist/'+p,import.meta.url),'utf8');

test('N17 and N18 use the same presentation gate, with state isolated per rig',()=>{
 const n17=createN17HeroPoseGate(),n18=createCampaignHeroPoseGate();
 for(let i=0;i<60;i++)assert.deepEqual(n18.sample({view:'fps',visible:false}),{evaluate:false,snap:false});
 assert.deepEqual(n17.stats(),{hidden:false,skipped:0,evaluated:0,resumed:0});
 assert.deepEqual(n18.sample({view:'third',visible:true}),{evaluate:true,snap:true});
 assert.deepEqual(n18.sample({view:'third',visible:true}),{evaluate:true,snap:false});
 assert.deepEqual(n18.sample({view:'fps',visible:false,tracked:true}),{evaluate:true,snap:false});
 assert.deepEqual(n18.sample({view:'fps',visible:true}),{evaluate:true,snap:false});
});

test('both entrypoints preserve equipment, committed movement and tracked VR, and reset pose before pause auto-resume',()=>{
 for(const level of [17,18]){
  const s=source('niveau'+level+'.js'),start=s.indexOf('function updateSoldier('),end=s.indexOf('function aimRay(',start),update=s.slice(start,end);
  assert.ok(update.indexOf('model.setLevel(')<update.indexOf('heroPoseGate.sample'),String(level));
  assert.ok(update.indexOf('model.gun.userData.setCombatState')<update.indexOf('heroPoseGate.sample'));
  assert.ok(update.indexOf('campaignHeroMotion(game')<update.indexOf('heroPoseGate.sample'));
  assert.match(update,/heroPoseGate\.sample\(\{view,tracked:!!xr\?\.active,visible:model\.root\.visible\}\)/);
  assert.ok(update.indexOf('if(!pose.evaluate)return;')<update.indexOf('model.animate('));
  assert.match(update,/presentationSnap:travel\.presentationSnap\|\|pose\.snap/);
  const view=s.slice(s.indexOf('function changeView('),s.indexOf('function toggleLamp('));
  assert.match(view,/snapCamera\(\);[\s\S]*if\(prior!==view&&view==='third'&&!running\)updateSoldier\(1\/60,false,false,false,false,true\)/);
  assert.match(s,/playerRig=model;heroPoseGate\.reset\(\)/);
  assert.match(source('niveau'+level+'.html'),/motion-committed-1-pose-v(?:29|30)/);
 }
});
