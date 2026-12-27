import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {decompressSync} from '../dist/vendor/fflate.module.js';
import {createLyluMotionRig} from '../dist/lylu-motion-rig.js';
import {LYLU_MOTION_RIG} from '../dist/lylu-motion-rig-data.js';
const raw=JSON.parse(new TextDecoder().decode(decompressSync(Uint8Array.from(atob(LYLU_MOTION_RIG),c=>c.charCodeAt(0)))));
const rigFactory=()=>{
 const r=createLyluMotionRig(),upper=r.actor.bones.filter(b=>/(?:Arm|ForeArm|Hand|Head|Neck)/.test(b.name));
 const original=r.actor.animateNative.bind(r.actor);let before;
 r.actor.animateNative=(...args)=>{original(...args);before=upper.map(b=>b.quaternion.toArray());};
 r.checkUpper=()=>upper.forEach((b,j)=>assert.deepEqual(b.quaternion.toArray(),before[j],b.name+' retains original authored motion'));
 return r;
};
const knees=r=>r.knees.map((b,i)=>b.getWorldPosition(new T.Vector3()).sub(r.legs[i].getWorldPosition(new T.Vector3())).angleTo(r.feet[i].getWorldPosition(new T.Vector3()).sub(b.getWorldPosition(new T.Vector3()))));
const points=(r,j)=>raw.soles[j].map(s=>r.feet[j].localToWorld(new T.Vector3(...s)));
const variants=[['walkFR',[1.2,-1.8]],['walkFL',[-1.2,-1.8]],['walkBR',[1.2,1.2]],['walkBL',[-1.2,1.2]],['runFR',[3.4,-3.4]],['runFL',[-3.4,-3.4]],['runBR',[2.5,2.5]],['runBL',[-2.5,2.5]],['crouchFR',[.78,-.78]],['crouchFL',[-.78,-.78]],['crouchBR',[.78,.78]],['crouchBL',[-.78,.78]]];
test('all four diagonal walk and crouch directions and all runs have genuine, low-slip support; arms and head are unchanged',()=>{
 for(const [name,v] of variants){
  const r=rigFactory(),p={x:0,z:0,elevation:0,grounded:true},prev=[null,null],before=[false,false],prevLocal=[null,null],slip=[];
  const dt=1/60,speed=Math.hypot(...v),dir=new T.Vector3(v[0],0,v[1]).normalize();let frames=0,double=0,flight=0;
  try{
   for(let f=0;f<240;f++){
    p.x+=v[0]*dt;p.z+=v[1]*dt;r.update(f*dt,dt,{position:p,yaw:0,velocity:{x:v[0],z:v[1]},ground:()=>0,moving:true,crouched:name.startsWith('crouch'),sprint:name.startsWith('run')});
    r.checkUpper();assert.ok(Math.hypot(r.root.position.x-p.x,r.root.position.z-p.z)<1e-8);
    let touches=0;
    for(let i=0;i<2;i++){
     const probes=points(r,i),low=probes.reduce((a,b,j)=>b.y<probes[a].y?j:a,0);
     const local=r.root.worldToLocal(r.feet[i].getWorldPosition(new T.Vector3()));
     if(f>60){
      assert.ok(probes[low].y>=-.003,name+' sole does not penetrate');
      const touch=probes[low].y<.016;touches+=Number(touch);
      const support=touch&&-local.clone().sub(prevLocal[i]).dot(dir)*r.root.scale.y/dt>speed*.25;
      if(support&&before[i]&&prev[i])slip.push(Math.hypot(probes[low].x-prev[i][low].x,probes[low].z-prev[i][low].z)/dt);
      before[i]=support;
     }
     prev[i]=probes;prevLocal[i]=local;
    }
    if(f>60){frames++;double+=Number(touches===2);flight+=Number(touches===0);assert.ok(r.feet[0].getWorldPosition(new T.Vector3()).distanceTo(r.feet[1].getWorldPosition(new T.Vector3()))>.115*r.root.scale.y,name+' limbs keep real clearance');assert.ok(Math.max(...knees(r))<2.6);}
   }
   slip.sort((a,b)=>a-b);assert.ok(slip.length>60&&slip[Math.floor(slip.length/2)]<(name.startsWith('runB')?.22:.12),name+' contact median must stay within the measured support budget');
   if(name.startsWith('runF'))assert.ok(double===0&&flight>frames*.12,'forward running has suspension');
   else if(name.startsWith('runB'))assert.ok(flight<frames*.5,'backward running preserves authored short braking support');
   else assert.ok(flight===0&&double>frames*.04,'walking preserves double support');
  }finally{r.dispose();}
 }
});
const transitions=[{v:[0,-2.2]},{v:[1.55,-1.55]},{v:[2.2,0]},{v:[-2.2,0]},{v:[-1.55,-1.55]},{v:[-1.55,1.55]},{v:[1.55,1.55]},{v:[3.4,-3.4],sprint:true},{v:[.78,-.78],crouched:true},{v:[-.78,.78],crouched:true},{v:[0,0],crouched:true},{v:[0,0]},{v:[1.55,-1.55]},{v:[0,-4.8],sprint:true},{v:[1.55,-1.55],yaw:Math.PI/2},{v:[1.55,-1.55],yaw:-Math.PI/2},{v:[0,0]}];
for(const hz of [30,60,120])test('diagonal transitions, turn 45/90/180 degrees and crouch/run at '+hz+' Hz preserve body mechanics and recover to a stable idle',()=>{
 const r=rigFactory(),p={x:0,z:0,elevation:0,grounded:true},dt=1/hz,v={x:0,z:0},wv=new T.Vector3(),prev=[null,null],rot=[null,null];let yaw=0,time=0,maxSpeed=0,maxRotation=0,minSeparation=Infinity;
 try{
  for(const s of transitions){
   for(let j=0;j<Math.round(hz*1.35);j++){
    v.x+=(s.v[0]-v.x)*(1-Math.exp(-dt*8));v.z+=(s.v[1]-v.z)*(1-Math.exp(-dt*8));const delta=(s.yaw||0)-yaw;
    yaw+=Math.atan2(Math.sin(delta),Math.cos(delta))*(1-Math.exp(-dt*8));
    wv.set(v.x,0,v.z).applyAxisAngle(new T.Vector3(0,1,0),yaw);p.x+=wv.x*dt;p.z+=wv.z*dt;
    r.update(time+=dt,dt,{position:p,yaw,velocity:wv,ground:()=>0,moving:Math.hypot(v.x,v.z)>.025,crouched:s.crouched,sprint:s.sprint});
    r.checkUpper();
    const local=r.feet.map(f=>r.root.worldToLocal(f.getWorldPosition(new T.Vector3())));
    minSeparation=Math.min(minSeparation,local[0].distanceTo(local[1]));assert.ok(Math.max(...knees(r))<2.6);
    for(let i=0;i<2;i++){
     assert.ok(Math.min(...points(r,i).map(a=>a.y))>=-.003);
     if(prev[i]){
      maxSpeed=Math.max(maxSpeed,local[i].distanceTo(prev[i])/dt);maxRotation=Math.max(maxRotation,r.feet[i].quaternion.angleTo(rot[i])/dt);
     }
     prev[i]=local[i];rot[i]=r.feet[i].quaternion.clone();
    }
   }
  }
  assert.ok(maxSpeed<10,`no ankle snap at ${hz}: ${maxSpeed}`);assert.ok(maxRotation<28,`no angular snap: ${maxRotation}`);assert.ok(minSeparation>.085,`feet clearance: ${minSeparation}`);
  const contacts=r.feet.map(f=>f.getWorldPosition(new T.Vector3()));for(let j=0;j<hz;j++)r.update(time+=dt,dt,{position:p,yaw,velocity:{x:0,z:0},ground:()=>0,moving:false});
  assert.ok(r.locomotion.planted.every(Boolean));for(let i=0;i<2;i++)assert.ok(contacts[i].distanceTo(r.feet[i].getWorldPosition(new T.Vector3()))<.013,'no drift after stop');
 }finally{r.dispose();}
});
