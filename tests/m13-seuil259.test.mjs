import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import * as L from '../dist/m13-layout.js';
import {moveInArena} from '../dist/game-logic.js';
import {createM13DoorController} from '../dist/m13-motor-doors.js';

test('new trim reaches the canopy, leaving the full eight metre opening free above the flush sill',()=>{
 for(const profile of ['','-compact']){
  const buf=readFileSync(new URL('../dist/assets/m13/refit259/seuil-biolab-v259'+profile+'.glb.gz',import.meta.url));
  assert.ok(buf.length<15000);
  const glb=gunzipSync(buf);const n=glb.readUInt32LE(12);const model=JSON.parse(glb.toString('utf8',20,20+n));
  let roof=0,transom=0;
  for(const p of model.meshes.flatMap(m=>m.primitives)){
   const a=model.accessors[p.attributes.POSITION],v=model.bufferViews[a.bufferView];
   for(let j=0;j<a.count;j++){
    const at=28+n+(v.byteOffset||0)+(a.byteOffset||0)+j*(v.byteStride||12);
    const x=glb.readFloatLE(at),y=glb.readFloatLE(at+4),z=glb.readFloatLE(at+8);
    assert.ok(x>=35.075&&x<=44.925&&z>=48.58&&z<=50.20&&y>=8&&y<=17.03,[x,y,z]);roof=Math.max(roof,y);
    if(y>8.013&&y<11.56)assert.ok(Math.abs(x-40)>=4.015,[x,y,z]);
    if(/Vitrage/.test(model.materials[p.material].name)){assert.ok(y>13.7);transom++;}
   }
  }
  assert.ok(roof>=17&&transom>=16);
 }
});
test('BIO-LAB south leaves open from both sides and leave all three walking lines clear',()=>{
 for(const direction of [-1,1]){
  const d=createM13DoorController(L.ROOMS,L.Y),s=d.sites.find(p=>p.id.startsWith('bio-')&&p.nz===1);
  assert.ok(s);
  for(const off of [-2.4,0,2.4]){
   const actor={x:s.x+off,z:s.z+direction*1.1,elevation:s.y,bodyHeight:1.75};
   for(let i=0;i<32;i++)d.update(.10,[]);assert.equal(s.open,0);
   moveInArena(actor,0,-direction*2.2,.52,d.colliders);assert.ok((actor.z-s.z)*direction>0);
   for(let i=0;i<18;i++)d.update(.05,[actor]);assert.equal(s.open,1);
   moveInArena(actor,0,-direction*2.2,.52,d.colliders);assert.ok((actor.z-s.z)*direction<0);
  }
 }
});
