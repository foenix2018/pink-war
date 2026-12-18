import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {parsePWM} from '../dist/blender-models.js';
import {archiveFixturePlan,createM13Archives} from '../dist/m13-archives.js';
import {ROOMS,WALLS} from '../dist/m13-layout.js';

const room=ROOMS.find(r=>r.id==='archives');
const asset=p=>readFileSync(new URL('../dist/assets/m13/'+p,import.meta.url));
const raw=p=>Uint8Array.from(gunzipSync(asset(p))).buffer;
const original=()=>parsePWM(T,raw('archives.pwm.gz'));
const make=(profile)=>parsePWM(T,raw('refit273/'+profile+'.pwm.gz'));
test('legacy ceiling geometry and UVs are untouched in both profiles',()=>{
 const orig=original();
 for(const profile of ['compact','standard']){
  const refit=make(profile);
  for(const a of orig.primitives.filter(a=>a.material.startsWith('lamp-'))){
   const b=refit.primitives.find(b=>b.material===a.material);
   assert.deepEqual(b.geometry.index.array,a.geometry.index.array);
   for(const k of ['position','normal','uv','uv1'])assert.deepEqual(b.geometry.attributes[k].array,a.geometry.attributes[k].array);
  }
  assert.ok(refit.triangles<1600);
 }
});
test('both anchors abut the actual facade with the exact door clearance preserved',()=>{
 for(const profile of ['compact','standard'])for(const site of archiveFixturePlan(room,8).wall){
  const wall=WALLS.find(w=>w.id.startsWith('archives-ew-1-')&&Math.abs(w.z-site.z)<w.d/2);
  let minX=Infinity,maxX=-Infinity,minGap=Infinity,maxOffset=0,loY=Infinity,hiY=0;
  for(const {geometry,material} of make(profile).primitives.filter(p=>p.material.startsWith('wall-'))){
   const p=geometry.attributes.position;
   for(let i=0;i<p.count;i++){
    const [x,y,z]=[site.x+p.getZ(i),p.getY(i),site.z-p.getX(i)];
    minX=Math.min(minX,x);maxX=Math.max(maxX,x);
    minGap=Math.min(minGap,Math.abs(z-room.z));maxOffset=Math.max(maxOffset,Math.abs(z-wall.z));
    loY=Math.min(loY,y);hiY=Math.max(hiY,y);
   }
  }
  assert.ok(minX<=wall.x+wall.w/2&&maxX<site.x+.66);
  assert.ok(minGap>5.61&&maxOffset<wall.d/2);
  assert.ok(loY>=.10&&hiY<7.0);
 }
});
test('compact ventilated design saves both bytes and polygons relative to the original',()=>{
 assert.ok(make('compact').triangles<original().triangles*.8);
 assert.ok(asset('refit273/compact.pwm.gz').length<asset('archives.pwm.gz').length*.9);
});
function run(fail=false){
 const root=new T.Group(),mats={dark:new T.MeshStandardMaterial(),steel:new T.MeshStandardMaterial()};
 const lights=[],paths=[];
 const f=createM13Archives(T,root,room,8,mats,{compact:true,refit:true,light(x,y,z,color,intensity,distance){
  const o={x,y,z,color,intensity,distance};lights.push(o);return o;
 },fetchImpl:async url=>{
  paths.push(url.pathname);const revised=url.pathname.includes('refit273');
  return {ok:!revised||!fail,arrayBuffer:async()=>Uint8Array.from(asset(revised?'refit273/compact.pwm.gz':'archives.pwm.gz')).buffer};
 }});
 return {root,f,lights,paths};
}
test('real mission state drives the two cabinet indicators with no extra light pool entries',async()=>{
 const {root,f,lights,paths}=run();assert.equal(await f.ready,true);
 const s=f.stats();assert.equal(s.bayRefit,true);assert.equal(s.batches,7);assert.equal(s.luminaires,6);assert.equal(lights.length,8);
 assert.match(paths[0],/compact/);
 const status=root.getObjectByName('Archives PINK / wall-lens').material;
 assert.equal(status.emissive.getHex(),0xffae5f);f.update(['archives']);assert.equal(status.emissive.getHex(),0x85cde8);
 f.update(['archives','archive-exit']);assert.equal(status.emissive.getHex(),0x7ddeb9);
 f.dispose();assert.ok(lights.every(l=>l.intensity===0));assert.equal(root.children.length,0);
});
test('failed new download reuses original bays, status and all six ceiling fixtures',async()=>{
 const {f,paths,lights}=run(true);assert.equal(await f.ready,true);
 assert.equal(f.stats().bayRefit,false);assert.equal(paths.length,2);
 assert.equal(lights.length,8);assert.equal(f.stats().batches,7);f.dispose();
});
