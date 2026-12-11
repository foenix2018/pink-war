import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {ARCHIVE_ROOMS,createPrologueArchive} from '../dist/m00-archive-interiors.js';
const canvas=()=>({getContext:()=>new Proxy({}, {get:()=>()=>{},set:()=>true})});
for(const id of Object.keys(ARCHIVE_ROOMS)){
 test(id+' has a clear framed view, bounded materials and correctly managed scene resources',()=>{
  const shell=createPrologueArchive(T,id,{furnished:false,makeCanvas:canvas});
  const room=createPrologueArchive(T,id,{makeCanvas:canvas});
  const a=shell.stats(),b=room.stats();
  assert.ok(a.parts<=6&&b.parts>100&&b.draws<23);
  assert.ok(b.triangleCount<30000);
  assert.deepEqual(room.camera.position.toArray(),shell.camera.position.toArray());
  const nodes=room.scene.getObjectsByProperty('isMesh',true);
  assert.ok(nodes.length>7);
  for(const n of nodes){
   n.geometry.computeBoundingSphere();assert.ok(Number.isFinite(n.geometry.boundingSphere.radius));
  }
  room.dispose();shell.dispose();assert.equal(room.scene.children.length,0);
 });
}
