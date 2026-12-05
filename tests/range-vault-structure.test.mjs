import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.core.min.js';
import {RANGE_VAULT_SECTION,RANGE_VAULT_STATIONS,attachRangeVault} from '../dist/range-vault-structure.js';
import {createShootingRangeArt} from '../dist/shooting-range-art.js';

test('folded ceiling climbs away from the walls and the flight to all five stations stays clear',()=>{
 const s=RANGE_VAULT_SECTION;
 assert.equal(s.at(0)[0],-13.48);assert.equal(s.at(-1)[0],13.48);
 assert.ok(s.every((q,i)=>!i||q[0]>s[i-1][0]));
 for(const [x,base,top] of s){
  assert.ok(top>base&&top<=4.94);
  if(Math.abs(x)<10)assert.ok(base>4.35);
 }
 assert.equal(RANGE_VAULT_STATIONS.length,12);
 const art=createShootingRangeArt(T,new T.Scene(),{low:true});
 const roof=art.obstacles.find(o=>o.y>=4.93&&o.hz>50);
 assert.ok(roof);
 for(const x of [-9.2,-4.6,0,4.6,9.2])
  assert.ok(!art.obstacles.some(o=>o.y<3&&o.z>23&&o.z<24.5&&Math.abs(o.x-x)<o.hx));
 art.dispose();
});
test('all fixed folds are static, sector batched, with no added lights',()=>{
 const root=new T.Group();
 const mats=Object.fromEntries(['metal','trim','cyan','padding','wall'].map(k=>[k,new T.MeshStandardMaterial()]));
 const r=attachRangeVault(T,root,mats);
 assert.equal(root.children.length,r.batches); assert.ok(r.batches<=20);
 assert.ok(r.triangles<1200);assert.equal(r.minClearance,3.10);
 for(const o of root.children){
  assert.ok(o.isMesh&&o.userData.noWorldShadow&&!o.material.transparent);
  for(const a of Object.values(o.geometry.attributes))assert.ok(a.array.every(Number.isFinite));
 }
});
