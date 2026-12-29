import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {frameDelta} from '../dist/frame-timing.js';
import {START,move} from '../dist/m02bis-world.js';
import {createM02bisMobility,updateM02bisMobility,recordM02bisTravel,m02bisMoveClear,m02bisImpulse} from '../dist/m02bis-mobility.js';
import {playerTravelSpeed,travelScale} from '../dist/locomotion.js';
import {createM02bisPad} from '../dist/m02bis-gamepad.js';
import {createTouchOrbit,TOUCH_LOOK_HOLD} from '../dist/touch-orbit.js';
const rates=[8,10,15,30,60,120],open=Array(11).fill(true),closed=Array(11).fill(false);
const src=name=>readFileSync(new URL('../dist/'+name,import.meta.url),'utf8');

test('both chapter 2 entry points use the bounded shared clock; XR remains conservative',()=>{
 const s=src('m02bis-play.js');
 assert.match(s,/const dt=time\?frameDelta\(\(now-time\)\/1000,!!xr\?\.active\):0;time=now/);
 assert.equal(frameDelta(.1),.1);assert.equal(frameDelta(4),.125);assert.equal(frameDelta(.1,true),.04);
 assert.equal(frameDelta(NaN),0);
 for(const html of ['niveau2.html','niveau2bis.html'])assert.match(src(html),/m02bis-play\.js\?v=[^"]*horloge-1/);
 assert.match(s,/m02bis-mobility\.js\?v=[^']*horloge-1/);
});

function walk(hz,{capped=false,gate=true,analog=false}={}){
 const p={...START,y:0},a=createM02bisMobility();
 const device={index:0,id:'DualShock 4',mapping:'standard',connected:true,axes:[0,-.8,0,0],buttons:Array.from({length:17},()=>({pressed:false,value:0}))},pad=createM02bisPad();
 const hold=device.axes[1];device.axes[1]=0;pad.poll(device);device.axes[1]=hold;
 let time=0;
 for(let i=0;i<2*hz;i++){
  const dt=capped?Math.min(.066,1/hz):frameDelta(1/hz);
  const c=pad.poll(device,{dt});
  const z=analog?c.move.z:-1;
  if(analog)assert.ok(z<-.5,'a primed analog stick actually moves');
  updateM02bisMobility(a,p,dt);
  const v=playerTravelSpeed({runBlend:analog?c.move.runBlend:0})*travelScale({gamepad:analog});
  const old=p.x;
  move(p,z*v*dt,0,...(gate?open:closed),(x,z,y)=>m02bisMoveClear(a,0,x,z,y));
  recordM02bisTravel(a,p.x-old,0,dt);
  time+=dt;
 }
 return {distance:START.x-p.x,time,elapsed:a.elapsed};
}
test('real N2 walk, analog control and clock do not slow at 8–120 FPS',()=>{
 for(const analog of [false,true]){
  const ref=walk(60,{analog});
  for(const hz of rates){
   const a=walk(hz,{analog});
   assert.ok(Math.abs(a.distance-ref.distance)<.015,JSON.stringify({hz,analog,a,ref}));
   assert.ok(Math.abs(a.time-2)<1e-8);
   assert.ok(Math.abs(a.elapsed-2)<1e-8);
  }
  console.log(analog?'analog':'keyboard',JSON.stringify(Object.fromEntries(rates.map(hz=>[hz,walk(hz,{analog}).distance]))));
 }
 console.log('legacy 8/10 fps distance',walk(8,{capped:true}).distance,walk(10,{capped:true}).distance);
 assert.ok(walk(8,{capped:true}).distance<walk(60).distance*.6);
 for(const hz of rates)assert.ok(walk(hz,{gate:false}).distance<2.75,'closed gate crossed');
});

test('same airborne trajectory and second impulse at 8–120 FPS, with one held press and no repeated jump',()=>{
 const simulate=hz=>{
  const a=createM02bisMobility(),p={x:0,z:30,y:0};let jumps=0,atHalf=0,atOne=0;
  for(let i=0;i<2*hz;i++){
   const result=updateM02bisMobility(a,p,frameDelta(1/hz),{jump:true,suit:1});
   jumps+=result==='ground';if(i===Math.round(hz/2)-1)atHalf=a.elevation;if(i===hz-1)atOne=a.elevation;
  }
  assert.equal(jumps,1);assert.ok(a.grounded);assert.equal(a.elevation,0);
  return {atHalf,atOne};
 };
 const ref=simulate(60);
 for(const hz of rates){const a=simulate(hz);assert.ok(Math.abs(a.atHalf-ref.atHalf)<.14,JSON.stringify({hz,a,ref}));assert.equal(a.atOne,0);}
 const p={x:0,z:30,y:0};
 for(const hz of rates){
  const a=createM02bisMobility();
  // Press, release and repress on frame boundaries; only two impulses possible.
  const kinds=[];
  for(let i=0;i<hz*5;i++){
   const jump=i<Math.round(hz*.25)||i>=Math.round(hz*.5);
   const k=updateM02bisMobility(a,p,frameDelta(1/hz),{jump,suit:3});
   if(k)kinds.push(k);
  }
  assert.deepEqual(kinds,['ground','double']);assert.ok(a.grounded&&!a.jetpackActive);
 }
});

test('bounded large frame keeps low ceiling and gate collisions, blocked movement and cooldown safe',()=>{
 const p={...START,y:0},a=createM02bisMobility();
 const jump=updateM02bisMobility(a,p,10,{jumpPressed:true,suit:6});
 assert.equal(jump,'ground');
 assert.equal(a.elapsed,.125);
 for(let i=0;i<5;i++)updateM02bisMobility(a,p,.125,{jump:true,suit:6});
 assert.ok(a.elevation<=.76+1e-6);
 move(p,-5,0,...closed,(x,z,y)=>m02bisMoveClear(a,0,x,z,y));assert.ok(p.x>40.25);
 const b=createM02bisMobility();b.jumpImpulseX=6.2;
 updateM02bisMobility(b,p,Infinity,{blocked:true});
 assert.equal(b.elapsed,0);assert.equal(m02bisImpulse(b,.125),null);
 assert.ok(b.grounded);
});

test('N2 gamepad and held touch look integrate a single elapsed angular delta',()=>{
 for(const hz of rates){
  const o=createTouchOrbit({swipe:true}),pad=createM02bisPad(),dev={index:0,id:'DualShock 4',mapping:'standard',connected:true,axes:[0,0,.7,0],buttons:Array.from({length:17},()=>({pressed:false,value:0}))};
  const look=dev.axes[2];dev.axes[2]=0;pad.poll(dev);dev.axes[2]=look;
  o.start(1,426,200,852);o.move(1,538,200);let touch=0,joy=0;
  for(let i=0;i<hz;i++){const dt=frameDelta(1/hz);touch+=o.step(dt)*TOUCH_LOOK_HOLD;joy+=pad.poll(dev,{dt}).look.x*2.7*dt;}
  assert.ok(Math.abs(touch-2.73)<1e-7);
  assert.ok(joy>0.5);assert.ok(Math.abs(joy-pad.poll(dev).look.x*2.7)<1e-7);
  o.end(1);assert.equal(o.step(.125),0);
 }
});

test('slide duration, cooldown and gate contact remain stable under low image rate',()=>{
 for(const hz of rates){
  const dt=frameDelta(1/hz),a=createM02bisMobility(),p={x:41,z:92,y:0};
  recordM02bisTravel(a,-4.8*dt,0,dt);
  updateM02bisMobility(a,p,dt,{crouchToggle:true,sprinting:true});assert.ok(a.sliding);
  for(let i=0;i<Math.ceil(hz*.9);i++){
   const old=p.x;
   if(a.slideTravel)move(p,a.slideTravel.x*dt,0,...closed,(x,z,y)=>m02bisMoveClear(a,0,x,z,y));
   recordM02bisTravel(a,p.x-old,0,dt);
   updateM02bisMobility(a,p,dt);
  }
  assert.ok(!a.sliding&&a.slideCooldown>0&&p.x>40.25,JSON.stringify({hz,a,p}));
  for(let i=0;i<Math.ceil(hz*1.4);i++)updateM02bisMobility(a,p,dt);
  assert.equal(a.slideCooldown,0);
 }
});

test('grapple reaches its physical wall and pauses safely at 8–120 FPS',async()=>{
 const {createM02bisGrapple}=await import('../dist/m02bis-grapple.js');
 const ends=[];
 for(const hz of rates){
  const p={x:-20,z:93,y:0,yaw:0},a=createM02bisMobility();
  const g=createM02bisGrapple('ghju',p,a,{stage:()=>8,gates:()=>[true,true,true,false,true,true,false,false,false,false,false]});
  g.game.grappleAim={direction:{x:-1,y:.11,z:0}};
  assert.ok(g.game.toggleGrapple());
  for(let i=0;i<3*hz;i++)g.tick(frameDelta(1/hz));
  assert.ok(p.x< -28&&p.x> -29.5&&a.elevation>.8,JSON.stringify({hz,p,a}));
  assert.equal(g.game.grapple.phase,'hold');
  ends.push(p.x);
  const x=p.x;g.tick(frameDelta(1/hz),{paused:true});assert.equal(g.game.grapple.phase,'idle');assert.equal(p.x,x);
 }
 assert.ok(Math.max(...ends)-Math.min(...ends)<.04);
});
