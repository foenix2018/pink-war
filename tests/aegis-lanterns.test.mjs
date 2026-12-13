import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {deckUV} from '../dist/aegis-bounce.js';
import {refugeFloorCells} from '../dist/aegis-refuge-floors.js';
import {APARTMENT_V3_FLOORS} from '../dist/aegis-apartment-v3.js';
import {createLanterns} from '../dist/aegis-lanterns.js';
import {createCourTree} from '../dist/aegis-cour-tree.js';

test('Each refuge floor samples its own part of the irradiance map',()=>{
 for(const r of [...refugeFloorCells(),...APARTMENT_V3_FLOORS]){
  const floor=Math.round(-r.y/4.6);
  for(const x of [r.x1,r.x2])for(const z of [r.z1,r.z2]){
   const [u,v]=deckUV(x,r.y,z);
   assert.ok(u>0&&u<1&&3*v>floor&&3*v<floor+1,r.id);
  }
 }
});

function mockCanvas(t){
 const old=globalThis.document;
 t.after(()=>{if(old)globalThis.document=old;else delete globalThis.document;});
 const ctx=new Proxy({},{get:(_,key)=>String(key).endsWith('Gradient')?()=>({addColorStop(){}}):()=>{}});
 globalThis.document={createElement:()=>({getContext:()=>ctx})};
}

for(const low of [true,false])test('Batched refuge fittings and courtyard animation / '+(low?'mobile':'full'),t=>{
 mockCanvas(t);
 const base=new T.MeshStandardMaterial(),lamps=[];
 const tree=createCourTree(T,{low,bark:base,pink:base,steel:base,stone:base,soil:base});
 const crown=tree.root.children.find(m=>m.morphTargetInfluences);
 assert.ok(crown);tree.update(1);assert.ok(crown.morphTargetInfluences[0]>0);
 const art=createLanterns(T,{low,wood:base,metal:base,dark:base,cloth:base,lamps});
 const yard={x:0,z:30,elevation:-4.6};
 art.update(0,yard);
 const petals=art.root.children.find(m=>m.isInstancedMesh);
 assert.equal(petals.count,low?42:112);
 const old=petals.instanceMatrix.array.slice();
 art.update(1,yard);assert.notDeepEqual(old,petals.instanceMatrix.array);
 let draws=0;
 art.root.traverseVisible(node=>{
  if(node.isMesh){draws++;node.geometry.computeBoundingSphere();assert.ok(Number.isFinite(node.geometry.boundingSphere.radius));}
  assert.ok(!node.isLight);
 });
 assert.ok(draws>0&&draws<40,draws);
 for(const l of lamps)assert.ok([l.x,l.y,l.z,l.color,l.intensity].every(Number.isFinite));
 art.setCutaway(true);art.update(2,null);
 assert.ok(!art.root.children.some(m=>m.visible));
 art.setCutaway(false);art.update(3,{x:-6,z:-9,elevation:0});
 assert.ok(!petals.visible);
 let released=0;petals.addEventListener('dispose',()=>released++);
 art.dispose();tree.dispose();base.dispose();assert.equal(released,1);
});
