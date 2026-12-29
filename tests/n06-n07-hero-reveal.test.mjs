import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createCampaignHeroPoseGate} from '../dist/campaign-hero-pose-gate.js';
const src=p=>readFileSync(new URL('../dist/'+p,import.meta.url),'utf8');
test('hidden FPS body skips only pose evaluation, with exact first revealed frame and XR kept live',()=>{
 const gate=createCampaignHeroPoseGate();
 assert.deepEqual(gate.sample({view:'third',visible:true}),{evaluate:true,snap:false});
 for(let i=0;i<200;i++)assert.deepEqual(gate.sample({view:'fps',visible:false}),{evaluate:false,snap:false});
 assert.deepEqual(gate.sample({view:'third',visible:true}),{evaluate:true,snap:true});
 assert.deepEqual(gate.sample({view:'third',visible:true}),{evaluate:true,snap:false});
 gate.sample({view:'fps',visible:false});assert.deepEqual(gate.sample({view:'fps',visible:false,tracked:true}),{evaluate:true,snap:true});
});
for(const [n,html] of [[6,'niveau6'],[7,'foret']])test('N'+n+' paused reveal preserves game clock, equipment, HUD and grounded pose',()=>{
 const s=src('niveau'+n+'.js'),v=s.slice(s.indexOf('function changeView('),s.indexOf('function toggleLamp(')),u=s.slice(s.indexOf('function updateSoldier('),s.indexOf('function aimRay('));
 assert.match(v,/snapCamera\(\);[\s\S]*if\(prior!==view&&view==='third'&&!running\)updateSoldier\(1\/60,false,false,false,false,true\)/);
 assert.doesNotMatch(v,/game\.step|game\.time\s*[+=]/);
 for(const a of ['model.setLevel(','model.gun.userData.setCombatState','campaignHeroMotion(game'])assert.ok(u.indexOf(a)<u.indexOf('heroPoseGate.sample'));
 assert.match(u,/heroPoseGate.sample\(\{view,tracked:!!xr\?\.active,visible:model.root.visible\}\)/);
 assert.match(u,/pausedPreview=suppressed&&!running/);assert.match(u,/ground:\(x,z,y\)=>game\.footGroundHeight\(x,z,y\)/);assert.match(u,/presentationSnap:travel.presentationSnap\|\|pose.snap\|\|pausedPreview/);
 assert.match(s,/playerRig=model;heroPoseGate.reset\(\)/);assert.match(s,/heroPose:heroPoseGate.stats\(\)/);assert.match(src(html+'.html'),/pose-v45/);
 const t=s.slice(s.indexOf('function gameTick('),s.indexOf('function updateHUD('));assert.match(t,/game\.step\(/);assert.match(t,/weapon\.userData\.setCombatState/);assert.match(t,/weapon\.userData\.animateHands/);assert.match(t,/updateHUD\(\)/);
});
