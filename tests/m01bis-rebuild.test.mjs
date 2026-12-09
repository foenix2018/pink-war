import {CC0_VEHICLES} from '../dist/m01bis-rescue-vehicles.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {MeshoptDecoder} from '../dist/vendor/addons/libs/meshopt_decoder.module.js';
import {GLTFLoader} from '../dist/vendor/addons/loaders/GLTFLoader.js';
import {START,OPENING,canOccupy,moveStation,stepStation} from '../dist/m01bis-world.js';
import {logFor} from '../dist/m01-extension-story.js';

test('AEGIS new GLB matches courtyard floor, wall and service door',async()=>{
 const b=readFileSync(new URL('../dist/assets/m01bis/aegis07-initial.glb',import.meta.url));
 assert.ok(b.length<1160000);
 const {scene}=await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
   .parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'');
 scene.updateMatrixWorld(true);
 const cast=(x,y,z,dx,dy,dz,far)=>new T.Raycaster(new T.Vector3(x,y,z),new T.Vector3(dx,dy,dz),0,far).intersectObject(scene,true);
 assert.ok(cast(0,1.68,6,0,-1,0,1.7).length);
 assert.ok(cast(0,1.68,-4,0,-1,0,1.7).length);
 assert.equal(cast(0,1.68,6,0,0,-1,6).length,0);
 assert.ok(cast(-4,1.68,6,0,0,-1,6).length);
 // The court vehicle is a separately loaded CC0 GLB, not baked scenery.
 assert.equal(cast(-12.25,1.35,16.0,0,0,-1,4).length,0);
 assert.equal(canOccupy(-12.25,12.4),false);
 assert.equal(canOccupy(-10.2,12.4),true);
});
test('new collision map reaches service door, journal and locker for both heroes',()=>{
  const move=(p,x,z)=>{moveStation(p,x-p.x,z-p.z);assert.ok(Math.hypot(p.x-x,p.z-z)<.15,JSON.stringify(p));};
  for(const hero of ['ghju','lylu']){
   const p={...START};move(p,0,6);assert.equal(stepStation(0,p),0);
   move(p,0,-1.92);let stage=stepStation(0,p);assert.equal(stage,1);
   move(p,-5,-1.92);move(p,-7.42,-9.41);assert.ok(logFor('main-courante',hero).lines.length);
   stage=stepStation(stage,p,true);assert.equal(stage,2);
   move(p,-7,-2.14);move(p,0,-2.14);move(p,7,-2.14);move(p,13.2,-7.1);move(p,13.2,-10.0);move(p,11.0,-11.13);
   assert.ok(logFor('casier',hero).lines.length);assert.equal(stepStation(stage,p,true),3);
   assert.equal(OPENING[3].id,'gazole');
  }
  assert.equal(canOccupy(4,2.8),false);assert.equal(canOccupy(0,2.8),true);
});

test('sector 03 uses three ordered physical controls, holds the shutter collision until raised',()=>{
 const gas={x:-8.68,z:-18.95},engine={x:-4.54,z:-21.38},button={x:5.42,z:-36.30};
 assert.equal(stepStation(3,engine,true),3);
 assert.equal(stepStation(3,gas,true),4);
 assert.equal(stepStation(4,button,true),4);
 assert.equal(stepStation(4,engine,true),5);
 assert.equal(stepStation(5,button,true),6);
 assert.equal(canOccupy(-7,-23),false);
 assert.equal(canOccupy(-8.48,-21.32),false);
 assert.equal(canOccupy(5.91,-18.48),false);
 assert.equal(canOccupy(8.02,-34.04),false);
 assert.equal(canOccupy(5.42,-36.30),true);
 assert.equal(canOccupy(5.84,-42.08,.29,true),false);
 assert.equal(canOccupy(2.15,-42.08,.29,true),true);
 assert.equal(canOccupy(0,-18.48),true);
 assert.equal(canOccupy(-4.54,-21.38),true);
 assert.equal(canOccupy(11.14,-25.15),false);
 assert.equal(canOccupy(0,-13),true);
 const p={x:2.15,z:-36};moveStation(p,0,-4,false);assert.ok(p.z>-37);
 moveStation(p,0,-4,true);assert.ok(p.z<-39.3);
 assert.equal(stepStation(6,p),7);
 assert.equal(canOccupy(14,-26),false);
});

