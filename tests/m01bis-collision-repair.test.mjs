import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {GLTFLoader} from '../dist/vendor/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from '../dist/vendor/addons/libs/meshopt_decoder.module.js';
import {canOccupy,FIELD_SECTORS,moveStation,recoverStationPosition} from '../dist/m01bis-world.js';
import {N1_WALL_REPAIR,splitStationSkyline} from '../dist/m01bis-collision-repair.js';
const f=Array(10).fill(true);
test('murs de la rue et gravats massifs bloquent le joueur et les traversées de combat',()=>{
 for(const [sector,key] of [[8,'street'],[12,'island'],[15,'viaduct'],[20,'archive']]){
  for(const p of N1_WALL_REPAIR[key]){
   assert.ok(FIELD_SECTORS[sector].props.includes(p));
   assert.equal(canOccupy(p[0],p[1],.29,...f),false,p);
  }
 }
 const p={x:55.74,z:-37};moveStation(p,0,3.8,...f);assert.ok(p.z<-35.43,p);
 const q={x:19.2,z:-90.5};moveStation(q,0,-3.0,...f);assert.ok(q.z>-91.50,q);
});
test('les tours décoratives ne recouvrent plus la rue où passe le joueur',async()=>{
 const b=readFileSync(new URL('../dist/assets/m01bis/aegis07-initial.glb',import.meta.url));
 const {scene}=await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'');
 scene.updateMatrixWorld(true);
 const ray=new T.Raycaster(new T.Vector3(20,1.67,-36.4),new T.Vector3(1,0,0),0,13);
 assert.ok(ray.intersectObject(scene,true).length,'la partie décorative est bien dans la rue avant correction');
 const sky=splitStationSkyline(T,scene);
 sky.update(22,-36.4);
 const visible=o=>o.visible&&(!o.parent||visible(o.parent));
 assert.ok(sky.draw.length>=3&&sky.draw.every(o=>!o.visible));
 assert.equal(ray.intersectObject(scene,true).filter(h=>visible(h.object)).length,0);
 sky.update(0,18);
 assert.ok(sky.draw.every(o=>o.visible));
});

test('un ancien checkpoint dans un gravat solide est rapproché du revêtement dans le même secteur',()=>{
 const p=recoverStationPosition(19.2,-92.60,...f);
 assert.ok(p&&p.x<52&&p.z<-77);
 assert.ok(Math.hypot(p.x-19.2,p.z+92.6)<1.9);
 assert.ok(canOccupy(p.x,p.z,.29,...f));
 assert.deepEqual(recoverStationPosition(28.14,-70.2,...f),{x:28.14,z:-70.2});
});
