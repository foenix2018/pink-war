import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {M11_RESCUE_BUILDINGS,civilBuildingParts} from '../dist/rigid-civil-buildings.js';
import {isM11RescueAccessPart212} from '../dist/m11-secours-v212-spec.js';
import {isM11RescueInteriorPart213} from '../dist/m11-interieurs-v213-spec.js';
const inspect=(low=false)=>{
 const f=new URL('../dist/assets/m11/refit213/interieurs-secours-v213'+(low?'-compact':'')+'.glb.gz',import.meta.url),z=readFileSync(f),raw=gunzipSync(z);
 const n=raw.readUInt32LE(12),j=JSON.parse(raw.toString('utf8',20,20+n)),end=28+n;
 const p=j.meshes.flatMap(m=>m.primitives).map(p=>{
  const a=j.accessors[p.attributes.POSITION],v=j.bufferViews[a.bufferView],off=end+v.byteOffset+(a.byteOffset||0);
  return {surface:j.materials[p.material].name,points:Array.from({length:a.count},(_,i)=>[0,1,2].map(k=>raw.readFloatLE(off+12*i+4*k))),tri:j.accessors[p.indices].count/3};
 });
 return {p,size:z.length,tri:p.reduce((s,v)=>s+v.tri,0)};
};
const local=(s,x,y,z)=>s.heading===1?[s.z-z,y-s.y,x-s.x]:[x-s.x,y-s.y,z-s.z];
test('Mobilier et luminaires compacts sans dupliquer les entrées ni les fenêtres',()=>{
 const full=inspect(),low=inspect(true);
 assert.equal(low.p.length,8);assert.ok(low.size<38_000&&low.tri<full.tri*.88);
 assert.deepEqual(low.p.map(v=>v.surface),full.p.map(v=>v.surface));
 for(const site of M11_RESCUE_BUILDINGS){
  const pp=civilBuildingParts(site).parts.filter(p=>isM11RescueInteriorPart213(p.id));
  assert.ok(pp.length>=10&&pp.every(p=>!isM11RescueAccessPart212(p.id)&&p.m!=='glass'));
 }
});
test('Les meubles ne traversent ni les murs ni les zones de circulation',()=>{
 for(const part of inspect(true).p){
  let count=0;
  for(const [x,y,z] of part.points){
   const room=M11_RESCUE_BUILDINGS.find(s=>{
    const [u,h,v]=local(s,x,y,z);return Math.abs(u)<=s.w/2+.011&&Math.abs(v)<=s.d/2+.011&&h>=0&&h<=civilBuildingParts(s).ceiling+.017;
   });
   assert.ok(room,[part.surface,x,y,z]);
   const [u,h,v]=local(room,x,y,z);
   if(h>.08&&h<2.15){
    count++;
    if(room.through||v>0)assert.ok(Math.abs(u)>.66,[part.surface,room.id,u,h,v]);
   }
  }
  assert.ok(count>=0);
 }
});
