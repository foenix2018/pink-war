import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {loadAegisDoorKit,BLENDER_DOOR_PARTS,DOOR_GLB_BYTES} from '../dist/aegis-door-blender.js';
import {createHideoutDoorState} from '../dist/hideout-doors.js';

test('Blender door leaf uses one six-part kit within the existing moving envelope',async()=>{
 const b=readFileSync(new URL('../dist/assets/aegis-blender/portes.glb.gz',import.meta.url));
 const raw=gunzipSync(b);assert.equal(raw.length,DOOR_GLB_BYTES);assert.ok(b.length<18_000);
 const parts=await loadAegisDoorKit({read:async()=>new Uint8Array(raw)});
 assert.deepEqual(Object.keys(parts),BLENDER_DOOR_PARTS);
 assert.ok(Object.values(parts).reduce((n,g)=>n+(g.index?.count??g.attributes.position.count)/3,0)<1000);
 for(const [key,g] of Object.entries(parts)){
  g.computeBoundingBox();const {min,max}=g.boundingBox;
  if(!key.includes('Grip')){
   assert.ok(min.x>=-.508&&max.x<=.508,key);
   assert.ok(min.y>=-1.29&&max.y<=1.29,key);
   assert.ok(min.z>=-.05&&max.z<=.05,key);
  }
  g.dispose();
 }
});
test('new doors still have independent sliding and retracting physical collision leaves',()=>{
 const state=createHideoutDoorState({doors:[
  {id:'slide',name:'Couloir',x:0,z:0,axis:'x',width:1.6,manual:true},
  {id:'lift',name:'Dressing',x:5,z:1,axis:'x',width:1.4,retract:'up',manual:true},
 ]});
 const start=state.colliders.map(x=>[x.x,x.y,x.z,x.height]);
 assert.equal(state.colliders.length,4);
 state.open('slide');state.open('lift');
 for(let i=0;i<20;i++)state.update(.06,{x:10,z:10,elevation:0});
 assert.ok(Math.abs(state.colliders[0].z)>Math.abs(start[0][2])+.6);
 assert.ok(state.colliders[2].noCollision);assert.ok(state.colliders[2].y>2.58);
});
