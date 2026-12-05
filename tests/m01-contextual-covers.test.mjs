import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {chapterCovers} from '../dist/fps-level-layout.js';
import {createFunctionalProp} from '../dist/functional-props.js';
import {extensionObstacles} from '../dist/m01-extension-layout.js';

test('Caserne and greenhouse get distinct silhouettes without altering the cover volumes',()=>{
 const covers=chapterCovers('m01');
 assert.deepEqual(covers.map(c=>[c.id,c.prop,c.x,c.z,c.hx,c.hz,c.height]),[
  ['fps-m01-cour','station-rescue-cases',-86,38,1.4,.65,1.15],
  ['fps-m01-serre','greenhouse-irrigation-head',30,-92,1.4,.65,1.15],
 ]);
 const physical=extensionObstacles();
 for(const c of covers)assert.ok(physical.some(x=>x.id===c.id&&x.x===c.x&&x.z===c.z&&x.height===c.height&&x.cover));
});
for(const low of [false,true])test('distinct static PBR meshes fit their shared ground envelope (low='+low+')',()=>{
 const M=Object.fromEntries(['steel','paint','dark','rubber'].map(n=>[n,new T.MeshStandardMaterial()]));
 const each=chapterCovers('m01').map(c=>createFunctionalProp(T,c.prop,{w:c.hx*2,d:c.hz*2,h:c.height,low,compact:true,M}));
 assert.notEqual(each[0].name,each[1].name);
 for(const root of each){
  const b=new T.Box3().setFromObject(root);
  assert.ok(root.children.length<=4&&root.children.length>=2);
  assert.ok(b.min.x>=-1.402&&b.max.x<=1.402,JSON.stringify(b));
  assert.ok(b.min.z>=-.652&&b.max.z<=.652,JSON.stringify(b));
  assert.ok(b.min.y>=-.002&&b.min.y<.015&&b.max.y>1.0&&b.max.y<=1.153,JSON.stringify(b));
  const triangles=root.children.reduce((sum,m)=>sum+(m.geometry.index?.count??m.geometry.attributes.position.count)/3,0);
  assert.ok(triangles>=560&&triangles<4700,triangles);
 }
});
