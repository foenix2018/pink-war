import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import * as T from '../dist/vendor/three.webgpu.min.js';
import * as L from '../dist/m13-layout.js';
import {createM13DoorController} from '../dist/m13-motor-doors.js';
import {buildBrushed261,bioWallSignal261} from '../dist/m13-mur-v261.js';
import {moveInArena} from '../dist/game-logic.js';

test('Blender wall leaves the entire sweep of the north motor door clear below head height',()=>{
 for(const profile of ['','-compact']){
  const buf=readFileSync(new URL('../dist/assets/m13/refit261/mur-biolab-v261'+profile+'.glb.gz',import.meta.url));
  assert.ok(buf.length<23000);
  const glb=gunzipSync(buf);const n=glb.readUInt32LE(12);const model=JSON.parse(glb.toString('utf8',20,20+n));
  let windows=0,anchor=0;
  for(const p of model.meshes.flatMap(m=>m.primitives)){
   const a=model.accessors[p.attributes.POSITION],v=model.bufferViews[a.bufferView];
   for(let j=0;j<a.count;j++){
    const at=28+n+(v.byteOffset||0)+(a.byteOffset||0)+j*(v.byteStride||12);
    const x=glb.readFloatLE(at),y=glb.readFloatLE(at+4),z=glb.readFloatLE(at+8);
    assert.ok(x>=19.44&&x<=60.56&&z>=19.24&&z<=24.74&&y>=8&&y<=17.023,[x,y,z]);
    if(y<11.56)assert.ok(Math.abs(x-40)>8.41&&z<19.55,[x,y,z]);
    if(/Vitre/.test(model.materials[p.material].name)){assert.ok(y>12.2);windows++;}
    if(y>17)anchor++;
   }
  }
  assert.ok(windows>=12&&anchor>=12);
 }
});
test('north motor leaves behave the same from both sides and leave three central walk lines',()=>{
 const d=createM13DoorController(L.ROOMS,L.Y),s=d.sites.find(p=>p.id==='bio-nord');assert.ok(s);
 const base=L.buildCollisions();
 for(const direction of [-1,1]){
  for(const off of [-2.4,0,2.4]){
   const actor={x:s.x+off,z:s.z+direction*1.1,elevation:s.y,bodyHeight:1.75};
   for(let i=0;i<32;i++)d.update(.10,[]);assert.equal(s.open,0);
   moveInArena(actor,0,-direction*2.2,.52,d.colliders);assert.ok((actor.z-s.z)*direction>0);
   for(let i=0;i<18;i++)d.update(.05,[actor]);assert.equal(s.open,1);
   moveInArena(actor,0,-direction*2.2,.52,[...base,...d.colliders]);assert.ok((actor.z-s.z)*direction<0);
  }
 }
});
test('one deterministic small grained map replaces tread on the room structure; scan lamp has two states',()=>{
 const tex=buildBrushed261(T,true);const {data,width,height}=tex.image;
 assert.ok(width===128&&height===128&&data.length===65536&&new Set(data).size>30);
 assert.notEqual(bioWallSignal261(false),bioWallSignal261(true));
 tex.dispose();
});
