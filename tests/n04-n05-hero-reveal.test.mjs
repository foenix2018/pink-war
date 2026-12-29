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
// N5 is intentionally kept at the independently approved Crue refonte; pose optimization is not installed there.
for(const [n,html] of [[4,'niveau4']])test('N'+n+' paused reveal preserves game clock, equipment, HUD and grounded pose',()=>{
 const s=src(html+'.js'),v=s.slice(s.indexOf('function changeView('),s.indexOf('function toggleLamp(')),u=s.slice(s.indexOf('function updateSoldier('),s.indexOf('function aimRay('));
 assert.match(v,/snapCamera\(\);[\s\S]*if\(prior!==view&&view==='third'&&!running(?:&&!endCine)?\)updateSoldier\(1\/60,false,false,false,false,true\)/);
 assert.doesNotMatch(v,/game\.step|game\.time\s*[+=]/);
 for(const a of ['model.setLevel(','model.gun.userData.setCombatState','campaignHeroMotion(game'])assert.ok(u.indexOf(a)<u.indexOf('heroPoseGate.sample'));
 assert.match(u,/heroPoseGate.sample\(\{view,tracked:!!xr\?\.active,visible:model.root.visible\}\)/);
 assert.match(u,/pausedPreview=suppressed&&!running/);assert.match(u,/ground:\(x,z,y\)=>game\.footGroundHeight\(x,z,y\)/);assert.match(u,/presentationSnap:travel.presentationSnap\|\|pose.snap\|\|pausedPreview/);
 assert.match(s,/playerRig=model;heroPoseGate.reset\(\)/);assert.match(s,/heroPose:heroPoseGate.stats\(\)/);assert.match(src(html+'.html'),/pose-v46/);
 const t=s.slice(s.indexOf('function gameTick('),s.indexOf('function updateHUD('));assert.match(t,/game\.step\(/);assert.match(t,/weapon\.userData\.setCombatState/);assert.match(t,/weapon\.userData\.animateHands/);assert.match(t,/updateHUD\(\)/);
});

test('N4 end scene keeps ownership of visible character and its own animation',()=>{
 const s=src('niveau4.js');assert.match(s,/if\(endCine\)try\{endCine.update\(dt\)/);assert.match(s,/hero:playerRig\?\.model\|\|null/);assert.match(s,/firstPerson:\[weapon\]/);assert.ok(src('end-cinematic.js').includes('hero.root.visible = true'));assert.ok(src('end-cinematic.js').includes('hero.animate?.(t, false'));
});
