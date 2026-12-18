import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {TOWERS,buildCollisions,createTraversal,INTERACTIONS} from '../dist/m12-layout.js';

const source=n=>readFileSync(new URL('../dist/'+n,import.meta.url),'utf8');
test('only the final-quay tower is swapped; native asset is retained as fallback',()=>{
 const art=source('m12-art.js'),module=source('m12-vigie-quai-v251.js');
 assert.match(module,/x===129&&z===42&&y===4&&h===7/);
 assert.equal(TOWERS.filter(([x,z,y,h])=>x===129&&z===42&&y===4&&h===7).length,1);
 assert.match(art,/if\(t!==relayTower241&&t!==quayTower251\)tower\(\.\.\.t\)/);
 assert.match(art,/tower\(\.\.\.quayTower251,drawBox,drawMesh\)/);
 assert.match(module,/depthWrite=false/);assert.match(module,/reflectionMap\?\.\(\)/);
 assert.match(module,/source=light\(/);assert.match(art,/vigie251\.ready/);
});
test('both Blender profiles remain local, contain nine-meter silhouettes and stay under the old rotating beacons budget',()=>{
 for(const profile of ['','-compact']){
  const buf=readFileSync(new URL('../dist/assets/m12/refit251/vigie-quai-v251'+profile+'.glb.gz',import.meta.url));
  assert.ok(buf.length<7000);
  const glb=gunzipSync(buf);const model=JSON.parse(glb.toString('utf8',20,20+glb.readUInt32LE(12)));
  const p=model.meshes.flatMap(m=>m.primitives);
  assert.equal(model.materials.length,5);
  assert.ok(p.reduce((a,b)=>a+model.accessors[b.indices].count/3,0)<320);
  const pos=p.map(s=>model.accessors[s.attributes.POSITION]);
  assert.ok(pos.every(b=>b.min[0]>127.25&&b.max[0]<130.76&&b.min[2]>40.45&&b.max[2]<43.58&&b.min[1]>=4));
  assert.ok(Math.max(...pos.map(b=>b.max[1]))>12.90);
 }
});
test('the evacuation control and walking surface at its approach were not repurposed',()=>{
 const p=INTERACTIONS.find(s=>s.id==='evacuation');
 assert.equal(p.x,128);assert.equal(p.z,49);
 for(let x=118;x<=128;x++)assert.equal(createTraversal().height(x,49,0,4.1),4);
 assert.ok(buildCollisions().length>0);
});