test('hangar has continuous floor, an open frame, clear exit and protected roof',async()=>{
 const b=readFileSync(new URL('../dist/assets/m01bis/aegis07-initial.glb',import.meta.url));
 const {scene}=await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
   .parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'');
 scene.updateMatrixWorld(true);
 const cast=(x,y,z,dx,dy,dz,far)=>new T.Raycaster(new T.Vector3(x,y,z),new T.Vector3(dx,dy,dz),0,far).intersectObject(scene,true);
 for(const z of [-12.7,-13.1,-13.3,-25.1,-37.3,-41])
  assert.ok(cast(2.15,1.68,z,0,-1,0,1.69).length,z);
 assert.equal(cast(0,1.68,-11,0,0,-1,5).length,0);
 assert.equal(cast(2.15,1.68,-35,0,0,-1,6).length,0);
 // Fixed fronton and operator panel are physical surfaces beside/above the opening.
 for(const [x,y] of [[2.66,6.53],[5.49,1.46]]){
   const [hit]=cast(x,y,-35,0,0,-1,2.1);
   assert.ok(hit?.point.z>-36.80, 'fronton or operator panel is fixed in front of wall');
 }
 for(const x of [-.40,.75,2.15,3.55,4.74])
   assert.ok(canOccupy(x,-37.15,.29,true),'full designed clear width remains clear');

 assert.ok(cast(1.33,1.68,-28,0,1,0,8).length);
 // The new viewpoint dressing is batched separately for closed-door culling.
 const dressing=scene.children.filter(o=>o.name.startsWith('Desserte03_'));
 assert.ok(dressing.length>0&&dressing.length<=12);
 const inDressing=o=>dressing.includes(o)||(o.parent&&inDressing(o.parent));
 const facadeHit=cast(1.35,6.6,-40,0,0,-1,12).find(i=>inDressing(i.object));
 assert.ok(facadeHit?.point.z<-45.6,'visual background sits behind the AEGIS wall');
 assert.equal(canOccupy(2.15,-45.45,.29,true),false);

});

test('the rescue street connects without teleporting and does not expose a blank load',()=>{
 const p={x:2.15,z:-40.0},move=(x,z)=>{moveStation(p,x-p.x,z-p.z,true,true);assert.ok(Math.hypot(p.x-x,p.z-z)<.15,JSON.stringify(p));};
 for(const [x,z] of [[2.15,-41.18],[4.45,-41.18],[4.45,-39.12],[8.95,-39.12],[9.65,-41.3],[15.4,-41.3],[18,-41.3],[27.65,-41.3],[27.65,-47.98]])move(x,z);
 assert.equal(stepStation(7,{x:18,z:-41.3}),8);
 assert.equal(stepStation(8,p,true),9);
 assert.equal(canOccupy(13,-41.3,.29,true,false),false);
 assert.equal(canOccupy(13,-41.3,.29,true,true),true);
 assert.equal(canOccupy(34.42,-45.98,.29,true,true),false);
 assert.equal(canOccupy(23.55,-36.30,.29,true,true),false);
 assert.equal(canOccupy(65.0,-41.3,.29,true,true),false);
 assert.equal(canOccupy(18,-51,.29,true,true),false);
});

test('rescue street is a separately streamed Blender asset with continuous ground',async()=>{
 const b=readFileSync(new URL('../dist/assets/m01bis/quartier-secours.glb',import.meta.url));
 assert.ok(b.length<455000);
 const {scene}=await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
   .parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'');
 scene.updateMatrixWorld(true);
 for(const x of [13.1,14.4,16,25,40,64]){
   const ray=new T.Raycaster(new T.Vector3(x,1.68,-41.8),new T.Vector3(0,-1,0),0,1.7);
   assert.ok(ray.intersectObject(scene,true).length,x);
 }
 assert.ok(scene.children.every(o=>o.name.startsWith('Quartier04_')));
});


test('vehicular props have pinned CC0 upstream provenance and reusable native textures',()=>{
 const slugs=Object.values(CC0_VEHICLES).map(o=>o.asset);
 assert.deepEqual(slugs,['fire-engine','forklift','ambulance','wrecked-sedan']);
 for(const asset of slugs){
   const b=readFileSync(new URL('../dist/assets/m01bis/'+asset+'-cc0.glb',import.meta.url));
   assert.ok(b.length<280000);
   const meta=JSON.parse(b.subarray(20,20+b.readUInt32LE(12)).toString());
   assert.equal(meta.asset.extras.license,'CC0-1.0');
   assert.equal(meta.asset.extras.source,'https://tevy.dev/models/'+asset+'/v1/lod2.glb');
   assert.ok(meta.images.every(im=>im.mimeType==='image/jpeg'));
   assert.ok(!meta.extensionsRequired.includes('KHR_texture_basisu'));
 }
});
