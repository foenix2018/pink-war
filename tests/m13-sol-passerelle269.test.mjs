import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {archiveDeckUV269} from '../dist/m13-passerelle-archives-v268.js';

test('atlas wraps zero times over the full 28 × 7 m bridge and preserves equal texel density',()=>{
 assert.deepEqual(archiveDeckUV269(-15,8.5),[0,0]);assert.deepEqual(archiveDeckUV269(13,15.5),[1,1]);
 assert.deepEqual(archiveDeckUV269(-1,12),[.5,.5]);
 const u=archiveDeckUV269(0,12)[0]-.5,v=archiveDeckUV269(-1,13)[1]-.5;
 assert.ok(Math.abs(u*1024-v*256)<.00001);
});
test('both WebP profiles are small and leave the two existing Blender meshes untouched',()=>{
 const checks={compact:'cc6d4eab932f4562a39694c6a971d16fe077cd5ce1281f77fe3075e150c37f6b',standard:'32b648277b6c94f444dc128ff2db0c24797b49ac571bb7a611d3cfdf8602abad'};
 for(const [q,sha] of Object.entries(checks)){
  const suf=q==='compact'?'-compact':'',l=readFileSync(new URL('../dist/assets/m13/refit269/acier-antiderapant'+suf+'.webp',import.meta.url));
  assert.equal(l.toString('ascii',8,12),'WEBP');assert.ok(l.length<(suf?16000:75000));
  const glb=readFileSync(new URL('../dist/assets/m13/refit268/'+q+'.glb.gz',import.meta.url));
  assert.equal(createHash('sha256').update(glb).digest('hex'),sha);
 }
});
