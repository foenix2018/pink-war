import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {veilleLuminaireAnchor,loadVeilleLuminaires} from '../dist/m20-veille-luminaires.js';
test('The four visual batches stay within the existing support envelopes',()=>{
 const b=readFileSync(new URL('../dist/assets/m20/veille-memorial-luminaires.glb',import.meta.url));
 const len=b.readUInt32LE(12),g=JSON.parse(b.subarray(20,20+len));
 assert.ok(b.length<700000);assert.equal(g.meshes.length,4);
 assert.equal(g.materials.filter(m=>m.emissiveFactor?.some(x=>x>0)).length,3);
 for(const m of g.meshes)for(const p of m.primitives){
  const a=g.accessors[p.attributes.POSITION];
  assert.ok(a.min[0]>=-2&&a.max[0]<=2&&a.min[1]>.08&&a.max[1]<7&&a.min[2]>-.9&&a.max[2]<.45,JSON.stringify(a));
 }
 assert.deepEqual(veilleLuminaireAnchor({x:25,y:12,z:29}),[25,12,29]);
});
test('Stock artwork remains visible on a loader error',async()=>{
 const stock={visible:true};
 const kit=loadVeilleLuminaires({}, {x:25,y:12,z:29},stock,{loadAsync:()=>Promise.reject(Error('offline'))});
 assert.equal(await kit.ready,false); assert.equal(stock.visible,true);
});
