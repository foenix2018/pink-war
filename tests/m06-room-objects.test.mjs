import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import * as L from '../dist/m06-layout.js';
import {FOUNDRY_OBJECT_EDITS,SHOP_ROLES,createFoundryRoomObjects} from '../dist/m06-room-objects.js';
test('every replacement fills its existing cover or desk footprint without clipping circulation',()=>{
 const target=L.buildCollisions().filter(o=>FOUNDRY_OBJECT_EDITS.includes(o.kind));
 const furniture=L.midChapterSpaces().furniture;
 const M=Object.fromEntries(['plate','dark','steel','yellow','oxidised','rust','screen','ledCyan','ledWhite'].map(s=>[s,new T.MeshStandardMaterial()]));
 const root=new T.Group(),set=createFoundryRoomObjects(T,root,M,{low:true});
 for(const o of [...target,...furniture]){
  const style=o.room?SHOP_ROLES[o.room]:o.kind;
  set.build(o,style);
  const object=root.children[0].children.at(-1),box=new T.Box3().setFromObject(object);
  const x=o.w===undefined?o.hx:o.w/2,z=o.d===undefined?o.hz:o.d/2;
  for(const [delta,limit] of [[box.max.x-o.x,x],[o.x-box.min.x,x],[box.max.z-o.z,z],[o.z-box.min.z,z]])assert.ok(delta<=limit+.025,`${style}: ${delta} > ${limit}`);
  assert.ok(box.max.y<=o.y+(o.height??o.h)+.05);
 }
 const stats=set.finish();
 assert.equal(target.length,18);
 assert.ok(stats.output<27&&stats.savedDraws>360);
});
