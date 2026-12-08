import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {GLTFLoader} from '../dist/vendor/s19-gltf-loader.js';
import {M03_AID_ARRIVAL,M03_AID_ARRIVAL_SOLIDS} from '../dist/m03-aid-arrival-plan.js';
import {ENCOUNTERS,INTERACTIONS,START,VAN,VAN_PATH,extraObstacles} from '../dist/m03-layout.js';
import {sectorObstacles} from '../dist/m03-sector.js';
import {createM03AidArrival} from '../dist/m03-blender-aid-arrival.js';
const file=readFileSync(new URL('../dist/assets/m03-avenue-secours.glb.gz',import.meta.url));
const raw=gunzipSync(file);
const meta=JSON.parse(readFileSync(new URL('../dist/assets/m03/vesper-sector.json',import.meta.url)));
const load=()=>new GLTFLoader().parseAsync(raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.byteLength),'').then(r=>r.scene);
const overlap=(a,b)=>Math.abs(a.x-b.x)<a.hx+b.hx&&Math.abs(a.z-b.z)<a.hz+b.hz;

test('the aid area leaves the open front, start, Inès and ambulance lane clear',async()=>{
 const model=await load(),obstacles=sectorObstacles(meta,extraObstacles());
 const aid=obstacles.filter(o=>o.kind.startsWith('aid-'));
 assert.equal(aid.length,M03_AID_ARRIVAL_SOLIDS.length);
 const points=[...INTERACTIONS,START,...Object.values(ENCOUNTERS).flatMap(e=>e.units||[])];
 for(const p of aid){
  assert.ok(!obstacles.some(b=>!b.kind.startsWith('aid-')&&!b.walkableSurface&&(b.y||0)<p.y+p.height&&(b.y||0)+b.height>p.y&&overlap(p,b)),JSON.stringify(p));
  assert.ok(!points.some(b=>overlap(p,{...b,hx:1.04,hz:1.04})),JSON.stringify(p));
 }
 const [a,b]=VAN_PATH;
 for(let i=0;i<=40;i++){
  const p={x:a.x+(b.x-a.x)*i/40,z:a.z+(b.z-a.z)*i/40};
  assert.ok(!aid.some(c=>overlap(c,{...p,hx:VAN.halfWidth+.81,hz:VAN.halfLength})));
 }
 const shelter=M03_AID_ARRIVAL[0];
 assert.ok(!aid.some(c=>c.y<2&&overlap(c,{x:shelter.x+.59,z:shelter.z,hx:.24,hz:1.1})));
 for(const p of M03_AID_ARRIVAL.slice(1)){
  const a=new T.Box3().setFromObject(model.getObjectByName(p.name)).applyMatrix4(new T.Matrix4().makeRotationY(p.yaw));
  const o=aid.find(v=>v.x===p.x&&v.z===p.z);
  assert.ok(a.min.x>=-o.hx&&a.max.x<=o.hx&&a.min.z>=-o.hz&&a.max.z<=o.hz&&a.min.y>=0&&a.max.y<=o.height,JSON.stringify({name:p.name,a}));
 }
});
test('one small aid pack loads at arrival, with no second set of objects on success',async()=>{
 assert.ok(file.byteLength<30000);
 const M=Object.fromEntries(['galva','dark'].map(k=>[k,new T.MeshStandardMaterial()]));
 for(const succeeds of [true,false]){
  const world=new T.Scene(),group=new T.Group();world.add(group);let calls=0;
  const kit=createM03AidArrival(T,group,M,{low:true,load:async()=>{calls++;if(!succeeds)throw Error('offline');return load();}});
  kit.update({x:0,z:-30});assert.equal(calls,0);
  kit.update({x:2,z:62});await new Promise(r=>setImmediate(r));assert.equal(calls,1);
  assert.equal(kit.stats().state,succeeds?'ready':'fallback');
  const root=group.children[0];assert.equal(root.children[0].visible,!succeeds);
  if(succeeds)assert.ok(kit.stats().meshes===9&&kit.stats().triangles<2000);
 }
});
