import {test} from 'node:test';
import assert from 'node:assert/strict';
import {gunzipSync} from 'node:zlib';
import {readFileSync} from 'node:fs';
import {rdLocal,RD_ORIGIN} from '../dist/aegis-rd-layout.js';
import {NANO_CONSOLE_SURFACES,createNanoWorkAnimator} from '../dist/aegis-nano-work-animation.js';
import {NANO_WORK_POSTS} from '../dist/aegis-nano-work-routine.js';
const ids=Object.keys(NANO_WORK_POSTS),post=(i,d='console')=>NANO_WORK_POSTS[ids[i]][d],local=p=>({...rdLocal(p.x,p.z),y:p.y-RD_ORIGIN.y});
test('N07 surface targets measured from authored Blender GLB',()=>{
 const glb=gunzipSync(readFileSync(new URL('../dist/assets/aegis-rd/nano-treatment-room.glb.gz',import.meta.url)));
 const j=JSON.parse(glb.subarray(20,20+glb.readUInt32LE(12)).toString().trim());
 const node=j.nodes.find(n=>n.name==='NANO_ServiceConsole'),mesh=j.meshes[node.mesh];
 const bounds=name=>j.accessors[mesh.primitives.find(p=>j.materials[p.material].name===name).attributes.POSITION];
 const shell=bounds('shell'),blue=bounds('blue');
 const near=(a,b)=>assert.ok(Math.abs(a-b)<.002,[a,b].join(' != '));
 for(const surface of NANO_CONSOLE_SURFACES){near(surface.x,shell.min[0]);near(surface.y,shell.max[1]);near(surface.screenX,blue.min[0]);near(surface.screenY,blue.max[1]);}
});
test('typing targets fit control ledge, cache reused per worker and gestures nonuniform',()=>{
 const anim=createNanoWorkAnimator(),seen=new Set(),a0=anim.cue(post(0),0,null);
 for(let i=0;i<200;i++){
  const t=i*.07,a=anim.cue(post(0),t,null);
  assert.equal(a,a0);assert.equal(a.activity.standingContact,true);
  for(const k of ['L','R']){const p=local(a.activity['table'+k]);assert.ok(p.x>21.7&&p.x<21.9);assert.ok(p.y>1.121&&p.y<1.23);assert.ok(p.z>=41.625&&p.z<=42.375);}
  seen.add(a.activity.digitR.toFixed(3));assert.equal(a.activity.jaw,0);
 }
 assert.ok(seen.size>6);
 assert.notEqual(anim.cue(post(1),5,null),a0);
});
test('inspection uses independent gestures, no hands through equipment, no off-post IK',()=>{
 const a=createNanoWorkAnimator();
 for(const p of [post(0,'reject-inspection'),post(1,'substrate-inspection')]){
  const c=a.cue(p,10,null);assert.ok(c);assert.equal(c.activity.standingContact,false);assert.equal(c.activity.contactL,0);assert.equal(c.activity.contactR,0);assert.deepEqual(c.look,{x:p.nanoLook.x,y:p.nanoLook.y,z:p.nanoLook.z,elevation:p.nanoLook.elevation});
 }
 assert.equal(a.cue({...post(0),role:'walk'},3,null),null);
 assert.equal(a.cue({...post(0),vx:1},3,null),null);
 assert.equal(a.cue({...post(0),x:0,z:0},3,null),null);
});
test('conversation alternates genuine settled partners and mouth closes; no talk while absent or walking',()=>{
 const a=createNanoWorkAnimator(),p0=post(0,'exchange'),p1=post(1,'exchange'),process={routine:{settledAt:100,cycle:0},occupants:[p0,p1]};
 let heard=0;
 for(let t=100;t<112;t+=.04){
  const c0=a.cue(p0,t,p0,false,process),c1=a.cue(p1,t,p0,false,process);
  assert.ok(!(c0.speech&&c1.speech));if(c0.speech||c1.speech)heard++;
  if(!c0.speech)assert.equal(c0.activity.jaw,0);if(!c1.speech)assert.equal(c1.activity.jaw,0);
 }
 assert.ok(heard>20);
 for(const ctx of [{...process,occupants:[p0]},{...process,routine:{settledAt:null}},{...process,occupants:[p0,{...p1,vx:1}]}]){
  assert.equal(a.cue(p0,104,p0,false,ctx).speech,null);
 }
 assert.equal(a.cue(p0,104,p0,true,process).speech,null);
});

