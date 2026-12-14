import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {AQUEDUCTS,terrainHeight,waterAt,riverInfo} from '../dist/foret.js';
import {buildCollisions} from '../dist/m07-layout.js';
import {m07PileFootSpec,makeM07PileFoot} from '../dist/m07-aqueduct-piles.js';

function get(a,i){
 const x=a.x0+(a.x1-a.x0)*i/a.piers,z=a.z0+(a.z1-a.z0)*i/a.piers;
 return m07PileFootSpec(x,z,terrainHeight(x,z),waterAt(x,z),riverInfo(x,z));
}
test('only the two piles affected by water at the old aqueduct are dressed',()=>{
 const a=AQUEDUCTS[0],found=[];
 for(let i=0;i<=a.piers;i++){
  const p=get(a,i);
  if(p)found.push([i,p.kind]);
 }
 assert.deepEqual(found,[[7,'courant'],[8,'berge']]);
});
test('stone foot begins in the bed, rejoins the upper shaft and does not widen collision',()=>{
 for(const i of [7,8]){
  const p=get(AQUEDUCTS[0],i),g=makeM07PileFoot(T,{...p,seed:i*3.31}),v=g.attributes.position,c=g.attributes.color;
  assert.ok(p.base<p.ground-.50&&p.base+p.lift>p.water+.45);
  for(let k=0;k<v.count;k++){
   assert.ok(Math.abs(v.getX(k))<=.816);assert.ok(Math.abs(v.getZ(k))<=1.116);
   assert.ok(c.getX(k)>0&&c.getX(k)<1);
  }
  assert.ok(c.getX(1)<c.getX(v.count-4));
  const top=Array.from({length:9},(_,j)=>v.getY(v.count-9+j));
  assert.ok(top.every(y=>Math.abs(y-p.lift)<1e-5));
  const solid=buildCollisions().find(b=>b.kind==='pier'&&Math.abs(b.x-p.x)<.001&&Math.abs(b.z-p.z)<.001);
  assert.ok(solid&&solid.hx===1.1&&solid.hz===1.1);
  g.dispose();
 }
});
