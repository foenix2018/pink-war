import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {COMBAT_STATIONS} from '../dist/m03-layout.js';
import {createAnnexCabinet} from '../dist/m03-annex-cabinet.js';

const materials=Object.fromEntries(['paint','galva','dark','black','white','red','rubber','glass','neonCyan'].map(n=>[n,new T.MeshStandardMaterial()]));
const fixture=COMBAT_STATIONS.find(o=>o.kind==='medical-island'&&o.prop==='cabinet');
test('the annex cabinet is grounded and stays inside the authored medical-room obstacle',()=>{
 assert.deepEqual([fixture.x,fixture.z,fixture.hx,fixture.hz,fixture.height],[-40,43,1.2,.65,1.8]);
 const meta=JSON.parse(readFileSync(new URL('../dist/assets/m03/vesper-sector.json',import.meta.url)));
 const clearance=.31;
 for(const c of meta.colliders.filter(c=>c.label==='lit médical'&&c.z1<fixture.z+fixture.hz+clearance&&c.z2>fixture.z-fixture.hz-clearance))
  assert.ok(c.x1>=fixture.x+fixture.hx+clearance||c.x2<=fixture.x-fixture.hx-clearance,JSON.stringify(c));
 for(const low of [true,false]){
  const cabinet=createAnnexCabinet(T,{w:fixture.hx*2,d:fixture.hz*2,h:fixture.height,M:materials,low});
  const b=new T.Box3().setFromObject(cabinet);
  assert.ok(Math.max(Math.abs(b.min.x),Math.abs(b.max.x))<=fixture.hx+.002);
  assert.ok(Math.max(Math.abs(b.min.z),Math.abs(b.max.z))<=fixture.hz+.002,JSON.stringify(b));
  assert.ok(b.min.y>=-.002&&b.min.y<.003);
  assert.ok(b.max.y<=fixture.height+.003&&b.max.y>fixture.height-.04);
  assert.ok(cabinet.children.length>=7&&cabinet.children.length<=9);
  let tris=0;
  cabinet.traverse(o=>{assert.ok(!o.isLight);if(o.isMesh)tris+=(o.geometry.index?.count??o.geometry.attributes.position.count)/3;});
  assert.ok(tris>=1200&&tris<2200,tris);
 }
});