// Real game bodies + shared original retargeted clips. Strip only materials
// and embedded images in memory so the identical nodes, skins and tracks can
// be evaluated headlessly. Sparse source checkouts can provide N07_RIG_DIR;
// the complete checkout uses its usual original assets without extra files.
import {existsSync} from 'node:fs';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
const rigDir=process.env.N07_RIG_DIR;
const rigFile=name=>rigDir?resolve(rigDir,name):fileURLToPath(new URL('../dist/assets/humans/'+(name==='human-clips.glb'?name:'lite/'+name),import.meta.url));
function headlessGLB(filename){
 const b=readFileSync(filename),jl=b.readUInt32LE(12),j=JSON.parse(b.subarray(20,20+jl).toString()),bin=b.subarray(20+jl);
 j.materials=[{name:'headless'}];delete j.images;delete j.textures;delete j.samplers;
 for(const mesh of j.meshes??[])for(const p of mesh.primitives)p.material=0;
 const raw=Buffer.from(JSON.stringify(j)),pad=Buffer.alloc((raw.length+3)&~3,32);raw.copy(pad);
 const h=Buffer.alloc(20);h.write('glTF');h.writeUInt32LE(2,4);h.writeUInt32LE(20+pad.length+bin.length,8);h.writeUInt32LE(pad.length,12);h.write('JSON',16);
 const all=Buffer.concat([h,pad,bin]);return all.buffer.slice(all.byteOffset,all.byteOffset+all.byteLength);
}
const hasRig=['civ_med.glb','civ_f01.glb','human-clips.glb'].every(n=>existsSync(rigFile(n)));
test('both actual mobile Rocketbox rigs and original clips reach console without index joint penetrating surface',{skip:!hasRig},async()=>{
 const {GLTFLoader}=await import('../dist/vendor/s19-gltf-loader.js');
 const {createHumanActor}=await import('../dist/human-actor.js');
 const T=await import('../dist/vendor/three.webgpu.min.js');
 const loader=new GLTFLoader(),clipGLB=await loader.parseAsync(headlessGLB(rigFile('human-clips.glb')),'');
 const clips=new Map(clipGLB.animations.map(a=>[a.name,a])),anim=createNanoWorkAnimator();
 for(const [i,id]of ['civ_med','civ_f01'].entries()){
  const body=await loader.parseAsync(headlessGLB(rigFile(id+'.glb')),''),actor=createHumanActor(id,body,clips),p=post(i);
  actor.root.position.set(p.x,p.y-.004,p.z);actor.root.rotation.set(0,p.yaw+Math.PI,0,'YXZ');
  actor.setIntent({vx:0,vz:0,sit:false,armed:false});
  const hand=new T.Vector3(),target=new T.Vector3(),dir=new T.Vector3(),tip=new T.Vector3();
  const eyeA=new T.Vector3(),eyeB=new T.Vector3(),noseAxis=new T.Vector3(),peerDir=new T.Vector3(),across=new T.Vector3(),mouth=new T.Vector3(),up=new T.Vector3();
  function faceDirection(look){
   actor.model.getObjectByName('Bip01_LEye').getWorldPosition(eyeA);actor.model.getObjectByName('Bip01_REye').getWorldPosition(eyeB);across.copy(eyeA).sub(eyeB).normalize();eyeA.lerp(eyeB,.5);
   actor.model.getObjectByName('Bip01_LMouthCorner').getWorldPosition(mouth);actor.model.getObjectByName('Bip01_RMouthCorner').getWorldPosition(eyeB);mouth.lerp(eyeB,.5);
   noseAxis.crossVectors(up.copy(eyeA).sub(mouth).normalize(),across).normalize();actor.model.getObjectByName('Bip01_MNose').getWorldPosition(eyeB);if(noseAxis.dot(eyeB.sub(eyeA))<0)noseAxis.negate();
   return noseAxis.dot(peerDir.set(look.x,look.y,look.z).sub(eyeA).normalize());
  }
  let total=0,n=0,worst=0,facing=0,minTouch=Infinity,touches=0,maxTouch=0,consoleMinDot=1;
  for(let j=0;j<600;j++){
   const cue=anim.cue(p,j/60,null);actor.setIntent({refugeActivity:cue.activity,look:cue.look});actor.update(1/60);
   if(j>15)consoleMinDot=Math.min(consoleMinDot,faceDirection(cue.look));
   for(const k of ['L','R'])if(cue.activity['contact'+k]>.90&&j>100){
    actor.bones['hand'+k].getWorldPosition(hand);const q=cue.activity['table'+k];target.set(q.x,q.y,q.z);
    const error=hand.distanceTo(target);total+=error;worst=Math.max(worst,error);n++;
    dir.set(1,0,0).transformDirection(actor.bones['hand'+k].matrixWorld);if(dir.z<-.90)facing++;
    const index=actor.model.getObjectByName('Bip01_'+k+'_Finger12');assert.ok(index);index.getWorldPosition(tip);
    const surface=local(tip);
    if(surface.x>=21.90){touches++;minTouch=Math.min(minTouch,surface.y);maxTouch=Math.max(maxTouch,surface.y);}
   }
  }
  assert.ok(consoleMinDot>Math.cos(8*Math.PI/180),id+' face aimed at screen');
  console.log(id+' N07 console gaze: max error '+(Math.acos(consoleMinDot)*180/Math.PI).toFixed(1)+'°');
  assert.ok(n>90);assert.ok(total/n<.07,id+' wrist mean');assert.ok(worst<.12,id+' wrist max');
  assert.ok(facing/n>.95,id+' finger orientation');assert.ok(touches>30);assert.ok(minTouch>=1.12,id+' index below top');assert.ok(maxTouch<1.21);
  console.log(id+' N07 actual rig: '+n+' samples; mean wrist '+(total/n*100).toFixed(1)+'cm; max '+(worst*100).toFixed(1)+'cm; '+touches+' ledge samples, index h='+minTouch.toFixed(3)+'..'+maxTouch.toFixed(3)+'m');
  // Transition directly from warmed console motion to actual facing posts.
  // Verify the actual head +Y axis (nose forward) against the peer eye
  // position over the full exchange, allowing the natural short nods.
  const exchange=post(i,'exchange'),peer=post(1-i,'exchange'),context={routine:{settledAt:0,cycle:0},occupants:[exchange,peer]};
  actor.root.position.set(exchange.x,exchange.y-.004,exchange.z);actor.root.rotation.set(0,exchange.yaw+Math.PI,0,'YXZ');
  let minDot=1,maxPitch=0;
  for(let j=0;j<600;j++){
   const cue=anim.cue(exchange,j/60,null,false,context);
   actor.setIntent({refugeActivity:cue.activity,look:cue.look});actor.update(1/60);
   const dot=faceDirection({x:peer.x,y:peer.y+1.57,z:peer.z});
   if(j>15){minDot=Math.min(minDot,dot);maxPitch=Math.max(maxPitch,Math.abs(noseAxis.y));}
  }
  assert.ok(minDot>Math.cos(8*Math.PI/180),id+' face direction toward peer');assert.ok(maxPitch<.18,id+' no exaggerated chin lift');
  console.log(id+' N07 exchange: face dot min '+minDot.toFixed(5)+', max tilt '+(Math.asin(maxPitch)*180/Math.PI).toFixed(1)+'°');
  actor.setIntent({refugeActivity:null,look:null});for(let j=0;j<120;j++)actor.update(1/60);
  for(const b of Object.values(actor.bones))if(b)assert.ok(Math.abs(b.quaternion.length()-1)<.01,id+' normalized bone after reset');
 }
});
