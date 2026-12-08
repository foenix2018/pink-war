import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {Assembly} from '../dist/geo.js';
import {extraObstacles} from '../dist/m03-layout.js';
import {addDepotLoad} from '../dist/m03-depot-loads.js';

const M=Object.fromEntries(['cardboard','wood','dark','white','steel'].map(n=>[n,new T.MeshStandardMaterial()]));
test('N03 depot load variants respect the original floor-cargo collision envelopes',()=>{
 const c=extraObstacles().filter(o=>o.look==='depot-crate');
 assert.equal(c.length,3);
 for(const o of c)for(let variant=0;variant<3;variant++){
  const a=new Assembly(),root=new T.Group();
  addDepotLoad(T,a,M,{x:o.x,y:o.y,z:o.z,w:o.hx*2,d:o.hz*2,h:o.height,variant,low:true});
  const meshes=a.build(root),b=new T.Box3().setFromObject(root);
  assert.ok(b.min.x>=o.x-o.hx-.002&&b.max.x<=o.x+o.hx+.002&&b.min.z>=o.z-o.hz-.002&&b.max.z<=o.z+o.hz+.002,JSON.stringify(b));
  assert.ok(Math.abs(b.min.y-o.y)<.003&&b.max.y<=o.y+o.height+.002,JSON.stringify(b));
  assert.ok(b.max.y>o.y+o.height-.014);
  assert.ok(meshes.length<=5);
 }
});
test('N03 a rack bay can batch multiple load silhouettes without extending beyond the shelf',()=>{
 const a=new Assembly(),root=new T.Group();
 const span=[[-.54,0],[.54,1],[-.54,2],[.54,0]];
 span.forEach(([x,variant],n)=>addDepotLoad(T,a,M,{x,y:1.70,z:n*1.25,w:1.02,d:1.02,h:.75,variant,low:true}));
 const meshes=a.build(root),b=new T.Box3().setFromObject(root);
 assert.ok(meshes.length<=5);
 assert.ok(b.min.y>=1.699&&b.max.y<=2.451);
 assert.ok(b.min.z>=-.511&&b.max.z<=4.261);
 const tris=meshes.reduce((n,m)=>n+(m.geometry.index?.count??m.geometry.attributes.position.count)/3,0);
 assert.ok(tris>=350&&tris<2100,tris);
});
