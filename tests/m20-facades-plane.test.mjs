import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync as read} from 'node:fs';
test('The cladding skin and every facing panel share flat parallel datums',()=>{
 const b=read(new URL('../dist/assets/m20/veille-facades-droites.glb',import.meta.url));
 const len=b.readUInt32LE(12),j=JSON.parse(b.subarray(20,20+len));
 for(const m of j.meshes){
  const p=m.primitives[0],a=j.accessors[p.attributes.POSITION],v=j.bufferViews[a.bufferView];
  const start=28+len+v.byteOffset+(a.byteOffset??0);
  let faces=0;
  for(let i=0;i<a.count;i++){const z=b.readFloatLE(start+i*(v.byteStride??12)+8);if(Math.abs(z-.261)<1e-5)faces++;assert.ok(z<.42);}
  assert.ok(faces>=100);
 }
});
