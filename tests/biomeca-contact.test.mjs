import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {decompressSync} from '../dist/vendor/fflate.module.js';
import {createLyluMotionRig} from '../dist/lylu-motion-rig.js';
import {createCivilGait} from '../dist/lylu-civil-gait.js';
import {LYLU_MOTION_RIG} from '../dist/lylu-motion-rig-data.js';
const raw=JSON.parse(new TextDecoder().decode(decompressSync(Uint8Array.from(atob(LYLU_MOTION_RIG),c=>c.charCodeAt(0)))));
test('actual recorded walk, run, crouch and sideways sole probes show stable median rolling support without sinking or modifying travel',()=>{
 for(const [name,v,limit] of [['walk',[0,-2.2],.035],['run',[0,-4.8],.05],['crouch',[0,-1.1],.035],['side',[1.65,0],.07],['back',[0,1.65],.05]]){
  const rig=createLyluMotionRig(),p={x:0,z:0,elevation:0,grounded:true},prev=[null,null],before=[false,false],slips=[];let min=Infinity,angle=0;
  const authored=rig.actor.animateNative.bind(rig.actor);let nativePose;
  const upper=rig.actor.bones.filter(b=>/(?:Arm|ForeArm|Hand|Head|Neck)/.test(b.name));
  rig.actor.animateNative=(...args)=>{authored(...args);nativePose=upper.map(b=>b.quaternion.toArray());};
  let double=0,flight=0,frames=0;
  try{
   for(let f=0;f<240;f++){
    const dt=1/60;p.x+=v[0]*dt;p.z+=v[1]*dt;rig.update(f*dt,dt,{position:p,yaw:0,velocity:{x:v[0],z:v[1]},ground:()=>0,moving:true,crouched:name==='crouch',sprint:name==='run'});
    assert.ok(Math.hypot(rig.root.position.x-p.x,rig.root.position.z-p.z)<1e-8);
    upper.forEach((b,j)=>assert.deepEqual(b.quaternion.toArray(),nativePose[j],b.name+' retains the captured motion'));
    let supportCount=0;
    for(let i=0;i<2;i++){
     const points=raw.soles[i].map(s=>rig.feet[i].localToWorld(new T.Vector3(...s)));
     let lowest=0;for(let j=1;j<points.length;j++)if(points[j].y<points[lowest].y)lowest=j;
     const a=rig.legs[i].getWorldPosition(new T.Vector3()),b=rig.knees[i].getWorldPosition(new T.Vector3()),c=rig.feet[i].getWorldPosition(new T.Vector3());
     angle=Math.max(angle,b.clone().sub(a).angleTo(c.clone().sub(b)));
     if(f>60){min=Math.min(min,points[lowest].y);const planted=points[lowest].y<.016;supportCount+=Number(planted);
      if(planted&&before[i]&&prev[i])slips.push(Math.hypot(points[lowest].x-prev[i][lowest].x,points[lowest].z-prev[i][lowest].z)*60);
      before[i]=planted;}
     prev[i]=points;
    }
    if(f>60){frames++;double+=Number(supportCount===2);flight+=Number(supportCount===0);}
   }
   if(name==='run')assert.ok(double===0&&flight/frames>.10&&flight/frames<.50,'run has real flight');
   if(name==='walk'||name==='crouch')assert.ok(double/frames>.08&&flight===0,'walk retains double support without artificial flight');
   slips.sort((a,b)=>a-b);const median=slips[Math.floor(slips.length/2)];assert.ok(slips.length>30&&median<limit,`${name} median ${median}`);assert.ok(min>=-.006,`${name} boot penetrates ${min}`);assert.ok(angle<2.6,`${name} knee over-flexes`);
  }finally{rig.dispose();}
 }
});
test('native civilian clips can use measured heel anchoring independently of the campaign rig',()=>{
 const root=new T.Group(),bones=new Map(),rest=[];
 function bone(n,p,v){const b=new T.Bone();b.position.fromArray(v);p.add(b);bones.set(n,b);rest.push([b,b.position.clone()]);return b;}
 for(const [s,k] of [['L',-1],['R',1]]){
  const hip=bone('Thigh_'+s,root,[.12*k,.87,0]),knee=bone('Shin_'+s,hip,[0,-.37,-.13]);bone('Foot_'+s,knee,[0,-.39,.12]);
  const arm=bone('UpperArm_'+s,root,[.22*k,1.42,0]),elbow=bone('ForeArm_'+s,arm,[.08*k,-.22,.04]);bone('Hand_'+s,elbow,[-.27*k,-.02,-.16]);
 }
 const probes=['L','R'].map(s=>[{mesh:{matrixWorld:new T.Matrix4(),getVertexPosition(i,out){return bones.get('Foot_'+s).localToWorld(out.set(0,-.11,-.03));}},index:0}]);
 const gait=createCivilGait(root,n=>bones.get(n),probes),params={lateral:0,forward:1.2,supportWeight:[0,0]};let anchor=null;
 for(let f=0;f<10;f++){
  for(const [b,r] of rest){b.position.copy(r);b.quaternion.identity();}root.position.z=-f*.02;
  bones.get('Foot_L').position.z+=f*.014;bones.get('Foot_R').position.y+=.10;
  root.updateMatrixWorld(true);gait.update(1/60,params,()=>0,0,1.2,{native:true});
  const sole=probes[0][0].mesh.getVertexPosition(0,new T.Vector3());
  if(f===1)anchor=sole;if(f>=2)assert.ok(sole.distanceTo(anchor)<.014);
  assert.ok(bones.get('Foot_R').getWorldPosition(new T.Vector3()).y>.16,'swing foot remains lifted');
 }
});
