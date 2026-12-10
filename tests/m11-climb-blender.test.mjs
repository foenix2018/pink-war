import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {createM11BlenderClimb,M11_CLIMB_RESOURCE} from '../dist/m11-climb-blender.js';
import {m11ClimbSpans} from '../dist/m11-climb-frame.js';

const payload=readFileSync(M11_CLIMB_RESOURCE);
const mock=()=>({ok:true,arrayBuffer:async()=>payload.buffer.slice(payload.byteOffset,payload.byteOffset+payload.byteLength)});
const M=Object.fromEntries(['steel','paint','edge','dark','gold','warm'].map(k=>[k,k==='warm'?new T.MeshBasicMaterial():new T.MeshStandardMaterial()]));
function relative([x,y,z],{a,b,length}){
 const dx=b[0]-a[0],dz=b[2]-a[2],u=x-a[0],v=z-a[2];
 const t=(dx*u+dz*v)/(length*length);
 return [t*length,(dx*v-dz*u)/length,y-a[1]-t*(b[1]-a[1])];
}
test('Blender geometry stays alongside the three surveyed rail lines, not across the stairway',async()=>{
 const root=new T.Group(),climb=createM11BlenderClimb(T,root,M,{low:true,fetchImpl:mock});
 await climb.ready;
 const stats=climb.stats(),spans=m11ClimbSpans();
 assert.equal(stats.mode,'blender');assert.equal(stats.spans,3);assert.equal(stats.batches,6);assert.ok(stats.triangles<6000);assert.ok(stats.modelBytes<95_000);
 assert.ok(climb.sources.length>0);
 root.traverse(o=>{
  if(!o.isMesh)return;
  const p=o.geometry.getAttribute('position');
  for(let i=0;i<p.count;i++){
   const point=[p.getX(i),p.getY(i),p.getZ(i)];
   assert.ok(spans.some(s=>{
    const [u,horizontal,h]=relative(point,s);
    return u>=-.13&&u<=s.length+.13&&Math.abs(horizontal)<.131&&h>-.90&&h<.40;
   }),JSON.stringify(point));
  }
 });
 climb.dispose();assert.equal(root.children.length,0);
});
test('a late fetch cannot add scenery after the level has been disposed',async()=>{
 let finish;const root=new T.Group(),climb=createM11BlenderClimb(T,root,M,{fetchImpl:()=>new Promise(r=>finish=r)});
 climb.dispose();finish(mock());await climb.ready;
 assert.equal(root.children.length,0);
});
test('a failed asset loads just the previous structure and does not add more lights',async()=>{
 const root=new T.Group(),climb=createM11BlenderClimb(T,root,M,{low:true,fetchImpl:async()=>({ok:false,status:404})});
 await climb.ready;assert.equal(climb.stats().mode,'native');assert.ok(climb.stats().batches>0);
 let count=0;root.traverse(o=>{if(o.isLight)count++;});assert.equal(count,0);
 climb.dispose();assert.equal(root.children.length,0);
});
