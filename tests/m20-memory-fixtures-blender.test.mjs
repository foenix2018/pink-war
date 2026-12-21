import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {renderM20MemoryGalleryFinish} from '../dist/m20-memory-gallery-finish.js';
import {loadMemoryFixtures} from '../dist/m20-memory-fixtures-blender.js';
const bridges=[{id:'link-3',x:-20,z:-45,w:80,d:14,height:12}];
const rooms=[{id:'sector-4',x:20,z:-45,w:36,d:36,height:12,h:7}];
test('Replace only housing and lens along ten arch bays, not the existing illumination',()=>{
 const stock=[],keep=[],replace=[];
 const cap=(sink,name)=>(...a)=>sink.push([name,...a]);
 for(const [sink,fixture] of [[stock,false],[keep,true]])renderM20MemoryGalleryFinish(bridges,rooms,{
  box:cap(sink,'box'),beam:cap(sink,'beam'),light:cap(sink,'light'),...(fixture?{fixtureBox:cap(replace,'box')}:{})
 });
 assert.deepEqual([...keep,...replace].map(x=>JSON.stringify(x)).sort(),stock.map(x=>JSON.stringify(x)).sort());
 assert.equal(replace.length,20);assert.equal(keep.filter(x=>x[0]==='light').length,8);
 assert.equal(replace.filter(x=>x[4]===1.96).length,10);
 assert.ok(replace.every(x=>x[2]>16.1));
});
test('Fixture fits under the original overhead steel rail; no low-hanging parts',()=>{
 const b=readFileSync(new URL('../dist/assets/m20/memoires-luminaires.glb',import.meta.url));
 const j=JSON.parse(b.subarray(20,20+b.readUInt32LE(12))),p=j.meshes.flatMap(m=>m.primitives);
 assert.ok(j.meshes.length===2&&j.materials.length===2&&b.length<650000);
 for(const prim of p){
  const a=j.accessors[prim.attributes.POSITION];
  assert.ok(a.min[0]>-1&&a.max[0]<1&&a.min[1]>-.08&&a.max[1]<.05&&a.min[2]>-.123&&a.max[2]<.123);
 }
});
test('Missing Blender fixture leaves the original set on',async()=>{
 const stock={visible:true};
 const kit=loadMemoryFixtures({}, {},[[0,0,0]],stock,{loadAsync:()=>Promise.reject(Error('offline'))});
 assert.equal(await kit.ready,false); assert.equal(stock.visible,true);
});
