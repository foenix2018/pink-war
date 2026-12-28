import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createM02bisMobility,updateM02bisMobility,mobilityCeiling,m02bisMoveClear,rehearsalSuit,xrCrouch,resetM02bisMobility} from '../dist/m02bis-mobility.js';
import {move} from '../dist/m02bis-world.js';
import {EXTENDED_JETPACK_SECONDS} from '../dist/armor-progression.js';
const fresh=()=>createM02bisMobility(), street={x:0,y:0,z:30};
const run=(a,p,seconds,opts,rate=120)=>{let peak=0;for(let i=0;i<Math.round(rate*seconds);i++){updateM02bisMobility(a,p,1/rate,opts);peak=Math.max(peak,a.elevation);}return peak;};
test('basic jump is ballistic and holding does not keep jumping, even at 15 fps',()=>{
 for(const rate of [15,30,60,120]){
  const a=fresh(),h=run(a,street,2,{jump:true},rate);
  assert.ok(h>1.31&&h<1.50);assert.equal(a.elevation,0);assert.ok(a.grounded);
 }
});
test('second impulse, thrust and posture respect suit tiers, finite duration and no crouched hop',()=>{
 const peaks=[];
 for(const suit of [1,2,3,6]){
  const a=fresh();
  run(a,street,.24,{jump:true,suit});run(a,street,.07,{suit});
  const kind=updateM02bisMobility(a,street,1/120,{jump:true,suit});
  assert.equal(kind,suit===1?null:'double');
  const h=run(a,street,1,{jump:true,suit});peaks.push(h);
  assert.equal(a.jetpackActive,suit>=3);
  assert.equal(a.jetpackDuration,suit===6?EXTENDED_JETPACK_SECONDS:0);
  run(a,street,suit===6?EXTENDED_JETPACK_SECONDS+8:4,{jump:true,suit});assert.ok(a.grounded&&!a.jetpackActive);
 }
 assert.ok(peaks[1]>peaks[0]+1);
 const a=fresh();updateM02bisMobility(a,street,.016,{crouchToggle:true,jumpPressed:true});
 assert.ok(a.crouched&&a.grounded);resetM02bisMobility(a);assert.ok(!a.crouched&&a.elevation===0);
});
test('low lintels and stairs constrain flight; neither a closed shutter nor the bridge rail can be vaulted',()=>{
 const a=fresh(),sas={x:43,z:92,y:0};
 assert.ok(run(a,sas,.3,{jump:true,suit:6})<.761);
 move(sas,-7,0,false,false,false,false,false,false,false,false,false,false,false,(x,z,y)=>m02bisMoveClear(a,0,x,z,y));
 assert.ok(sas.x>40.25);
 const below={x:0,z:-18,y:0},bridge={...below,y:12};
 assert.ok(mobilityCeiling(below.x,below.z,below.y,12)<12);
 assert.equal(mobilityCeiling(bridge.x,bridge.z,bridge.y,12),Infinity);
 resetM02bisMobility(a);run(a,bridge,.25,{jump:true,stage:12});
 const gates=[true,true,true,true,true,true,false,false,false,false,false];
 move(bridge,0,-8,...gates,(x,z,y)=>m02bisMoveClear(a,12,x,z,y));
 assert.equal(bridge.y,12);assert.ok(bridge.z> -19.4);
 move(below,0,.4,...gates,(x,z,y)=>m02bisMoveClear(a,12,x,z,y));assert.equal(below.y,0);
});
test('XR crouch has hysteresis; training suit requires explicit debug and is bounded',()=>{
 assert.equal(xrCrouch(false,1.08),true);assert.equal(xrCrouch(true,1.31),true);
 assert.equal(xrCrouch(true,1.43),false);assert.equal(xrCrouch(false,NaN),false);
 assert.equal(rehearsalSuit(new URLSearchParams('essai-tenue=6')),1);
 assert.equal(rehearsalSuit(new URLSearchParams('debug=1&essai-tenue=6')),6);
 assert.equal(rehearsalSuit(new URLSearchParams('debug=1&essai-tenue=23')),1);
});

test('Crouch while running slides with canonical cooldown but never goes through a closed gate',async()=>{
 const {recordM02bisTravel}=await import('../dist/m02bis-mobility.js');
 const a=fresh(),p={x:41,z:92,y:0};
 recordM02bisTravel(a,-.08,0,.02);
 updateM02bisMobility(a,p,.02,{crouchToggle:true,sprinting:true});
 assert.ok(a.sliding&&a.crouched&&a.slideTravel.x< -4);
 let contacted=false;
 for(let i=0;i<20&&a.sliding;i++){
  const ox=p.x;move(p,a.slideTravel.x*.03,0,false);
  recordM02bisTravel(a,p.x-ox,0,.03);
  contacted||=!a.sliding;
  updateM02bisMobility(a,p,.03);
 }
 assert.ok(contacted&&p.x>40.25&&!a.sliding&&a.slideCooldown>0);
 recordM02bisTravel(a,-.08,0,.02);
 updateM02bisMobility(a,p,.02,{crouchToggle:true,sprinting:true});
 assert.ok(a.crouched&&!a.sliding);
});

test('Tenue 2 rebounds off the market concrete, not the grille, rails or a small crate',async()=>{
 const {m02bisImpulse}=await import('../dist/m02bis-mobility.js');
 const press=(a,p,stage,suit=2)=>updateM02bisMobility(a,p,.02,{jumpPressed:true,stage,suit});
 const attempt=(p,stage,suit)=>{
  const a=fresh();press(a,p,stage,suit);updateM02bisMobility(a,p,.032,{stage,suit});
  const result=press(a,p,stage,suit);return {a,result};
 };
 const at={x:-29.36,z:90,y:0};
 let {a,result}=attempt(at,8,2);
 assert.equal(result,'wall');assert.ok(a.jumpImpulseX>6);assert.ok(!a.jetpackActive);
 assert.ok(m02bisImpulse(a,.03).x>.16);
 updateM02bisMobility(a,at,.01,{stage:8,suit:2});assert.equal(press(a,at,8),null);
 assert.equal(attempt(at,8,1).result,null);
 assert.equal(attempt({x:0,z:80.82,y:0},8,2).result,'double');
 assert.equal(attempt({x:3.74,z:89.41,y:0},8,2).result,'double');
 assert.equal(attempt({x:0,z:-17,y:12},12,2).result,'double');
});
