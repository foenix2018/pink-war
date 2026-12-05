import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {Assembly} from '../dist/geo.js';
import {addM01WorkbenchKit,M01_WORKBENCH_KIT} from '../dist/m01-workbench-kit.js';
test('four groups of tools fit onto both versions of the existing shelf',()=>{
 const mats={steel:new T.MeshStandardMaterial(),dark:new T.MeshStandardMaterial()};
 for(const replacement of [false,true]){
  const a=new Assembly(),g=new T.Group();
  const stats=addM01WorkbenchKit(T,a,mats,{replacement});
  assert.equal(stats.kitGroups,4);a.build(g);
  assert.ok(g.children.length<=6);
  const bounds=new T.Box3().setFromObject(g),surface=replacement?M01_WORKBENCH_KIT.replacementSurface:M01_WORKBENCH_KIT.fallbackSurface;
  assert.ok(bounds.min.y>=surface-.002&&bounds.max.y<surface+.51);
  assert.ok(bounds.min.x>-46&&bounds.max.x<-42);
  assert.ok(bounds.min.z>15.50&&bounds.max.z<16.50);
  let cost=0;g.traverse(m=>{if(m.isMesh)cost+=(m.geometry.index?.count??m.geometry.attributes.position.count)/3;});
  assert.ok(cost<2900);
 }
});
