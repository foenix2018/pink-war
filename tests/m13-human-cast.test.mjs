import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {TANKS} from '../dist/m13-layout.js';
import {M13_HUMAN_CAST_URL,M13_HUMAN_NAMES,attachM13HumanCast} from '../dist/m13-human-cast.js';
import {OCCUPANT_URL} from '../dist/m13-occupant.js';

function fixtures(){
 const g=new T.BoxGeometry(),m=new T.MeshStandardMaterial({vertexColors:true});
 return TANKS.map(t=>{const o=new T.Mesh(g,m);o.position.y=t.y+.85+Math.max(0,t.h-4.8)*.21;
  o.visible=t.id.startsWith('bio-');return {id:t.id,o};});
}
test('BIO-LAB cast contains only three adult static meshes with different vertex colors',()=>{
 const packed=readFileSync(M13_HUMAN_CAST_URL),data=gunzipSync(packed);
 assert.ok(packed.length<180000);
 const glb=JSON.parse(data.subarray(20,20+data.readUint32LE(12)).toString());
 assert.deepEqual(glb.nodes.map(n=>n.name).sort(),[...M13_HUMAN_NAMES].sort());
 assert.equal(glb.images?.length??0,0);
 assert.equal(glb.animations?.length??0,0);
 const colors=new Set();
 for(const mesh of glb.meshes){
  assert.equal(mesh.primitives.length,1);
  const p=mesh.primitives[0],a=glb.accessors[p.attributes.POSITION];
  colors.add(p.attributes.COLOR_0);
  assert.ok(a.min[1]>=-.001&&a.max[1]>=1.68-.001&&a.max[1]<=1.81+.001);
  assert.ok(a.max[0]-a.min[0]<.8&&a.max[2]-a.min[2]<.6);
  assert.ok(glb.accessors[p.indices].count/3<=4200);
 }
 assert.equal(colors.size,3);
});
test('new models keep existing release visibility and sit on their platforms',async()=>{
 const people=fixtures(),asset=readFileSync(M13_HUMAN_CAST_URL);
 const a=attachM13HumanCast(T,people,{fetchImpl:async()=>new Response(asset)});
 assert.ok(await a.ready);
 assert.equal(a.stats().mode,'blender-humains');
 assert.ok(a.stats().triangles<38000);
 assert.equal(new Set(people.map(p=>p.o.geometry)).size,3);
 assert.equal(people.filter(p=>p.o.visible).length,4);
 for(const p of people){
  assert.ok(p.o.geometry.attributes.color);
  assert.ok(Math.abs(p.o.position.y-8.733)<.003);
 }
 a.dispose();
});
test('a failed high-detail load uses the previous small model safely',async()=>{
 const people=fixtures(),asset=readFileSync(OCCUPANT_URL);
 const a=attachM13HumanCast(T,people,{fetchImpl:async url=>url===OCCUPANT_URL?new Response(asset):new Response(null,{status:404})});
 assert.equal(await a.ready,false); assert.equal(a.stats().mode,'blender');assert.equal(people.filter(p=>p.o.visible).length,4);
 a.dispose();
});
