import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.module.min.js';
import {COVER,buildCollisions,createTraversal} from '../dist/m11-layout.js';
import {buildM11RoadFurniture,roadFurnitureFamily,roadFurnitureGeometry} from '../dist/m11-road-furniture.js';

test('five road furniture styles keep the established 11 collision and ground footprints',()=>{
 const collisions=buildCollisions().filter(o=>o.kind==='cover'),terrain=createTraversal();
 assert.equal(collisions.length,COVER.length);
 const mesh=[],parts=[];
 const kit={sector(){},quad(){},add(g,m,at){mesh.push({bounds:g.computeBoundingBox()??g.boundingBox,m,at});g.dispose();},box(at,size,mat){parts.push({at,size,mat});}};
 const f=buildM11RoadFurniture(T,kit,COVER,{low:true});
 assert.equal(f.count,11);assert.deepEqual(f.families,{dam:5,helix:2,civic:2,control:1,aegis:1});
 assert.equal(Object.keys(f.families).length,5);
 assert.equal(mesh.length,f.count*3);assert.ok(f.profileTriangles<1550);
 for(const {at:[x,y,z],bounds:b} of mesh){
  const c=collisions.find(c=>c.x===x&&c.z===z&&c.y===y);
  assert.ok(c);
  assert.equal(terrain.height(x,z),y);
  assert.ok(b.max.x<=c.hx+1e-5&&-b.min.x<=c.hx+1e-5&&b.max.y<=c.height+1e-5&&b.min.y>=0&&b.max.z<=c.hz+1e-5&&-b.min.z<=c.hz+1e-5);
 }
 const foundations=parts.filter(({size})=>size[1]===.068);
 assert.equal(foundations.length,22);
 for(const {at:[x,y,z],size} of foundations)assert.ok(collisions.some(c=>Math.abs(Math.abs(x-c.x)-.91)<1e-7&&z===c.z&&Math.abs(y-size[1]/2-c.y)<1e-7));
 assert.deepEqual([2,8,12,25,32].map(roadFurnitureFamily),['helix','civic','control','dam','aegis']);
});

test('cast covers use cut corners, finite normals and a correctly wound lid',()=>{
 const g=roadFurnitureGeometry(T,[[.05,1.3,.4,.14],[.99,1.21,.34,.15],[1.10,1.13,.29,.12]]);
 const normals=g.getAttribute('normal'),p=g.getAttribute('position');
 assert.ok(normals.getZ(0)>.5);
 assert.ok(normals.getY(normals.count-1)>.999);
 assert.ok(p.count/3===38&&[...p.array,...normals.array].every(Number.isFinite));
 g.dispose();
});
