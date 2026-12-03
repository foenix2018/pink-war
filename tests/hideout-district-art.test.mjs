import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {DISTRICT_PORTALS,createHideoutDistrictArt} from '../dist/hideout-district-art.js';

test('five public entrances with truthful town services, no extra collision bodies',()=>{
 const district=createHideoutDistrictArt(T,{low:true});
 const s=district.snapshot();
 assert.deepEqual(s.blocks.map(p=>[p.x,p.width]),[[-18.5,3.2],[-5.85,2.15],[0,3.3],[5.85,2.15],[18.5,3.2]]);
 assert.deepEqual(s.blocks.map(p=>p.id),['signal','equipment','apartment','workshop','clinic']);
 assert.equal(s.collision.length,0);
 assert.ok(s.communityNotices>=5);
 assert.ok(s.draws<=20,'solid backstage details should be batched in low mode');
 const {root}=district,scene=new T.Scene();scene.add(root);district.dispose();assert.equal(root.parent,null);
});
test('district buffers clear walking deck, door passages and suspended fascia height',()=>{
 const {root,dispose}=createHideoutDistrictArt(T,{low:true});
 const a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3();
 for(const mesh of root.children){
  const g=mesh.geometry,positions=g.getAttribute('position'),index=g.getIndex(),count=index?.count||positions.count;
  for(let i=0;i<count;i+=3){
   a.fromBufferAttribute(positions,index?index.getX(i):i);
   b.fromBufferAttribute(positions,index?index.getX(i+1):i+1);
   c.fromBufferAttribute(positions,index?index.getX(i+2):i+2);
   const maxY=Math.max(a.y,b.y,c.y),minY=Math.min(a.y,b.y,c.y);
   const minZ=Math.min(a.z,b.z,c.z),maxZ=Math.max(a.z,b.z,c.z);
   if(maxY<.022||minY>=2.40)continue;
   assert.ok(maxZ<=14.0 || minZ>=15.40,'walkway across the street stays clear at player height');
   if(maxZ<11.95||minZ>13.10)continue;
   const minX=Math.min(a.x,b.x,c.x),maxX=Math.max(a.x,b.x,c.x);
   for(const p of DISTRICT_PORTALS)assert.ok(maxX<p.x-p.width/2+.02||minX>p.x+p.width/2-.02,'clear opening '+p.id);
  }
 }
 dispose();
});
