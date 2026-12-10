import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {GAB_ASSISTANT_URL,GAB_CYCLE,GAB_SALON_SEAT,gabRoutineFrame,createGabAssistant} from '../dist/aegis-gab-routine.js';
import {SALON_PLACEMENTS} from '../dist/aegis-salon-blender.js';

test('approved attachment retains the visor, Mixamo skin and adapted locomotion/collection animation budget',()=>{
 const bytes=readFileSync(GAB_ASSISTANT_URL),g=gunzipSync(bytes);
 assert.ok(bytes.length<570000);
 const d=JSON.parse(g.subarray(20,20+g.readUInt32LE(12)).toString());
 assert.equal(d.skins.length,1);assert.equal(d.images.length,1);
 assert.ok(d.nodes.some(n=>n.name==='CARG1_Grip_R'));
 assert.ok(d.materials.some(m=>m.name==='Visiere'&&m.emissiveTexture));
 assert.deepEqual(d.animations.map(a=>a.name).sort(),['Crouch_Idle','Idle','Pickup','Walk']);
 assert.ok(d.meshes.flatMap(m=>m.primitives).reduce((sum,p)=>sum+d.accessors[p.indices].count/3,0)<36000);
});
test('salon routine walks a clear aisle, places hips on the sofa, and transfers clutter from ground to bin',()=>{
 const seen=new Set(),scraps=new Set(),sofa=SALON_PLACEMENTS[0];
 for(let t=0;t<GAB_CYCLE;t+=.015){
  const f=gabRoutineFrame(t);seen.add(f.name);scraps.add(f.scrap);
  if(!f.sitting){
   assert.ok(f.x<-.405-.3&&f.x>sofa.x+.425+.2);
  }else if(f.name==='assis'){
   assert.equal(f.x,GAB_SALON_SEAT.x);assert.equal(f.z,sofa.z);assert.equal(f.sitting,1);
  }
  assert.ok(f.z>-3.0&&f.z<1.4);
 }
 assert.deepEqual([...scraps],['sol','main','en vol','bac']);
 for(const state of ['walk','s’asseoir','assis','se lever','ramasser','porter','déposer'])assert.ok(seen.has(state));
});
test('optional assistant never fetches remotely at startup or when the player is away',async()=>{
 const group=new T.Group();let n=0;
 const a=createGabAssistant(T,group,{fetchImpl:async()=>{n++;return new Response(null,{status:404});}});
 a.update(0,{x:0,z:13,elevation:0});a.update(9,{x:0,z:13,elevation:0});
 assert.equal(n,0);assert.equal(a.stats().visible,false);
 a.update(10,{x:0,z:0,elevation:0});
 assert.equal(n,1);await new Promise(r=>setTimeout(r,0));assert.equal(a.stats().mode,'unavailable');
 a.dispose();assert.equal(group.children.length,0);
});
