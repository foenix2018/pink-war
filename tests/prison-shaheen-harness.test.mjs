import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {GLTFLoader} from '../dist/vendor/s19-gltf-loader.js';
import {readZone} from '../dist/m18-rendu.js';
import {rigGoeland} from '../dist/goeland.js';
import {createHumanActor} from '../dist/human-actor.js';
import {createPrisonHarnessRig,holdPrisonDetainee,PRISON_HARNESS_SLOTS,NATIVE_HARNESS_EYES,NATIVE_HARNESS_GRIPS} from '../dist/prison-shaheen-harness.js';
const source=p=>readFileSync(new URL('../dist/assets/'+p,import.meta.url));
function buf(b){return b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength)}
function rgbaFreeGLB(b){
 const jl=b.readUInt32LE(12),j=JSON.parse(b.subarray(20,20+jl).toString()),bin=b.subarray(20+jl);
 // Browser textures are not read by Node; retain every original vertex, joint, and animation.
 j.materials=[{name:'headless'}];delete j.images;delete j.textures;delete j.samplers;
 for(const mesh of j.meshes??[])for(const p of mesh.primitives)p.material=0;
 const raw=Buffer.from(JSON.stringify(j)),pad=Buffer.alloc((raw.length+3)&~3,32);raw.copy(pad);
 const h=Buffer.alloc(20);h.write('glTF');h.writeUInt32LE(2,4);h.writeUInt32LE(20+pad.length+bin.length,8);h.writeUInt32LE(pad.length,12);h.write('JSON',16);
 return buf(Buffer.concat([h,pad,bin]));
}
const loader=new GLTFLoader();
const pw=readZone(buf(gunzipSync(source('m19-ile/drone.bin.gz'))));
function nativeLegacy(){
 const group=new T.Group(),pieces=new Map(),harness=new T.Group(),body=new T.Group();group.add(harness,body);pieces.set('harnais',harness);
 for(const g of pw.groups){if(g.part?.startsWith('rotor-'))continue;const geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(g.arrays.position,3));geo.setAttribute('normal',new T.BufferAttribute(g.arrays.normal,3));geo.setIndex(new T.BufferAttribute(g.index,1));const m=new T.Mesh(geo,new T.MeshBasicMaterial({side:T.DoubleSide}));(g.part==='harnais'?harness:body).add(m);}
 return {group,pieces,body};
}
async function nativeModern(){
 const z=nativeLegacy();z.body.removeFromParent();
 const glb=await loader.parseAsync(rgbaFreeGLB(gunzipSync(source('aegis-rd/goeland.glb.gz'))),'');
 const craft=rigGoeland(glb.scene);craft.root.rotation.y=-Math.PI/2;craft.root.scale.setScalar(.81);craft.root.position.y=.1-.81*craft.root.getObjectByName('Treuil').position.y;
 z.group.add(craft.root);z.goeland=craft;z.body=craft.root.getObjectByName('Cellule');z.body.traverse(o=>{if(o.isMesh)o.material.side=T.DoubleSide;});return z;
}
for(const modern of [true,false])test((modern?'Shaheen GLB':'Shaheen historique')+' • chaque textile rejoint réellement un point de la coque et la boucle native; contacts, matrices et aucun croisement',async()=>{
 const zone=modern?await nativeModern():nativeLegacy(),r=createPrisonHarnessRig(T,zone);zone.group.updateMatrixWorld(true);
 assert.equal(r.ribbons.count,10);assert.equal(r.ribbons.geometry.attributes.position.count/3,26);
 for(let i=0;i<5;i++){
  const h=r.harnesses[i];assert.deepEqual([h.x,h.z],PRISON_HARNESS_SLOTS[i]);
  for(let j=0;j<2;j++){
   const {upper,lower}=h.straps[j],ray=new T.Raycaster(new T.Vector3(upper.x,-10,upper.z),new T.Vector3(0,1,0));
   const hit=ray.intersectObject(zone.body,true)[0];assert.ok(hit,'missing body at '+i+'/'+j);assert.ok(Math.abs(hit.point.y-upper.y)<.0008,JSON.stringify({i,j,hit:hit.point.toArray(),upper:upper.toArray()}));
   assert.ok(lower.distanceTo(new T.Vector3(...NATIVE_HARNESS_EYES[j]).add(h.group.position))<1e-7);
   const m=new T.Matrix4();r.ribbons.getMatrixAt(i*2+j,m);
   assert.ok(new T.Vector3(0,.5,0).applyMatrix4(m).distanceTo(upper)<1e-5);assert.ok(new T.Vector3(0,-.5,0).applyMatrix4(m).distanceTo(lower)<1e-5);
   if(modern){assert.ok(Math.abs(upper.x-lower.x)<1e-6);assert.ok(Math.abs(upper.z-lower.z)<1e-6);}
  }
  assert.ok(h.straps[0].upper.x<h.straps[1].upper.x);assert.ok(h.straps[0].lower.x<h.straps[1].lower.x);
  const a=h.gripTargets();assert.ok(a[0][0]>a[1][0]);
 }
 zone.group.rotation.set(.13,-.41,.2);zone.group.position.set(6,19,-84);zone.group.updateMatrixWorld(true);
 for(const h of r.harnesses){for(const [i,p]of h.gripTargets().entries()){const e=zone.group.worldToLocal(new T.Vector3(...p));assert.ok(e.distanceTo(new T.Vector3(...NATIVE_HARNESS_GRIPS[i]).add(h.group.position))<1e-5);}}
});
test('Three actual FX-only civilian actors grasp their own original handles with native seated legs and articulated wrists',async()=>{
 const zone=await nativeModern(),r=createPrisonHarnessRig(T,zone),clipsRaw=await loader.parseAsync(rgbaFreeGLB(source('humans/human-clips.glb')),''),clips=new Map(clipsRaw.animations.map(a=>[a.name,a]));
 const ids=['civ_m05','civ_f07','civ_m09'];
 for(const [i,id]of ids.entries()){
  const body=await loader.parseAsync(rgbaFreeGLB(source('humans/lite/'+id+'.glb')),''),a=createHumanActor(id,body,clips),h=r.harnesses[i+2];
  const worst=[0,0];let minFoot=Infinity;
  for(let f=0;f<120;f++){
   const t=f/60,lift=Math.max(0,t-.65);zone.group.position.set(0,6.12+lift,-80);zone.group.updateMatrixWorld(true);
   a.root.position.set(h.x,lift,-80+h.z-.2);a.root.rotation.y=Math.PI;
   a.setIntent({armed:false,vx:0,vz:0,crouch:false,sit:lift>.1,sitDrop:.14});a.update(1/60);
   holdPrisonDetainee(T,a,h,Math.min(1,t/.7));
   if(t>.75){const grips=h.gripTargets();for(const [j,side]of ['L','R'].entries()){
    const wrist=a.bones['hand'+side].getWorldPosition(new T.Vector3());const target=new T.Vector3(...grips[j]);target.z-=.055;
    worst[j]=Math.max(worst[j],wrist.distanceTo(target));
   }}
   if(lift>.16)for(const side of ['L','R'])minFoot=Math.min(minFoot,a.bones['ankle'+side].getWorldPosition(new T.Vector3()).y);
  }
  console.log(id,'wrist maximum',worst,'minimum world foot',minFoot);
  assert.ok(Math.max(...worst)<.055,'actual wrists reach grips '+id);
  assert.ok(minFoot>.03,'no floor penetration in lift phase '+id);
 }
});
test('Prison integration uses authored visual rig only for extraction and leaves prisoner selection/finish logic intact',()=>{
 const s=readFileSync(new URL('../dist/prison-play.js',import.meta.url),'utf8');assert.match(s,/const harnessRig=createPrisonHarnessRig\(T,goelandAsset\)/);
 assert.match(s,/contacts=h.gripTargets\(\)/);assert.match(s,/if\(c.liberated\)\{const h=goelandHarnesses\[cIndex\+\+\]/);assert.match(s,/holdPrisonDetainee\(T,c.actor,h/);
 assert.doesNotMatch(s,/goelandHarnesses=.*CylinderGeometry/);
});
