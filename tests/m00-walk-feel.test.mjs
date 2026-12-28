import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createPrequelCadence,prequelClock,prequelDamping,prequelViewSlices,prequelMove,prequelFloor,prequelStepLength} from '../dist/m00-walk-feel.js';
import {STAGES} from '../dist/m00-playable-state.js';
import {gamepadTravelMotion} from '../dist/gamepad-travel.js';
import {SURFACE_CLIPS} from '../dist/surface-steps.js';
const open={free:()=>true,updateDynamic(){}};
const nearly=(a,b,tol=1e-8)=>assert.ok(Math.abs(a-b)<tol,`${a} != ${b}`);
function walk(hz,{sprint=false,hero='ghju',adult=false,world=open,dx=0,dz=-1,seconds=4}={}){
 const p={x:0,z:0,yaw:0},cad=createPrequelCadence(),contacts=[];let elapsed=0;
 for(let i=0;i<seconds*hz;i++){const dt=prequelClock(1/hz);elapsed+=dt;const m=prequelMove(world,p,dt,dx,dz,sprint);const step=cad.advance(dt,{...m,hero,adult});if(step)contacts.push(step.foot);}
 return {p,steps:contacts.length,contacts,elapsed};
}
test('civilian walk, sprint and diagonal path use the campaign clock at 8, 10, 20, 60 and 120 fps',()=>{
 for(const sprint of [false,true])for(const hero of ['ghju','lylu'])for(const adult of [false,true])for(const diagonal of [false,true]){
  const args={sprint,hero,adult,dx:diagonal?1:0,dz:-1};const ref=walk(60,args);
  for(const hz of [8,10,20,120]){const r=walk(hz,args);nearly(r.elapsed,4);nearly(r.p.x,ref.p.x);nearly(r.p.z,ref.p.z);assert.equal(r.steps,ref.steps);assert.deepEqual(r.contacts,ref.contacts);}
  nearly(Math.hypot(ref.p.x,ref.p.z),4*(sprint?4.2:2.55));
 }
});
test('analog stick alone ramps walking to sprint without L3',()=>{
 const speeds=[.18,.4,.7,1].map(n=>{const m=gamepadTravelMotion(0,-n),p={x:0,z:0,yaw:0};return prequelMove(open,p,.125,m.x,m.z,false,m.runBlend).speed;});
 assert.equal(speeds[0],0);assert.ok(speeds[1]>0&&speeds[1]<2);assert.ok(speeds[2]>speeds[1]);nearly(speeds[3],4.2);
});
test('no teleport on background stall, no wall footsteps or catch-up burst, fractional contact distance retained',()=>{
 assert.equal(prequelClock(6),.125);assert.equal(prequelClock(-1),0);assert.equal(prequelClock(NaN),0);
 const wall={free:(x,z)=>z>=-.65,dynamicDepth:()=>0,updateDynamic(){}};
 const w=walk(10,{world:wall,seconds:10});assert.ok(w.p.z>=-.65);assert.ok(w.steps<=1);
 const c=createPrequelCadence();const a=prequelStepLength(2.55,'ghju',false);
 // Reuse leftover physical distance across contacts (old implementation discarded it).
 for(let i=0;i<3;i++)assert.equal(c.advance(.1,{distance:a*.26,speed:2.55,moving:true}),null);
 assert.equal(c.advance(.1,{distance:a*.26,speed:2.55,moving:true})?.foot,0);assert.ok(c.stats().phase>.039);
 c.reset();assert.equal(c.stats().phase,0);assert.equal(c.advance(.1,{distance:0,speed:0,moving:false}),null);
 assert.equal(c.advance(.1,{distance:9,speed:90,moving:true}),null);
});
test('companion and capsule easing is independent of render rate, simulation slices retain total time',()=>{
 for(const hz of [8,10,20,60,120]){let residual=1,sim=0;for(let i=0;i<hz;i++){const dt=1/hz;residual*=1-prequelDamping(.055,dt);const s=prequelViewSlices(dt);assert.ok(s.dt<=.05+1e-9);sim+=s.dt*s.count;}nearly(residual,Math.pow(.945,60));nearly(sim,1);}
});
test('surface classification follows authored lateral road and parquet/terrazzo rooms, using existing recorded sounds',()=>{
 for(const x of [-6.37,6.37,4,9])assert.equal(prequelFloor('city',{x}),'tarmac');
 for(const x of [0,2.1,10.2,-12])assert.equal(prequelFloor('city',{x}),'concrete');
 assert.equal(prequelFloor('apartment',{}),'wood');assert.equal(prequelFloor('lobby',{}),'stone');assert.equal(prequelFloor('capsules',{}),'tarmac');
 for(const space of new Set(STAGES.map(s=>s.space)))assert.ok(SURFACE_CLIPS[prequelFloor(space,{x:0})]?.length,space);
});
test('real entry uses one bounded frame clock, clears cadence on pauses/transfers and retains narrative and HUD entry',()=>{
 const s=readFileSync(new URL('../dist/m00-playable.js',import.meta.url),'utf8');
 for(const x of ['prequelClock((now-previous)/1000)','prequelMove(collision,p,dt','cadence.advance(dt,','prequelFloor(zone,p)','prequelViewSlices(elapsed)','cadence.reset();steps?.pause?.()','stepAction(dt);stepMotif();stepDialogue();stepQuiet();','hud.update(game','mountCombatHud(','action.cameraAligned'])assert.ok(s.includes(x),x);
 assert.doesNotMatch(s,/stepDistance=0|Math\.min\(\.05,Math\.max\(0,time-lastView\)\)/);
});
