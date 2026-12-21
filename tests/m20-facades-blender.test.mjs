import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync as read} from 'node:fs';
import {facadePose,loadM20FacadeSkins} from '../dist/m20-facades-blender.js';
test('The three detailed claddings fit wholly on their existing 13 m exterior wall modules',()=>{
 const b=read(new URL('../dist/assets/m20/veille-facades-droites.glb',import.meta.url));
 const j=JSON.parse(b.subarray(20,20+b.readUInt32LE(12)));
 assert.equal(j.meshes.length,3);assert.equal(j.materials.length,1);assert.ok(b.length<900000);
 for(const id of [1,2,5]){
  const n=j.nodes.find(x=>x.name===`Facade_S${id}`), p=j.meshes[n.mesh].primitives[0],a=j.accessors[p.attributes.POSITION];
  assert.ok(a.min[0]>-6.49&&a.max[0]<6.49&&a.min[1]>.22&&a.max[1]<6.72&&a.min[2]>.1&&a.max[2]<.90);
  assert.ok(p.attributes.COLOR_0!==undefined&&j.accessors[p.indices].count/3<4200);
 }
});
test('Facing is computed from the real wall normal and original anchor',()=>{
 const w={x:-78,y:12,z:46.5};
 assert.deepEqual(facadePose({w,normal:[-1,0]}),[-78,12,46.5,-Math.PI/2]);
});
test('If the authored panel mesh fails, original panels and door logic are not changed',async()=>{
 const stock=[{visible:true}];const kit=loadM20FacadeSkins({}, {},[],stock,{loadAsync:()=>Promise.reject(Error('offline'))});
 assert.equal(await kit.ready,false); assert.ok(stock[0].visible);
});
