import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {parsePWM} from '../dist/blender-models.js';
import {redistributeApartmentMesh} from '../dist/aegis-apartment-v3.js';
import {APARTMENT_CEILING_ZONES,retireApartmentCeiling,createAegisCeilingKit} from '../dist/aegis-ceiling-kit.js';

const original=()=>{
 const raw=gunzipSync(readFileSync(new URL('../dist/assets/hideout/planque.pwm.gz',import.meta.url)));
 return parsePWM(T,raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.byteLength)).primitives;
};

test('remove the virtual partition crossing the suit room and keep its new enclosing walls',()=>{
 const primitives=original(),old=primitives.find(x=>x.material==='Cloisons hautes');
 const mesh=new T.Mesh(old.geometry,new T.MeshBasicMaterial({side:T.DoubleSide}));
 const ray=new T.Raycaster(new T.Vector3(6.3,1.56,-6.25),new T.Vector3(0,0,1),0,1.52);
 assert.ok(ray.intersectObject(mesh).length,'floating old partition at Z=-5 caught the ray');
 redistributeApartmentMesh(T,primitives);
 assert.equal(ray.intersectObject(mesh).length,0);
 assert.equal(old.geometry.index.count,0,'only the old upper partitions use this batch');
 assert.ok(primitives.find(x=>x.material==='Béton sombre').geometry.index.count>0);
 for(const x of primitives)x.geometry.dispose();mesh.material.dispose();
});
test('retire six bars and their lamp strips without cutting the original lintel or roof',()=>{
 const primitives=original(),roof=primitives.find(x=>x.material==='Toiture technique').geometry;
 const n=roof.index.count;
 assert.deepEqual(retireApartmentCeiling(T,primitives),{lamps:648,ribs:72});
 assert.equal(roof.index.count,n-72*3);
 assert.deepEqual(retireApartmentCeiling(T,primitives),{lamps:0,ribs:0});
 for(const x of primitives)x.geometry.dispose();
});
test('apartment ceiling has real folded casings, stays within room bounds and uses small sector batches',()=>{
 const mats=new Map(['Toiture technique','Cadres anthracite','Métal brossé'].map(name=>[name,new T.MeshStandardMaterial()]));
 const kit=createAegisCeilingKit(T,mats,APARTMENT_CEILING_ZONES,{low:true}),m=kit.stats();
 assert.equal(m.zones,7);assert.equal(m.vents,4);assert.ok(m.luminaires>=22);
 assert.ok(m.batches<=28&&m.triangles<4300,JSON.stringify(m));
 for(const [i,child] of kit.root.children.entries()){
  const b=new T.Box3().setFromObject(child),[x,z,u,v]=APARTMENT_CEILING_ZONES[i].bounds;
  assert.ok(b.min.x>=x-.002&&b.max.x<=u+.002&&b.min.z>=z-.002&&b.max.z<=v+.002,child.name);
  assert.ok(b.min.y>3.41&&b.max.y<=3.65,child.name);
  assert.ok(child.children.every(o=>!o.castShadow),'no new shadow pass geometry');
 }
 kit.applyPlayer({x:6.3,z:-6.25,elevation:0});
 assert.equal(kit.root.children.find(o=>o.name.endsWith('/ tenues')).visible,true);
 assert.equal(kit.root.children.find(o=>o.name.endsWith('/ gym')).visible,false);
 kit.applyPlayer({x:6.3,z:-6.25,elevation:-4.6});
 assert.ok(kit.root.children.every(o=>!o.visible));
 kit.applyPlayer(null);assert.ok(kit.root.children.every(o=>o.visible));
 kit.setVisible(false);assert.equal(kit.root.visible,false);
 kit.dispose();for(const m of mats.values())m.dispose();
});
