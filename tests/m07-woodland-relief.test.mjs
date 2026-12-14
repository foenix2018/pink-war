import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {scatter,terrainHeight,m07WoodlandDelta,PATH,PATH_EAST,RIVER,AQUEDUCTS} from '../dist/foret.js';
import {woodlandRockGeometry,woodlandRockFootprint} from '../dist/m07-woodland-relief.js';
import {buildCollisions,createTraversal} from '../dist/m07-layout.js';

test('local slopes stay gradual and keep both trails, water and arches at original levels',()=>{
 let up=0,down=0;
 for(let x=-97;x<-19;x+=1.2)for(let z=-12;z<76;z+=1.2){
  const y=m07WoodlandDelta(x,z),dx=m07WoodlandDelta(x+.1,z)-y,dz=m07WoodlandDelta(x,z+.1)-y;
  up=Math.max(up,y);down=Math.min(down,y);assert.ok(Math.hypot(dx,dz)<.039);
 }
 assert.ok(up>1&&up<=1.65&&down<-.22&&down>=-.43);
 const tracks=[PATH,PATH_EAST,...AQUEDUCTS.map(a=>[[a.x0,a.z0],[a.x1,a.z1]])];
 for(const p of tracks)for(let i=1;i<p.length;i++){
  const [ax,az]=p[i-1],[bx,bz]=p[i];
  for(let j=0;j<=16;j++){const t=j/16;assert.equal(m07WoodlandDelta(ax+(bx-ax)*t,az+(bz-az)*t),0);}
 }
 for(const p of RIVER)assert.equal(m07WoodlandDelta(p.x,p.z),0);
 assert.equal(createTraversal().height(-87,37),terrainHeight(-87,37));
});
test('existing plants and loose stones preserve the exact horizontal layout',()=>{
 const w=scatter(42),expected={trees:'686d2c6f08287759e7f7d0b6645e42a1842038dd',grass:'523a061d266f9b066053cd1fed6c4d0db81a7cd9',
   ferns:'4a18f7cbf7b4d66fcf4e6d470b720c4c4a09d414',rocks:'59066baae2ff33e7d1e3dfd008f2efe18eb34450'};
 for(const [key,digest] of Object.entries(expected)){
  assert.equal(createHash('sha1').update(JSON.stringify(w[key].map(({y,...r})=>r))).digest('hex'),digest);
 }
 assert.equal(w.trees.length,1300);
 for(const t of w.trees)assert.ok(Math.abs(t.y+.1-terrainHeight(t.x,t.z))<1e-8);
});
test('eleven stones are grounded in one rock mesh and only four have colliders',()=>{
 const r=scatter(42).woodlandStones,g=woodlandRockGeometry(T,r,terrainHeight),p=g.attributes.position;
 assert.equal(r.length,11);assert.ok(p.count/3<680);
 assert.equal(p.count,g.attributes.uv.count); assert.ok(g.attributes.normal.array.every(Number.isFinite));
 for(const b of r){
  assert.ok(woodlandRockFootprint(b,b.x,b.z));assert.equal(b.y,terrainHeight(b.x,b.z));
  const bg=woodlandRockGeometry(T,[b],terrainHeight).attributes.position;
  let below=0,above=0;
  for(let i=0;i<bg.count;i++){
   const h=bg.getY(i)-terrainHeight(bg.getX(i),bg.getZ(i));
   if(h<-.27)below++;if(h>.125)above++;
  }
  assert.ok(below>8&&above>8);if(b.solid)assert.ok(bg.count>110);
 }
 const boxes=buildCollisions().filter(x=>x.kind==='woodland-outcrop');
 assert.equal(boxes.length,4);assert.deepEqual(boxes.map(({x,z,yaw})=>[x,z,yaw]),r.filter(r=>r.solid).map(r=>[r.x,r.z,-r.yaw]));
});
