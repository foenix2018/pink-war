import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {DEPOT,extraObstacles} from '../dist/m03-layout.js';
import {m03BackOfHouse,attachM03BackOfHouse} from '../dist/m03-back-of-house.js';
const meta=JSON.parse(readFileSync(new URL('../dist/assets/m03/vesper-sector.json',import.meta.url),'utf8'));
const walls=extraObstacles();
test('faceted rear ventilation does not touch the clinic entrance or the loading door',()=>{
 const parts=m03BackOfHouse(meta,walls);
 assert.deepEqual(parts.map(v=>v.faces.length),[42,39]);
 for(const [i,p] of parts.entries())for(const {pts} of p.faces)for(const [x,y,z] of pts){
  if(i===0){assert.ok(x>-46&&x< -12);assert.ok(z>=53.114&&z<54.1);assert.ok(y>4.5&&y<8.5);}
  else{assert.ok(x>DEPOT.x1&&x<DEPOT.x2);assert.ok(z>=.993&&z<1.8);assert.ok(y>5.7&&y<12);}
 }
 assert.deepEqual(m03BackOfHouse({colliders:[]},walls),[]);
});
test('both sets of rear relief stay in six batches with usable normals',()=>{
 const parent=new T.Group();
 const M=Object.fromEntries(['paint','dark','galva','concrete'].map(k=>[k,new T.MeshStandardMaterial()]));
 const stats=attachM03BackOfHouse(T,parent,meta,walls,M);
 assert.deepEqual(stats,{surfaces:2,batches:6,triangles:210});
 for(const m of parent.children){
  const n=m.geometry.attributes.normal;
  for(let i=0;i<n.count;i++)assert.ok(Math.hypot(n.getX(i),n.getY(i),n.getZ(i))>.98);
 }
});
