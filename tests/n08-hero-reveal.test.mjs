import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createCampaignHeroPoseGate} from '../dist/campaign-hero-pose-gate.js';
const src=p=>readFileSync(new URL('../dist/'+p,import.meta.url),'utf8');
test('N08 first visible third-person frame refreshes previously concealed pose, never delays tracked XR',()=>{
 const gate=createCampaignHeroPoseGate();assert.deepEqual(gate.sample({view:'third',visible:true}),{evaluate:true,snap:false});
 for(let i=0;i<200;i++)assert.deepEqual(gate.sample({view:'fps',visible:false}),{evaluate:false,snap:false});
 assert.deepEqual(gate.sample({view:'third',visible:true}),{evaluate:true,snap:true});assert.deepEqual(gate.sample({view:'third',visible:true}),{evaluate:true,snap:false});
 gate.sample({view:'fps',visible:false});assert.deepEqual(gate.sample({view:'fps',visible:false,tracked:true}),{evaluate:true,snap:true});
 gate.sample({view:'fps',visible:false});gate.reset();assert.deepEqual(gate.sample({view:'third',visible:true}),{evaluate:true,snap:false});
});
test('N08 paused view reveal snaps the real rig and exact ground contacts before resuming the game',()=>{
 const s=src('niveau8.js'),v=s.slice(s.indexOf('function changeView('),s.indexOf('function toggleLamp(')),u=s.slice(s.indexOf('function updateSoldier('),s.indexOf('function aimRay('));
 assert.match(v,/snapCamera\(\);[\s\S]*if\(prior!==view&&view==='third'&&!running\)updateSoldier\(1\/60,false,false,false,false,true\)/);
 assert.doesNotMatch(v,/game\.step|game\.time\s*[+=]/);assert.ok(u.indexOf('model.setLevel(')<u.indexOf('heroPoseGate.sample'));assert.ok(u.indexOf('model.gun.userData.setCombatState')<u.indexOf('heroPoseGate.sample'));
 assert.ok(u.indexOf('campaignHeroMotion(game')<u.indexOf('heroPoseGate.sample'));assert.match(u,/heroPoseGate.sample\(\{view,tracked:!!xr\?\.active,visible:model.root.visible\}\)/);
 assert.match(u,/previewGround=pausedPreview&&view==='third'&&!xr\?\.active\?\{ground:\(x,z,y\)=>game\.footGroundHeight\(x,z,y\)\}/);assert.match(u,/presentationSnap:travel.presentationSnap\|\|pose.snap\|\|pausedPreview/);
 assert.match(u,/pausedPreview=suppressed&&!running&&!watchControls.climbing/);assert.match(s,/playerRig=model;heroPoseGate.reset\(\)/);assert.match(s,/heroPose:heroPoseGate.stats\(\)/);assert.match(src('niveau8.html'),/hero-reveal-v43/);
 const t=s.slice(s.indexOf('function gameTick('),s.indexOf('const armorTouch='));assert.match(t,/game\.step\(/);assert.match(t,/weapon\.userData\.setCombatState/);assert.match(t,/weapon\.userData\.animateHands/);assert.match(t,/updateHUD\(\)/);
});
