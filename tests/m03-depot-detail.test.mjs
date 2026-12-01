import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {DEPOT,extraObstacles,INTERACTIONS} from '../dist/m03-layout.js';
import {createDepotContainer,createEnergyCellPallets} from '../dist/m03-depot.js';

const materials=()=>Object.fromEntries(['contA','contB','steel','dark','trafo','wood','cell'].map(k=>[k,k==='cell'?new T.MeshBasicMaterial():new T.MeshStandardMaterial()]));
const bounds=o=>new T.Box3().setFromObject(o);
const near=(a,b)=>assert.ok(Math.abs(a-b)<.002,a+' vs '+b);
const triangles=o=>{let n=0;o.traverse(m=>{if(m.isMesh)n+=(m.geometry.index?.count??m.geometry.attributes.position.count)/3;});return n;};

test('M03 depot ISO containers fit both original collision envelopes in both quality modes',()=>{
 const containers=extraObstacles().filter(o=>o.kind==='container'&&o.x>DEPOT.x1&&o.x<DEPOT.x2&&o.z>DEPOT.z1&&o.z<DEPOT.z2);
 assert.equal(containers.length,2);
 for(const low of [true,false])for(const o of containers){
  const m=createDepotContainer(T,o,materials(),low),b=bounds(m);
  near(b.min.x,o.x-o.hx);near(b.max.x,o.x+o.hx);
  near(b.min.z,o.z-o.hz);near(b.max.z,o.z+o.hz);
  near(b.min.y,o.y||0);near(b.max.y,(o.y||0)+o.height);
  assert.ok(triangles(m)>500&&triangles(m)<20000);
 }
});

test('M03 energy cells stay within the original two pallet footprints and low quality reduces triangles',()=>{
 const cell=INTERACTIONS.find(i=>i.id==='cellules'),M=materials();
 const rich=createEnergyCellPallets(T,cell,M),low=createEnergyCellPallets(T,cell,M,true);
 for(const model of [rich,low]){
  const b=bounds(model);
  near(b.min.x,cell.x+1.3-.55);near(b.max.x,cell.x+1.3+.55);
  near(b.min.z,cell.z-2.1);near(b.max.z,cell.z+2.1);
  near(b.min.y,0);assert.ok(b.max.y<=.72&&b.max.y>=.69);
  assert.ok(model.children.length<=5,'merged by material');
  assert.ok(triangles(model)<15000);
 }
 assert.ok(triangles(low)<triangles(rich)*.65);
});
