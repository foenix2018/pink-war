import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.module.min.js';
import {FREIGHT_GROUPS,m07FreightPlacements,attachM07CourtFreight} from '../dist/m07-court-freight.js';
import {FREIGHT_MESH} from '../dist/m07-court-freight-mesh.js';
import {FREIGHT_MESH as COMPACT} from '../dist/m07-court-freight-compact.js';
import {terrainHeight} from '../dist/foret.js';
import {buildCollisions} from '../dist/m07-layout.js';
test('Twelve crates keep their original feet and top near the same cover height',()=>{
 const placements=m07FreightPlacements(terrainHeight);
 assert.equal(placements.length,12);
 const cover=buildCollisions().filter(o=>o.kind==='crates');
 for(const p of placements){
  assert(cover.some(b=>Math.abs(p.x-b.x)<=b.hx-.7&&Math.abs(p.z-b.z)<=b.hz-.7));
  assert.equal(p.y,terrainHeight(p.x,p.z));
 }
 assert.equal(FREIGHT_GROUPS.length,5);
 for(const group of [...FREIGHT_MESH,...COMPACT])for(const [v] of group)for(const [x,y,z] of v){
  assert(Math.abs(x)<.708&&Math.abs(z)<.708);assert(y>=-.002&&y<1.10);
 }
});
test('Two actual instanced geometry batches share one material for all twelve crates',()=>{
 const group=attachM07CourtFreight(T,new T.Scene(),terrainHeight);
 assert.equal(group.children.length,2);
 assert(group.children.every(m=>m.isInstancedMesh&&m.geometry.index));
 assert.equal(group.children[0].material,group.children[1].material);
 assert.equal(group.children.reduce((sum,m)=>sum+m.count,0),12);
});
test('Compact layout loads no HD geometry and retains markedly fewer triangles',async()=>{
 const low=attachM07CourtFreight(T,new T.Scene(),terrainHeight);
 const high=attachM07CourtFreight(T,new T.Scene(),terrainHeight,{low:false});await high.ready;
 const triangles=group=>group.children.reduce((sum,m)=>sum+m.count*m.geometry.index.count/3,0);
 assert(triangles(low)<triangles(high)*.32);
 assert(triangles(high)<30000);
});
